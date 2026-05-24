// App Data Context for SharedSpace Platform
// Persists data in Supabase. Keeps an in-memory cache so synchronous
// lookup helpers (getRoom, getBooking, ...) continue to work without
// breaking existing consumers. Mutations write to Supabase and update
// the local cache. If a Supabase call fails we log the error but keep
// the optimistic UI state — the user can retry.
import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { ReactNode } from 'react';
import type {
  BoardingHouse,
  Room,
  Booking,
  Review,
  MoveInVerification,
  ReviewToken,
  Reward,
  ReviewFlag,
  Notification,
  CategoryRatings,
  Payment,
  PaymentType,
  PaymentMethod,
  PaymentStatus,
} from '../types';
import { supabase } from '../lib/supabase';
import { generateId, generateBookingId, generateReviewToken } from '../utils/helpers';

// ---------------- Types ----------------
interface AppDataContextType {
  // Boarding Houses
  boardingHouses: BoardingHouse[];
  getBoardingHouse: (id: string) => BoardingHouse | undefined;
  getBoardingHousesByLandlord: (landlordId: string) => BoardingHouse[];
  createBoardingHouse: (data: CreateBoardingHouseData) => BoardingHouse;

  // Rooms
  rooms: Room[];
  getRoom: (id: string) => Room | undefined;
  getRoomsByBoardingHouse: (boardingHouseId: string) => Room[];
  getAvailableRooms: () => Room[];
  createRoom: (data: CreateRoomData) => Room;
  updateRoom: (roomId: string, data: UpdateRoomData) => Room | undefined;

  // Bookings
  bookings: Booking[];
  getBooking: (id: string) => Booking | undefined;
  getBookingsByParent: (parentId: string) => Booking[];
  getBookingsByStudent: (studentId: string) => Booking[];
  getBookingsByLandlord: (landlordId: string) => Booking[];
  createBooking: (data: CreateBookingData) => Booking;
  confirmBooking: (bookingId: string) => void;
  confirmMoveIn: (data: ConfirmMoveInData) => void;
  completeBooking: (bookingId: string) => void;

  // Move-In Verifications
  moveInVerifications: MoveInVerification[];
  getMoveInVerification: (bookingId: string) => MoveInVerification | undefined;

  // Review Tokens
  reviewTokens: ReviewToken[];
  getReviewToken: (token: string) => ReviewToken | undefined;
  createReviewToken: (bookingId: string, studentId: string) => ReviewToken;
  validateReviewToken: (token: string) => { valid: boolean; error?: string };

  // Reviews
  reviews: Review[];
  getReview: (id: string) => Review | undefined;
  getReviewsByRoom: (roomId: string) => Review[];
  getReviewsByBoardingHouse: (boardingHouseId: string) => Review[];
  getReviewsByStudent: (studentId: string) => Review[];
  getPendingReviews: () => Review[];
  getFlaggedReviews: () => Review[];
  submitReview: (data: SubmitReviewData) => Review;
  approveReview: (reviewId: string) => void;
  flagReview: (reviewId: string, landlordId: string, reason: string, flagType: string) => void;
  resolveFlag: (reviewId: string, resolution: 'approved' | 'removed', adminNotes?: string) => void;
  addLandlordResponse: (reviewId: string, response: string) => void;

  // Review Flags
  reviewFlags: ReviewFlag[];
  getReviewFlags: (reviewId: string) => ReviewFlag[];

  // Rewards
  rewards: Reward[];
  getRewardsByStudent: (studentId: string) => Reward[];
  createReward: (reviewId: string, studentId: string) => Reward;

  // Notifications
  notifications: Notification[];
  getNotificationsByUser: (userId: string) => Notification[];
  markNotificationRead: (notificationId: string) => void;
  addNotification: (data: Omit<Notification, 'id' | 'createdAt' | 'isRead'>) => void;

  // Payments
  payments: Payment[];
  getPaymentsByBooking: (bookingId: string) => Payment[];
  getPaymentsByPayer: (payerId: string) => Payment[];
  getPaymentsByPayee: (payeeId: string) => Payment[];
  recordPayment: (data: RecordPaymentData) => Payment;
  markPaymentPaid: (paymentId: string, method?: PaymentMethod, referenceNumber?: string) => void;
  updatePaymentStatus: (paymentId: string, status: PaymentStatus, notes?: string) => void;

  // Document Verification
  approveDocument?: (userId: string, userRole: 'student' | 'landlord') => Promise<void>;
  rejectDocument?: (userId: string, userRole: 'student' | 'landlord', reason: string) => Promise<void>;
}

interface RecordPaymentData {
  bookingId?: string;
  payerId?: string;
  payeeId?: string;
  boardingHouseId?: string;
  amount: number;
  paymentType: PaymentType;
  paymentMethod?: PaymentMethod;
  referenceNumber?: string;
  status?: PaymentStatus;
  notes?: string;
  paidAt?: string;
}

interface CreateBookingData {
  parentId: string;
  studentId: string;
  roomId: string;
  boardingHouseId: string;
  moveInDate: string;
  moveOutDate: string;
  reservationFee: number;
  monthlyRent: number;
  bookingType?: 'booking' | 'reservation';
  reservationExpiresAt?: string;
  paymentStatus?: 'paid' | 'unpaid';
}

interface ConfirmMoveInData {
  bookingId: string;
  studentId: string;
  confirmedDate: string;
  roomNumber: string;
  boardingHouseName: string;
  verificationMethod?: 'photo' | 'qr_code' | 'landlord_confirmation';
  verificationPhoto?: string;
}

interface SubmitReviewData {
  token: string;
  bookingId: string;
  studentId: string;
  roomId: string;
  boardingHouseId: string;
  stayLocation: string;
  overallRating: number;
  categoryRatings: CategoryRatings;
  writtenReview: string;
  photos: string[];
}

interface CreateRoomData {
  boardingHouseId: string;
  roomNumber: string;
  type: Room['type'];
  capacity: number;
  pricePerMonth: number;
  description: string;
  photos: string[];
  amenities: string[];
}

interface UpdateRoomData {
  boardingHouseId?: string;
  roomNumber?: string;
  type?: Room['type'];
  capacity?: number;
  pricePerMonth?: number;
  description?: string;
  photos?: string[];
  amenities?: string[];
  isAvailable?: boolean;
}

interface CreateBoardingHouseData {
  name: string;
  address: string;
  city: string;
  description: string;
  landlordId: string;
  photos: string[];
  amenities: string[];
}

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

// ---------------- Row mappers ----------------
type Row = Record<string, unknown>;

const mapBoardingHouse = (r: Row): BoardingHouse => ({
  id: r.id as string,
  name: (r.name as string) ?? '',
  address: (r.address as string) ?? '',
  city: (r.city as string) ?? '',
  description: (r.description as string) ?? '',
  landlordId: (r.landlord_id as string) ?? '',
  photos: ((r.photos as string[]) ?? []) as string[],
  amenities: ((r.amenities as string[]) ?? []) as string[],
  rating: Number(r.rating ?? 0),
  totalReviews: Number(r.total_reviews ?? 0),
  createdAt: (r.created_at as string) ?? new Date().toISOString(),
});

const mapRoom = (r: Row): Room => ({
  id: r.id as string,
  boardingHouseId: (r.boarding_house_id as string) ?? '',
  roomNumber: (r.room_number as string) ?? '',
  type: (r.type as Room['type']) ?? 'single',
  capacity: Number(r.capacity ?? 1),
  pricePerMonth: Number(r.price_per_month ?? 0),
  description: (r.description as string) ?? '',
  photos: ((r.photos as string[]) ?? []) as string[],
  amenities: ((r.amenities as string[]) ?? []) as string[],
  isAvailable: r.is_available !== false,
  rating: Number(r.rating ?? 0),
  totalReviews: Number(r.total_reviews ?? 0),
});

const mapBooking = (r: Row): Booking => ({
  id: r.id as string,
  parentId: (r.parent_id as string) ?? '',
  studentId: (r.student_id as string) ?? '',
  roomId: (r.room_id as string) ?? '',
  boardingHouseId: (r.boarding_house_id as string) ?? '',
  moveInDate: (r.move_in_date as string) ?? '',
  moveOutDate: (r.move_out_date as string) ?? '',
  status: (r.status as Booking['status']) ?? 'pending',
  reservationFee: Number(r.reservation_fee ?? 0),
  monthlyRent: Number(r.monthly_rent ?? 0),
  bookingType: (r.booking_type as Booking['bookingType']) ?? undefined,
  reservationExpiresAt: (r.reservation_expires_at as string) ?? undefined,
  paymentStatus: (r.payment_status as Booking['paymentStatus']) ?? undefined,
  createdAt: (r.created_at as string) ?? new Date().toISOString(),
  confirmedAt: (r.confirmed_at as string) ?? undefined,
  moveInConfirmedAt: (r.move_in_confirmed_at as string) ?? undefined,
  completedAt: (r.completed_at as string) ?? undefined,
});

const mapMoveInVerification = (r: Row): MoveInVerification => ({
  bookingId: (r.booking_id as string) ?? '',
  studentId: (r.student_id as string) ?? '',
  confirmedDate: (r.confirmed_date as string) ?? '',
  roomNumber: (r.room_number as string) ?? '',
  boardingHouseName: (r.boarding_house_name as string) ?? '',
  verificationMethod: (r.verification_method as MoveInVerification['verificationMethod']) ?? undefined,
  verificationPhoto: (r.verification_photo as string) ?? undefined,
  isVerified: r.is_verified !== false,
  createdAt: (r.created_at as string) ?? new Date().toISOString(),
});

const mapReviewToken = (r: Row): ReviewToken => ({
  token: (r.token as string) ?? '',
  bookingId: (r.booking_id as string) ?? '',
  studentId: (r.student_id as string) ?? '',
  isUsed: Boolean(r.is_used),
  expiresAt: (r.expires_at as string) ?? '',
  createdAt: (r.created_at as string) ?? new Date().toISOString(),
});

const mapReview = (r: Row): Review => ({
  id: r.id as string,
  bookingId: (r.booking_id as string) ?? '',
  studentId: (r.student_id as string) ?? '',
  roomId: (r.room_id as string) ?? '',
  boardingHouseId: (r.boarding_house_id as string) ?? '',
  stayLocation: (r.stay_location as string) ?? '',
  overallRating: Number(r.overall_rating ?? 0),
  categoryRatings: {
    safety: Number(r.rating_safety ?? 0),
    cleanliness: Number(r.rating_cleanliness ?? 0),
    noiseLevel: Number(r.rating_noise_level ?? 0),
    internetQuality: Number(r.rating_internet_quality ?? 0),
    landlordBehavior: Number(r.rating_landlord_behavior ?? 0),
    security: Number(r.rating_security ?? 0),
    maintenance: Number(r.rating_maintenance ?? 0),
    value: Number(r.rating_value ?? 0),
  },
  writtenReview: (r.written_review as string) ?? '',
  photos: ((r.photos as string[]) ?? []) as string[],
  status: (r.status as Review['status']) ?? 'pending',
  reviewToken: (r.review_token as string) ?? '',
  tokenUsedAt: (r.token_used_at as string) ?? undefined,
  tokenExpiresAt: (r.token_expires_at as string) ?? '',
  stayMonth: (r.stay_month as string) ?? '',
  stayYear: Number(r.stay_year ?? new Date().getFullYear()),
  createdAt: (r.created_at as string) ?? new Date().toISOString(),
  publishedAt: (r.published_at as string) ?? undefined,
  verifiedTenant: r.verified_tenant !== false,
  landlordResponse: (r.landlord_response as string) ?? undefined,
  landlordResponseAt: (r.landlord_response_at as string) ?? undefined,
  flagReason: (r.flag_reason as string) ?? undefined,
  flaggedAt: (r.flagged_at as string) ?? undefined,
  adminNotes: (r.admin_notes as string) ?? undefined,
});

const mapReviewFlag = (r: Row): ReviewFlag => ({
  id: r.id as string,
  reviewId: (r.review_id as string) ?? '',
  landlordId: (r.landlord_id as string) ?? '',
  reason: (r.reason as string) ?? '',
  flagType: (r.flag_type as ReviewFlag['flagType']) ?? 'other',
  createdAt: (r.created_at as string) ?? new Date().toISOString(),
  resolvedAt: (r.resolved_at as string) ?? undefined,
  resolution: (r.resolution as ReviewFlag['resolution']) ?? undefined,
  adminNotes: (r.admin_notes as string) ?? undefined,
});

const mapReward = (r: Row): Reward => ({
  id: r.id as string,
  reviewId: (r.review_id as string) ?? '',
  studentId: (r.student_id as string) ?? '',
  type: (r.type as Reward['type']) ?? 'gcash',
  amount: Number(r.amount ?? 0),
  couponCode: (r.coupon_code as string) ?? undefined,
  status: (r.status as Reward['status']) ?? 'pending',
  createdAt: (r.created_at as string) ?? new Date().toISOString(),
  releasedAt: (r.released_at as string) ?? undefined,
});

const mapNotification = (r: Row): Notification => ({
  id: r.id as string,
  userId: (r.user_id as string) ?? '',
  type: (r.type as Notification['type']) ?? 'booking_confirmed',
  title: (r.title as string) ?? '',
  message: (r.message as string) ?? '',
  isRead: Boolean(r.is_read),
  metadata: (r.metadata as Notification['metadata']) ?? undefined,
  createdAt: (r.created_at as string) ?? new Date().toISOString(),
});

const mapPayment = (r: Row): Payment => ({
  id: r.id as string,
  bookingId: (r.booking_id as string) ?? undefined,
  payerId: (r.payer_id as string) ?? undefined,
  payeeId: (r.payee_id as string) ?? undefined,
  boardingHouseId: (r.boarding_house_id as string) ?? undefined,
  amount: Number(r.amount ?? 0),
  paymentType: (r.payment_type as PaymentType) ?? 'other',
  paymentMethod: (r.payment_method as PaymentMethod) ?? undefined,
  referenceNumber: (r.reference_number as string) ?? undefined,
  status: (r.status as PaymentStatus) ?? 'pending',
  notes: (r.notes as string) ?? undefined,
  paidAt: (r.paid_at as string) ?? undefined,
  createdAt: (r.created_at as string) ?? new Date().toISOString(),
  updatedAt: (r.updated_at as string) ?? new Date().toISOString(),
});

// ---------------- Provider ----------------
export function AppDataProvider({ children }: { children: ReactNode }) {
  const [boardingHouses, setBoardingHouses] = useState<BoardingHouse[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [moveInVerifications, setMoveInVerifications] = useState<MoveInVerification[]>([]);
  const [reviewTokens, setReviewTokens] = useState<ReviewToken[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewFlags, setReviewFlags] = useState<ReviewFlag[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);

  // Refresh data whenever auth state changes
  const reloadAll = useCallback(async () => {
    const [
      bhRes, roomRes, bookingRes, miRes, tokenRes,
      reviewRes, flagRes, rewardRes, notifRes, paymentRes,
    ] = await Promise.all([
      supabase.from('boarding_houses').select('*'),
      supabase.from('rooms').select('*'),
      supabase.from('bookings').select('*'),
      supabase.from('move_in_verifications').select('*'),
      supabase.from('review_tokens').select('*'),
      supabase.from('reviews').select('*'),
      supabase.from('review_flags').select('*'),
      supabase.from('rewards').select('*'),
      supabase.from('notifications').select('*'),
      supabase.from('payments').select('*'),
    ]);

    if (bhRes.data) setBoardingHouses(bhRes.data.map(mapBoardingHouse));
    if (roomRes.data) setRooms(roomRes.data.map(mapRoom));
    if (bookingRes.data) setBookings(bookingRes.data.map(mapBooking));
    if (miRes.data) setMoveInVerifications(miRes.data.map(mapMoveInVerification));
    if (tokenRes.data) setReviewTokens(tokenRes.data.map(mapReviewToken));
    if (reviewRes.data) setReviews(reviewRes.data.map(mapReview));
    if (flagRes.data) setReviewFlags(flagRes.data.map(mapReviewFlag));
    if (rewardRes.data) setRewards(rewardRes.data.map(mapReward));
    if (notifRes.data) setNotifications(notifRes.data.map(mapNotification));
    if (paymentRes.data) setPayments(paymentRes.data.map(mapPayment));
  }, []);

  const loadedRef = useRef(false);
  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    void reloadAll();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      void reloadAll();
    });
    return () => subscription.unsubscribe();
  }, [reloadAll]);

  // ---------------- Boarding Houses ----------------
  const getBoardingHouse = useCallback(
    (id: string) => boardingHouses.find(bh => bh.id === id),
    [boardingHouses]
  );

  const getBoardingHousesByLandlord = useCallback(
    (landlordId: string) => boardingHouses.filter(bh => bh.landlordId === landlordId),
    [boardingHouses]
  );

  const createBoardingHouse = useCallback((data: CreateBoardingHouseData): BoardingHouse => {
    const id = (typeof crypto !== 'undefined' && 'randomUUID' in crypto)
      ? crypto.randomUUID()
      : `bh-${generateId()}`;
    const newBoardingHouse: BoardingHouse = {
      id,
      ...data,
      rating: 0,
      totalReviews: 0,
      createdAt: new Date().toISOString(),
    };
    setBoardingHouses(prev => [...prev, newBoardingHouse]);

    void supabase.from('boarding_houses').insert({
      id,
      name: data.name,
      address: data.address,
      city: data.city,
      description: data.description,
      landlord_id: data.landlordId,
      photos: data.photos,
      amenities: data.amenities,
    }).then(({ error }) => {
      if (error) console.error('createBoardingHouse error:', error);
    });

    return newBoardingHouse;
  }, []);

  // ---------------- Rooms ----------------
  const getRoom = useCallback((id: string) => rooms.find(r => r.id === id), [rooms]);
  const getRoomsByBoardingHouse = useCallback(
    (boardingHouseId: string) => rooms.filter(r => r.boardingHouseId === boardingHouseId),
    [rooms]
  );
  const getAvailableRooms = useCallback(() => rooms.filter(r => r.isAvailable), [rooms]);

  const createRoom = useCallback((data: CreateRoomData): Room => {
    const id = (typeof crypto !== 'undefined' && 'randomUUID' in crypto)
      ? crypto.randomUUID()
      : `room-${generateId()}`;
    const newRoom: Room = {
      id,
      ...data,
      isAvailable: true,
      rating: 0,
      totalReviews: 0,
    };
    setRooms(prev => [...prev, newRoom]);

    void supabase.from('rooms').insert({
      id,
      boarding_house_id: data.boardingHouseId,
      room_number: data.roomNumber,
      type: data.type,
      capacity: data.capacity,
      price_per_month: data.pricePerMonth,
      description: data.description,
      photos: data.photos,
      amenities: data.amenities,
      is_available: true,
    }).then(({ error }) => {
      if (error) console.error('createRoom error:', error);
    });

    return newRoom;
  }, []);

  const updateRoom = useCallback(
    (roomId: string, data: UpdateRoomData): Room | undefined => {
      let updatedRoom: Room | undefined;
      setRooms(prev =>
        prev.map(room => {
          if (room.id !== roomId) return room;
          updatedRoom = { ...room, ...data };
          return updatedRoom;
        })
      );

      const dbUpdates: Record<string, unknown> = {};
      if (data.boardingHouseId !== undefined) dbUpdates.boarding_house_id = data.boardingHouseId;
      if (data.roomNumber !== undefined) dbUpdates.room_number = data.roomNumber;
      if (data.type !== undefined) dbUpdates.type = data.type;
      if (data.capacity !== undefined) dbUpdates.capacity = data.capacity;
      if (data.pricePerMonth !== undefined) dbUpdates.price_per_month = data.pricePerMonth;
      if (data.description !== undefined) dbUpdates.description = data.description;
      if (data.photos !== undefined) dbUpdates.photos = data.photos;
      if (data.amenities !== undefined) dbUpdates.amenities = data.amenities;
      if (data.isAvailable !== undefined) dbUpdates.is_available = data.isAvailable;

      if (Object.keys(dbUpdates).length > 0) {
        void supabase.from('rooms').update(dbUpdates).eq('id', roomId).then(({ error }) => {
          if (error) console.error('updateRoom error:', error);
        });
      }

      return updatedRoom;
    },
    []
  );

  // ---------------- Bookings ----------------
  const getBooking = useCallback((id: string) => bookings.find(b => b.id === id), [bookings]);
  const getBookingsByParent = useCallback(
    (parentId: string) => bookings.filter(b => b.parentId === parentId),
    [bookings]
  );
  const getBookingsByStudent = useCallback(
    (studentId: string) => bookings.filter(b => b.studentId === studentId),
    [bookings]
  );
  const getBookingsByLandlord = useCallback(
    (landlordId: string) => {
      const landlordBHs = boardingHouses
        .filter(bh => bh.landlordId === landlordId)
        .map(bh => bh.id);
      return bookings.filter(b => landlordBHs.includes(b.boardingHouseId));
    },
    [bookings, boardingHouses]
  );

  const createBooking = useCallback(
    (data: CreateBookingData): Booking => {
      const bookingType = data.bookingType || 'booking';

      const hasExistingBooking =
        bookingType === 'booking' &&
        bookings.some(
          booking =>
            (booking.parentId === data.parentId || booking.studentId === data.studentId) &&
            ['pending', 'confirmed', 'active'].includes(booking.status)
        );

      if (hasExistingBooking) {
        throw new Error(
          'Existing booking found. Complete or cancel current booking before making a new one.'
        );
      }

      const newBooking: Booking = {
        id: generateBookingId(),
        ...data,
        bookingType,
        paymentStatus: data.paymentStatus || 'unpaid',
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      setBookings(prev => [...prev, newBooking]);
      setRooms(prev =>
        prev.map(r => (r.id === data.roomId ? { ...r, isAvailable: false } : r))
      );

      void supabase
        .from('bookings')
        .insert({
          id: newBooking.id,
          parent_id: data.parentId,
          student_id: data.studentId,
          room_id: data.roomId,
          boarding_house_id: data.boardingHouseId,
          move_in_date: data.moveInDate,
          move_out_date: data.moveOutDate,
          status: 'pending',
          reservation_fee: data.reservationFee,
          monthly_rent: data.monthlyRent,
          booking_type: bookingType,
          reservation_expires_at: data.reservationExpiresAt || null,
          payment_status: data.paymentStatus || 'unpaid',
        })
        .then(({ error }) => {
          if (error) console.error('createBooking error:', error);
        });

      void supabase.from('rooms').update({ is_available: false }).eq('id', data.roomId);

      // Create a payment record for the reservation fee. If the booking was
      // marked paid up-front, the payment lands as paid; otherwise pending.
      const now = new Date().toISOString();
      const isPaid = (data.paymentStatus || 'unpaid') === 'paid';
      const room = rooms.find(r => r.id === data.roomId);
      const bh = boardingHouses.find(b => b.id === data.boardingHouseId);
      const landlordId = bh?.landlordId;

      void supabase
        .from('payments')
        .insert({
          booking_id: newBooking.id,
          payer_id: data.parentId,
          payee_id: landlordId ?? null,
          boarding_house_id: data.boardingHouseId,
          amount: data.reservationFee,
          payment_type: 'reservation_fee',
          status: isPaid ? 'paid' : 'pending',
          paid_at: isPaid ? now : null,
          notes:
            bookingType === 'reservation'
              ? `Reservation hold for room ${room?.roomNumber ?? ''}`.trim()
              : `Reservation fee for room ${room?.roomNumber ?? ''}`.trim(),
        })
        .select()
        .single()
        .then(({ data: inserted, error }) => {
          if (error) {
            console.error('createBooking payment insert error:', error);
            return;
          }
          if (inserted) {
            setPayments(prev => [...prev, mapPayment(inserted as Row)]);
          }
        });

      return newBooking;
    },
    [bookings, rooms, boardingHouses]
  );

  const confirmBooking = useCallback((bookingId: string) => {
    const confirmedAt = new Date().toISOString();
    setBookings(prev =>
      prev.map(b => (b.id === bookingId ? { ...b, status: 'confirmed', confirmedAt } : b))
    );
    void supabase
      .from('bookings')
      .update({ status: 'confirmed', confirmed_at: confirmedAt })
      .eq('id', bookingId)
      .then(({ error }) => {
        if (error) console.error('confirmBooking error:', error);
      });
  }, []);

  const confirmMoveIn = useCallback((data: ConfirmMoveInData) => {
    const now = new Date().toISOString();
    const verification: MoveInVerification = {
      ...data,
      isVerified: true,
      createdAt: now,
    };
    setMoveInVerifications(prev => [...prev, verification]);
    setBookings(prev =>
      prev.map(b =>
        b.id === data.bookingId ? { ...b, status: 'active', moveInConfirmedAt: now } : b
      )
    );

    void supabase.from('move_in_verifications').insert({
      booking_id: data.bookingId,
      student_id: data.studentId,
      confirmed_date: data.confirmedDate,
      room_number: data.roomNumber,
      boarding_house_name: data.boardingHouseName,
      verification_method: data.verificationMethod || null,
      verification_photo: data.verificationPhoto || null,
      is_verified: true,
    });
    void supabase
      .from('bookings')
      .update({ status: 'active', move_in_confirmed_at: now })
      .eq('id', data.bookingId);
  }, []);

  // ---------------- Review Tokens ----------------
  const getReviewToken = useCallback(
    (token: string) => reviewTokens.find(t => t.token === token),
    [reviewTokens]
  );

  const addNotification = useCallback(
    (data: Omit<Notification, 'id' | 'createdAt' | 'isRead'>) => {
      const id = `notif-${generateId()}`;
      const notification: Notification = {
        ...data,
        id,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      setNotifications(prev => [...prev, notification]);

      void supabase.from('notifications').insert({
        user_id: data.userId,
        type: data.type,
        title: data.title,
        message: data.message,
        is_read: false,
        metadata: data.metadata ?? null,
      });
    },
    []
  );

  const createReviewToken = useCallback(
    (bookingId: string, studentId: string): ReviewToken => {
      const token: ReviewToken = {
        token: generateReviewToken(),
        bookingId,
        studentId,
        isUsed: false,
        expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
      };
      setReviewTokens(prev => [...prev, token]);

      void supabase.from('review_tokens').insert({
        token: token.token,
        booking_id: bookingId,
        student_id: studentId,
        is_used: false,
        expires_at: token.expiresAt,
      });

      addNotification({
        userId: studentId,
        type: 'review_invitation',
        title: 'Share Your Experience!',
        message:
          'Your stay has ended. Please share your experience to help future tenants. Your review link expires in 14 days.',
        metadata: { token: token.token, bookingId },
      });

      return token;
    },
    [addNotification]
  );

  const createReward = useCallback(
    (reviewId: string, studentId: string): Reward => {
      const couponCode = `SS-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      const now = new Date().toISOString();
      const reward: Reward = {
        id: `reward-${generateId()}`,
        reviewId,
        studentId,
        type: 'gcash',
        amount: 30,
        couponCode,
        status: 'released',
        createdAt: now,
        releasedAt: now,
      };
      setRewards(prev => [...prev, reward]);

      void supabase.from('rewards').insert({
        review_id: reviewId,
        student_id: studentId,
        type: 'gcash',
        amount: 30,
        coupon_code: couponCode,
        status: 'released',
        released_at: now,
      });

      addNotification({
        userId: studentId,
        type: 'reward_released',
        title: 'Coupon Received!',
        message: `You received a PHP 30 coupon after your verified review. Code: ${couponCode}`,
        metadata: { rewardId: reward.id, amount: 30, couponCode },
      });

      return reward;
    },
    [addNotification]
  );

  const completeBooking = useCallback(
    (bookingId: string) => {
      const booking = bookings.find(b => b.id === bookingId);
      if (!booking) return;

      const existingToken = reviewTokens.find(t => t.bookingId === bookingId);
      const now = new Date().toISOString();

      setBookings(prev =>
        prev.map(b =>
          b.id === bookingId ? { ...b, status: 'completed', completedAt: now } : b
        )
      );
      setRooms(prev =>
        prev.map(r => (r.id === booking.roomId ? { ...r, isAvailable: true } : r))
      );

      void supabase
        .from('bookings')
        .update({ status: 'completed', completed_at: now })
        .eq('id', bookingId);
      void supabase.from('rooms').update({ is_available: true }).eq('id', booking.roomId);

      if (!existingToken) {
        createReviewToken(bookingId, booking.studentId);
      }
    },
    [bookings, reviewTokens, createReviewToken]
  );

  // Auto-complete bookings whose moveOutDate has passed
  useEffect(() => {
    const today = new Date();
    const dueBookings = bookings.filter(b => {
      if (b.status !== 'active') return false;
      const moveOut = new Date(b.moveOutDate);
      return moveOut < today;
    });
    dueBookings.forEach(b => completeBooking(b.id));
  }, [bookings, completeBooking]);

  // Move-In Verifications
  const getMoveInVerification = useCallback(
    (bookingId: string) => moveInVerifications.find(m => m.bookingId === bookingId),
    [moveInVerifications]
  );

  const validateReviewToken = useCallback(
    (token: string): { valid: boolean; error?: string } => {
      const reviewToken = reviewTokens.find(t => t.token === token);

      if (!reviewToken) {
        return { valid: false, error: 'Invalid token. This review link is not valid.' };
      }

      const booking = bookings.find(b => b.id === reviewToken.bookingId);
      if (!booking || booking.status !== 'completed') {
        return { valid: false, error: 'This booking is not completed yet.' };
      }

      if (reviewToken.isUsed) {
        return { valid: false, error: 'This review link has already been used.' };
      }

      if (new Date(reviewToken.expiresAt) < new Date()) {
        return { valid: false, error: 'This review link has expired.' };
      }

      return { valid: true };
    },
    [reviewTokens, bookings]
  );

  // ---------------- Reviews ----------------
  const getReview = useCallback((id: string) => reviews.find(r => r.id === id), [reviews]);
  const getReviewsByRoom = useCallback(
    (roomId: string) =>
      reviews.filter(r => r.roomId === roomId && r.status === 'published'),
    [reviews]
  );
  const getReviewsByBoardingHouse = useCallback(
    (boardingHouseId: string) =>
      reviews.filter(
        r => r.boardingHouseId === boardingHouseId && r.status === 'published'
      ),
    [reviews]
  );
  const getReviewsByStudent = useCallback(
    (studentId: string) => reviews.filter(r => r.studentId === studentId),
    [reviews]
  );
  const getPendingReviews = useCallback(
    () => reviews.filter(r => r.status === 'pending'),
    [reviews]
  );
  const getFlaggedReviews = useCallback(
    () => reviews.filter(r => r.status === 'flagged'),
    [reviews]
  );

  const submitReview = useCallback(
    (data: SubmitReviewData): Review => {
      const booking = bookings.find(b => b.id === data.bookingId);
      const moveInDate = booking ? new Date(booking.moveInDate) : new Date();
      const id = (typeof crypto !== 'undefined' && 'randomUUID' in crypto)
        ? crypto.randomUUID()
        : `review-${generateId()}`;
      const now = new Date().toISOString();
      const tokenExpiresAt =
        reviewTokens.find(t => t.token === data.token)?.expiresAt || '';

      const newReview: Review = {
        id,
        ...data,
        status: 'pending',
        tokenUsedAt: now,
        tokenExpiresAt,
        stayMonth: moveInDate.toLocaleDateString('en-US', { month: 'long' }),
        stayYear: moveInDate.getFullYear(),
        createdAt: now,
        verifiedTenant: true,
        reviewToken: data.token,
      };

      setReviews(prev => [...prev, newReview]);
      setReviewTokens(prev =>
        prev.map(t => (t.token === data.token ? { ...t, isUsed: true } : t))
      );

      void supabase.from('reviews').insert({
        id,
        booking_id: data.bookingId,
        student_id: data.studentId,
        room_id: data.roomId,
        boarding_house_id: data.boardingHouseId,
        stay_location: data.stayLocation,
        overall_rating: data.overallRating,
        rating_safety: data.categoryRatings.safety,
        rating_cleanliness: data.categoryRatings.cleanliness,
        rating_noise_level: data.categoryRatings.noiseLevel,
        rating_internet_quality: data.categoryRatings.internetQuality,
        rating_landlord_behavior: data.categoryRatings.landlordBehavior,
        rating_security: data.categoryRatings.security,
        rating_maintenance: data.categoryRatings.maintenance,
        rating_value: data.categoryRatings.value,
        written_review: data.writtenReview,
        photos: data.photos,
        status: 'pending',
        review_token: data.token,
        token_used_at: now,
        token_expires_at: tokenExpiresAt || now,
        stay_month: newReview.stayMonth,
        stay_year: newReview.stayYear,
        verified_tenant: true,
      });
      void supabase
        .from('review_tokens')
        .update({ is_used: true })
        .eq('token', data.token);

      const boardingHouse = boardingHouses.find(bh => bh.id === data.boardingHouseId);
      if (boardingHouse) {
        addNotification({
          userId: boardingHouse.landlordId,
          type: 'flag_notification',
          title: 'New Review Submitted',
          message: `A new review has been submitted for ${boardingHouse.name}. You have 48 hours to flag it if it violates platform rules.`,
          metadata: { reviewId: newReview.id },
        });
      }

      return newReview;
    },
    [bookings, reviewTokens, boardingHouses, addNotification]
  );

  const approveReview = useCallback(
    (reviewId: string) => {
      const now = new Date().toISOString();
      let approved: Review | undefined;
      setReviews(prev =>
        prev.map(r => {
          if (r.id !== reviewId) return r;
          approved = { ...r, status: 'published', publishedAt: now };
          return approved;
        })
      );

      void supabase
        .from('reviews')
        .update({ status: 'published', published_at: now })
        .eq('id', reviewId);

      if (approved) {
        const roomReviews = [
          ...reviews.filter(r => r.roomId === approved!.roomId && r.status === 'published'),
          approved,
        ];
        const avg = roomReviews.reduce((s, r) => s + r.overallRating, 0) / roomReviews.length;
        const rounded = Math.round(avg * 10) / 10;
        setRooms(prev =>
          prev.map(r =>
            r.id === approved!.roomId
              ? { ...r, rating: rounded, totalReviews: roomReviews.length }
              : r
          )
        );
        void supabase
          .from('rooms')
          .update({ rating: rounded, total_reviews: roomReviews.length })
          .eq('id', approved.roomId);

        createReward(reviewId, approved.studentId);
        addNotification({
          userId: approved.studentId,
          type: 'review_published',
          title: 'Your Review is Live!',
          message: 'Your review has been published. Thank you for helping other students!',
          metadata: { reviewId },
        });
      }
    },
    [reviews, createReward, addNotification]
  );

  const flagReview = useCallback(
    (reviewId: string, landlordId: string, reason: string, flagType: string) => {
      const flag: ReviewFlag = {
        id: `flag-${generateId()}`,
        reviewId,
        landlordId,
        reason,
        flagType: flagType as ReviewFlag['flagType'],
        createdAt: new Date().toISOString(),
      };
      setReviewFlags(prev => [...prev, flag]);
      setReviews(prev =>
        prev.map(r =>
          r.id === reviewId
            ? {
                ...r,
                status: 'flagged',
                flagReason: reason,
                flaggedAt: new Date().toISOString(),
              }
            : r
        )
      );

      void supabase.from('review_flags').insert({
        review_id: reviewId,
        landlord_id: landlordId,
        reason,
        flag_type: flagType,
      });
      void supabase
        .from('reviews')
        .update({
          status: 'flagged',
          flag_reason: reason,
          flagged_at: new Date().toISOString(),
        })
        .eq('id', reviewId);
    },
    []
  );

  const resolveFlag = useCallback(
    (reviewId: string, resolution: 'approved' | 'removed', adminNotes?: string) => {
      const now = new Date().toISOString();
      setReviews(prev =>
        prev.map(r =>
          r.id === reviewId
            ? {
                ...r,
                status: resolution === 'approved' ? 'published' : 'removed',
                adminNotes,
                publishedAt: resolution === 'approved' ? now : undefined,
              }
            : r
        )
      );
      setReviewFlags(prev =>
        prev.map(f =>
          f.reviewId === reviewId
            ? { ...f, resolvedAt: now, resolution, adminNotes }
            : f
        )
      );

      const newStatus = resolution === 'approved' ? 'published' : 'removed';
      void supabase
        .from('reviews')
        .update({
          status: newStatus,
          admin_notes: adminNotes ?? null,
          published_at: resolution === 'approved' ? now : null,
        })
        .eq('id', reviewId);
      void supabase
        .from('review_flags')
        .update({
          resolved_at: now,
          resolution,
          admin_notes: adminNotes ?? null,
        })
        .eq('review_id', reviewId);

      const review = reviews.find(r => r.id === reviewId);
      if (review && resolution === 'approved') {
        createReward(reviewId, review.studentId);
      }
    },
    [reviews, createReward]
  );

  const addLandlordResponse = useCallback((reviewId: string, response: string) => {
    const now = new Date().toISOString();
    setReviews(prev =>
      prev.map(r =>
        r.id === reviewId
          ? { ...r, landlordResponse: response, landlordResponseAt: now }
          : r
      )
    );
    void supabase
      .from('reviews')
      .update({ landlord_response: response, landlord_response_at: now })
      .eq('id', reviewId);
  }, []);

  // Review Flags
  const getReviewFlags = useCallback(
    (reviewId: string) => reviewFlags.filter(f => f.reviewId === reviewId),
    [reviewFlags]
  );

  // Rewards
  const getRewardsByStudent = useCallback(
    (studentId: string) => rewards.filter(r => r.studentId === studentId),
    [rewards]
  );

  // Notifications
  const getNotificationsByUser = useCallback(
    (userId: string) =>
      notifications
        .filter(n => n.userId === userId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [notifications]
  );

  const markNotificationRead = useCallback((notificationId: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === notificationId ? { ...n, isRead: true } : n))
    );
    void supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);
  }, []);

  // Document Verification
  const approveDocument = useCallback(
    async (userId: string, userRole: 'student' | 'landlord') => {
      const now = new Date().toISOString();
      const table = userRole === 'student' ? 'student_profiles' : 'landlord_profiles';

      const { data: { user: authUser } } = await supabase.auth.getUser();
      const verifierId = authUser?.id ?? null;

      const { error: profileError } = await supabase
        .from(table)
        .update({
          verification_status: 'verified',
          identity_verification_status: 'verified',
          verified_by: verifierId,
          verified_at: now,
        })
        .eq('user_id', userId);
      if (profileError) console.error('approveDocument profile error:', profileError);

      const { error: userError } = await supabase
        .from('users')
        .update({ is_verified: true })
        .eq('id', userId);
      if (userError) console.error('approveDocument user error:', userError);

      const { error: docError } = await supabase
        .from('document_verifications')
        .update({
          status: 'approved',
          admin_id: verifierId,
          reviewed_at: now,
        })
        .eq('user_id', userId);
      if (docError) console.error('approveDocument document error:', docError);

      addNotification({
        userId,
        type: 'booking_confirmed',
        title: 'Documents Approved',
        message:
          'Your documents have been approved. You can now use all platform features.',
        metadata: { kind: 'document_approval' },
      });
    },
    [addNotification]
  );

  const rejectDocument = useCallback(
    async (userId: string, userRole: 'student' | 'landlord', reason: string) => {
      const now = new Date().toISOString();
      const table = userRole === 'student' ? 'student_profiles' : 'landlord_profiles';

      const { data: { user: authUser } } = await supabase.auth.getUser();
      const verifierId = authUser?.id ?? null;

      const { error: profileError } = await supabase
        .from(table)
        .update({
          verification_status: 'rejected',
          identity_verification_status: 'rejected',
          verification_notes: reason,
          verified_by: verifierId,
          verified_at: now,
        })
        .eq('user_id', userId);
      if (profileError) console.error('rejectDocument profile error:', profileError);

      const { error: docError } = await supabase
        .from('document_verifications')
        .update({
          status: 'rejected',
          admin_id: verifierId,
          admin_notes: reason,
          reviewed_at: now,
        })
        .eq('user_id', userId);
      if (docError) console.error('rejectDocument document error:', docError);

      addNotification({
        userId,
        type: 'flag_notification',
        title: 'Documents Need Attention',
        message: `Your documents were not approved. Reason: ${reason}`,
        metadata: { kind: 'document_rejection', reason },
      });
    },
    [addNotification]
  );

  // ---------------- Payments ----------------
  const getPaymentsByBooking = useCallback(
    (bookingId: string) =>
      payments
        .filter(p => p.bookingId === bookingId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [payments]
  );

  const getPaymentsByPayer = useCallback(
    (payerId: string) =>
      payments
        .filter(p => p.payerId === payerId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [payments]
  );

  const getPaymentsByPayee = useCallback(
    (payeeId: string) =>
      payments
        .filter(p => p.payeeId === payeeId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [payments]
  );

  const recordPayment = useCallback((data: RecordPaymentData): Payment => {
    const id = (typeof crypto !== 'undefined' && 'randomUUID' in crypto)
      ? crypto.randomUUID()
      : `pmt-${generateId()}`;
    const now = new Date().toISOString();
    const status = data.status ?? 'pending';
    const newPayment: Payment = {
      id,
      bookingId: data.bookingId,
      payerId: data.payerId,
      payeeId: data.payeeId,
      boardingHouseId: data.boardingHouseId,
      amount: data.amount,
      paymentType: data.paymentType,
      paymentMethod: data.paymentMethod,
      referenceNumber: data.referenceNumber,
      status,
      notes: data.notes,
      paidAt: status === 'paid' ? (data.paidAt ?? now) : data.paidAt,
      createdAt: now,
      updatedAt: now,
    };
    setPayments(prev => [...prev, newPayment]);

    void supabase
      .from('payments')
      .insert({
        id,
        booking_id: data.bookingId ?? null,
        payer_id: data.payerId ?? null,
        payee_id: data.payeeId ?? null,
        boarding_house_id: data.boardingHouseId ?? null,
        amount: data.amount,
        payment_type: data.paymentType,
        payment_method: data.paymentMethod ?? null,
        reference_number: data.referenceNumber ?? null,
        status,
        notes: data.notes ?? null,
        paid_at: newPayment.paidAt ?? null,
      })
      .then(({ error }) => {
        if (error) console.error('recordPayment error:', error);
      });

    return newPayment;
  }, []);

  const markPaymentPaid = useCallback(
    (paymentId: string, method?: PaymentMethod, referenceNumber?: string) => {
      const now = new Date().toISOString();
      setPayments(prev =>
        prev.map(p =>
          p.id === paymentId
            ? {
                ...p,
                status: 'paid',
                paymentMethod: method ?? p.paymentMethod,
                referenceNumber: referenceNumber ?? p.referenceNumber,
                paidAt: now,
                updatedAt: now,
              }
            : p
        )
      );

      const paid = payments.find(p => p.id === paymentId);
      if (paid?.bookingId) {
        setBookings(prev =>
          prev.map(b => (b.id === paid.bookingId ? { ...b, paymentStatus: 'paid' } : b))
        );
        void supabase
          .from('bookings')
          .update({ payment_status: 'paid' })
          .eq('id', paid.bookingId);
      }

      void supabase
        .from('payments')
        .update({
          status: 'paid',
          payment_method: method ?? null,
          reference_number: referenceNumber ?? null,
          paid_at: now,
        })
        .eq('id', paymentId)
        .then(({ error }) => {
          if (error) console.error('markPaymentPaid error:', error);
        });
    },
    [payments]
  );

  const updatePaymentStatus = useCallback(
    (paymentId: string, status: PaymentStatus, notes?: string) => {
      const now = new Date().toISOString();
      setPayments(prev =>
        prev.map(p =>
          p.id === paymentId
            ? {
                ...p,
                status,
                notes: notes ?? p.notes,
                paidAt: status === 'paid' ? now : p.paidAt,
                updatedAt: now,
              }
            : p
        )
      );

      void supabase
        .from('payments')
        .update({
          status,
          notes: notes ?? null,
          paid_at: status === 'paid' ? now : null,
        })
        .eq('id', paymentId)
        .then(({ error }) => {
          if (error) console.error('updatePaymentStatus error:', error);
        });
    },
    []
  );

  const value: AppDataContextType = {
    boardingHouses,
    getBoardingHouse,
    getBoardingHousesByLandlord,
    createBoardingHouse,
    rooms,
    getRoom,
    getRoomsByBoardingHouse,
    getAvailableRooms,
    createRoom,
    updateRoom,
    bookings,
    getBooking,
    getBookingsByParent,
    getBookingsByStudent,
    getBookingsByLandlord,
    createBooking,
    confirmBooking,
    confirmMoveIn,
    completeBooking,
    moveInVerifications,
    getMoveInVerification,
    reviewTokens,
    getReviewToken,
    createReviewToken,
    validateReviewToken,
    reviews,
    getReview,
    getReviewsByRoom,
    getReviewsByBoardingHouse,
    getReviewsByStudent,
    getPendingReviews,
    getFlaggedReviews,
    submitReview,
    approveReview,
    flagReview,
    resolveFlag,
    addLandlordResponse,
    reviewFlags,
    getReviewFlags,
    rewards,
    getRewardsByStudent,
    createReward,
    notifications,
    getNotificationsByUser,
    markNotificationRead,
    addNotification,
    payments,
    getPaymentsByBooking,
    getPaymentsByPayer,
    getPaymentsByPayee,
    recordPayment,
    markPaymentPaid,
    updatePaymentStatus,
    approveDocument,
    rejectDocument,
  };

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextType {
  const context = useContext(AppDataContext);
  if (context === undefined) {
    throw new Error('useAppData must be used within an AppDataProvider');
  }
  return context;
}

export default AppDataContext;
