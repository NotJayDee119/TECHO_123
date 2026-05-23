// App Data Context for SharedSpace Platform
// Manages bookings, reviews, rooms, boarding houses, etc.
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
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
} from '../types';
import {
  mockBoardingHouses,
  mockRooms,
  mockBookings,
  mockReviews,
  mockMoveInVerifications,
  mockReviewTokens,
  mockRewards,
  mockReviewFlags,
  mockNotifications,
} from '../data/mockData';
import { storage, generateId, generateBookingId, generateReviewToken } from '../utils/helpers';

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
  
  // Document Verification
  approveDocument?: (userId: string, userRole: 'student' | 'landlord') => Promise<void>;
  rejectDocument?: (userId: string, userRole: 'student' | 'landlord', reason: string) => Promise<void>;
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

const STORAGE_KEYS = {
  boardingHouses: 'sharedspace_boarding_houses',
  rooms: 'sharedspace_rooms',
  bookings: 'sharedspace_bookings',
  moveInVerifications: 'sharedspace_move_in_verifications',
  reviewTokens: 'sharedspace_review_tokens',
  reviews: 'sharedspace_reviews',
  reviewFlags: 'sharedspace_review_flags',
  rewards: 'sharedspace_rewards',
  notifications: 'sharedspace_notifications',
};

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [boardingHouses, setBoardingHouses] = useState<BoardingHouse[]>(() =>
    storage.get(STORAGE_KEYS.boardingHouses, mockBoardingHouses)
  );
  const [rooms, setRooms] = useState<Room[]>(() =>
    storage.get(STORAGE_KEYS.rooms, mockRooms)
  );
  const [bookings, setBookings] = useState<Booking[]>(() =>
    storage.get(STORAGE_KEYS.bookings, mockBookings)
  );
  const [moveInVerifications, setMoveInVerifications] = useState<MoveInVerification[]>(() =>
    storage.get(STORAGE_KEYS.moveInVerifications, mockMoveInVerifications)
  );
  const [reviewTokens, setReviewTokens] = useState<ReviewToken[]>(() =>
    storage.get(STORAGE_KEYS.reviewTokens, mockReviewTokens)
  );
  const [reviews, setReviews] = useState<Review[]>(() =>
    storage.get(STORAGE_KEYS.reviews, mockReviews)
  );
  const [reviewFlags, setReviewFlags] = useState<ReviewFlag[]>(() =>
    storage.get(STORAGE_KEYS.reviewFlags, mockReviewFlags)
  );
  const [rewards, setRewards] = useState<Reward[]>(() =>
    storage.get(STORAGE_KEYS.rewards, mockRewards)
  );
  const [notifications, setNotifications] = useState<Notification[]>(() =>
    storage.get(STORAGE_KEYS.notifications, mockNotifications)
  );

  // Persist to localStorage
  useEffect(() => { storage.set(STORAGE_KEYS.boardingHouses, boardingHouses); }, [boardingHouses]);
  useEffect(() => { storage.set(STORAGE_KEYS.rooms, rooms); }, [rooms]);
  useEffect(() => { storage.set(STORAGE_KEYS.bookings, bookings); }, [bookings]);
  useEffect(() => { storage.set(STORAGE_KEYS.moveInVerifications, moveInVerifications); }, [moveInVerifications]);
  useEffect(() => { storage.set(STORAGE_KEYS.reviewTokens, reviewTokens); }, [reviewTokens]);
  useEffect(() => { storage.set(STORAGE_KEYS.reviews, reviews); }, [reviews]);
  useEffect(() => { storage.set(STORAGE_KEYS.reviewFlags, reviewFlags); }, [reviewFlags]);
  useEffect(() => { storage.set(STORAGE_KEYS.rewards, rewards); }, [rewards]);
  useEffect(() => { storage.set(STORAGE_KEYS.notifications, notifications); }, [notifications]);

  // Boarding Houses
  const getBoardingHouse = useCallback((id: string) => boardingHouses.find(bh => bh.id === id), [boardingHouses]);
  const getBoardingHousesByLandlord = useCallback((landlordId: string) =>
    boardingHouses.filter(bh => bh.landlordId === landlordId), [boardingHouses]);
  const createBoardingHouse = useCallback((data: CreateBoardingHouseData): BoardingHouse => {
    const newBoardingHouse: BoardingHouse = {
      id: `bh-${generateId()}`,
      ...data,
      rating: 0,
      totalReviews: 0,
      createdAt: new Date().toISOString(),
    };
    setBoardingHouses(prev => [...prev, newBoardingHouse]);
    return newBoardingHouse;
  }, []);

  // Rooms
  const getRoom = useCallback((id: string) => rooms.find(r => r.id === id), [rooms]);
  const getRoomsByBoardingHouse = useCallback((boardingHouseId: string) =>
    rooms.filter(r => r.boardingHouseId === boardingHouseId), [rooms]);
  const getAvailableRooms = useCallback(() => rooms.filter(r => r.isAvailable), [rooms]);
  const createRoom = useCallback((data: CreateRoomData): Room => {
    const newRoom: Room = {
      id: `room-${generateId()}`,
      ...data,
      isAvailable: true,
      rating: 0,
      totalReviews: 0,
    };
    setRooms(prev => [...prev, newRoom]);
    return newRoom;
  }, []);

  const updateRoom = useCallback((roomId: string, data: UpdateRoomData): Room | undefined => {
    let updatedRoom: Room | undefined;
    setRooms(prev => prev.map(room => {
      if (room.id !== roomId) return room;
      updatedRoom = { ...room, ...data };
      return updatedRoom;
    }));
    return updatedRoom;
  }, []);

  // Bookings
  const getBooking = useCallback((id: string) => bookings.find(b => b.id === id), [bookings]);
  const getBookingsByParent = useCallback((parentId: string) =>
    bookings.filter(b => b.parentId === parentId), [bookings]);
  const getBookingsByStudent = useCallback((studentId: string) =>
    bookings.filter(b => b.studentId === studentId), [bookings]);
  const getBookingsByLandlord = useCallback((landlordId: string) => {
    const landlordBHs = boardingHouses.filter(bh => bh.landlordId === landlordId).map(bh => bh.id);
    return bookings.filter(b => landlordBHs.includes(b.boardingHouseId));
  }, [bookings, boardingHouses]);

  const createBooking = useCallback((data: CreateBookingData): Booking => {
    const bookingType = data.bookingType || 'booking';

    const hasExistingBooking = bookingType === 'booking' && bookings.some((booking) =>
      (booking.parentId === data.parentId || booking.studentId === data.studentId) &&
      ['pending', 'confirmed', 'active'].includes(booking.status)
    );

    if (hasExistingBooking) {
      throw new Error('Existing booking found. Complete or cancel current booking before making a new one.');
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
    
    // Mark room as unavailable
    setRooms(prev => prev.map(r =>
      r.id === data.roomId ? { ...r, isAvailable: false } : r
    ));
    
    return newBooking;
  }, [bookings]);

  const confirmBooking = useCallback((bookingId: string) => {
    setBookings(prev => prev.map(b =>
      b.id === bookingId
        ? { ...b, status: 'confirmed', confirmedAt: new Date().toISOString() }
        : b
    ));
  }, []);

  const confirmMoveIn = useCallback((data: ConfirmMoveInData) => {
    const verification: MoveInVerification = {
      ...data,
      isVerified: true,
      createdAt: new Date().toISOString(),
    };
    setMoveInVerifications(prev => [...prev, verification]);
    
    setBookings(prev => prev.map(b =>
      b.id === data.bookingId
        ? { ...b, status: 'active', moveInConfirmedAt: new Date().toISOString() }
        : b
    ));
  }, []);

  const completeBooking = useCallback((bookingId: string) => {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return;

    const existingToken = reviewTokens.find(t => t.bookingId === bookingId);

    setBookings(prev => prev.map(b =>
      b.id === bookingId
        ? { ...b, status: 'completed', completedAt: new Date().toISOString() }
        : b
    ));

    // Mark room as available again
    setRooms(prev => prev.map(r =>
      r.id === booking.roomId ? { ...r, isAvailable: true } : r
    ));

    if (!existingToken) {
      const token: ReviewToken = {
        token: generateReviewToken(),
        bookingId,
        studentId: booking.studentId,
        isUsed: false,
        expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
      };
      setReviewTokens(prev => [...prev, token]);
      setNotifications(prev => [
        ...prev,
        {
          id: `notif-${generateId()}`,
          userId: booking.studentId,
          type: 'review_invitation',
          title: 'Share Your Experience!',
          message: 'Your stay has ended. Please leave a required review with ratings, location, and photo.',
          isRead: false,
          createdAt: new Date().toISOString(),
          metadata: { token: token.token, bookingId },
        },
      ]);
    }
  }, [bookings, reviewTokens]);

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
  const getMoveInVerification = useCallback((bookingId: string) =>
    moveInVerifications.find(m => m.bookingId === bookingId), [moveInVerifications]);

  // Review Tokens
  const getReviewToken = useCallback((token: string) =>
    reviewTokens.find(t => t.token === token), [reviewTokens]);

  const createReviewToken = useCallback((bookingId: string, studentId: string): ReviewToken => {
    const token: ReviewToken = {
      token: generateReviewToken(),
      bookingId,
      studentId,
      isUsed: false,
      expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days
      createdAt: new Date().toISOString(),
    };
    setReviewTokens(prev => [...prev, token]);

    // Send notification to student
    addNotification({
      userId: studentId,
      type: 'review_invitation',
      title: 'Share Your Experience!',
      message: 'Your stay has ended. Please share your experience to help future tenants. Your review link expires in 14 days.',
      metadata: { token: token.token, bookingId },
    });

    return token;
  }, []);

  const validateReviewToken = useCallback((token: string): { valid: boolean; error?: string } => {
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
  }, [reviewTokens, bookings]);

  // Reviews
  const getReview = useCallback((id: string) => reviews.find(r => r.id === id), [reviews]);
  const getReviewsByRoom = useCallback((roomId: string) =>
    reviews.filter(r => r.roomId === roomId && r.status === 'published'), [reviews]);
  const getReviewsByBoardingHouse = useCallback((boardingHouseId: string) =>
    reviews.filter(r => r.boardingHouseId === boardingHouseId && r.status === 'published'), [reviews]);
  const getReviewsByStudent = useCallback((studentId: string) =>
    reviews.filter(r => r.studentId === studentId), [reviews]);
  const getPendingReviews = useCallback(() =>
    reviews.filter(r => r.status === 'pending'), [reviews]);
  const getFlaggedReviews = useCallback(() =>
    reviews.filter(r => r.status === 'flagged'), [reviews]);

  const submitReview = useCallback((data: SubmitReviewData): Review => {
    const booking = bookings.find(b => b.id === data.bookingId);
    const moveInDate = booking ? new Date(booking.moveInDate) : new Date();
    
    const newReview: Review = {
      id: `review-${generateId()}`,
      ...data,
      status: 'pending',
      tokenUsedAt: new Date().toISOString(),
      tokenExpiresAt: reviewTokens.find(t => t.token === data.token)?.expiresAt || '',
      stayMonth: moveInDate.toLocaleDateString('en-US', { month: 'long' }),
      stayYear: moveInDate.getFullYear(),
      createdAt: new Date().toISOString(),
      verifiedTenant: true,
      reviewToken: data.token,
    };

    setReviews(prev => [...prev, newReview]);

    // Mark token as used
    setReviewTokens(prev => prev.map(t =>
      t.token === data.token ? { ...t, isUsed: true } : t
    ));

    // Notify landlord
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
  }, [bookings, reviewTokens, boardingHouses]);

  const approveReview = useCallback((reviewId: string) => {
    setReviews(prev => prev.map(r =>
      r.id === reviewId
        ? { ...r, status: 'published', publishedAt: new Date().toISOString() }
        : r
    ));

    const review = reviews.find(r => r.id === reviewId);
    if (review) {
      // Update room and boarding house ratings
      const roomReviews = [...reviews.filter(r => r.roomId === review.roomId && r.status === 'published'), review];
      const avgRating = roomReviews.reduce((sum, r) => sum + r.overallRating, 0) / roomReviews.length;
      
      setRooms(prev => prev.map(r =>
        r.id === review.roomId
          ? { ...r, rating: Math.round(avgRating * 10) / 10, totalReviews: roomReviews.length }
          : r
      ));

      // Create reward
      createReward(reviewId, review.studentId);

      // Notify student
      addNotification({
        userId: review.studentId,
        type: 'review_published',
        title: 'Your Review is Live!',
        message: 'Your review has been published. Thank you for helping other students!',
        metadata: { reviewId },
      });
    }
  }, [reviews]);

  const flagReview = useCallback((reviewId: string, landlordId: string, reason: string, flagType: string) => {
    const flag: ReviewFlag = {
      id: `flag-${generateId()}`,
      reviewId,
      landlordId,
      reason,
      flagType: flagType as ReviewFlag['flagType'],
      createdAt: new Date().toISOString(),
    };
    setReviewFlags(prev => [...prev, flag]);

    setReviews(prev => prev.map(r =>
      r.id === reviewId
        ? { ...r, status: 'flagged', flagReason: reason, flaggedAt: new Date().toISOString() }
        : r
    ));
  }, []);

  const resolveFlag = useCallback((reviewId: string, resolution: 'approved' | 'removed', adminNotes?: string) => {
    setReviews(prev => prev.map(r =>
      r.id === reviewId
        ? {
            ...r,
            status: resolution === 'approved' ? 'published' : 'removed',
            adminNotes,
            publishedAt: resolution === 'approved' ? new Date().toISOString() : undefined,
          }
        : r
    ));

    setReviewFlags(prev => prev.map(f =>
      f.reviewId === reviewId
        ? { ...f, resolvedAt: new Date().toISOString(), resolution, adminNotes }
        : f
    ));

    const review = reviews.find(r => r.id === reviewId);
    if (review && resolution === 'approved') {
      createReward(reviewId, review.studentId);
    }
  }, [reviews]);

  const addLandlordResponse = useCallback((reviewId: string, response: string) => {
    setReviews(prev => prev.map(r =>
      r.id === reviewId
        ? { ...r, landlordResponse: response, landlordResponseAt: new Date().toISOString() }
        : r
    ));
  }, []);

  // Review Flags
  const getReviewFlags = useCallback((reviewId: string) =>
    reviewFlags.filter(f => f.reviewId === reviewId), [reviewFlags]);

  // Rewards
  const getRewardsByStudent = useCallback((studentId: string) =>
    rewards.filter(r => r.studentId === studentId), [rewards]);

  const createReward = useCallback((reviewId: string, studentId: string): Reward => {
    const couponCode = `SS-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const reward: Reward = {
      id: `reward-${generateId()}`,
      reviewId,
      studentId,
      type: 'gcash',
      amount: 30,
      couponCode,
      status: 'released',
      createdAt: new Date().toISOString(),
      releasedAt: new Date().toISOString(),
    };
    setRewards(prev => [...prev, reward]);

    addNotification({
      userId: studentId,
      type: 'reward_released',
      title: 'Coupon Received!',
      message: `You received a PHP 30 coupon after your verified review. Code: ${couponCode}`,
      metadata: { rewardId: reward.id, amount: 30, couponCode },
    });

    return reward;
  }, []);

  // Notifications
  const getNotificationsByUser = useCallback((userId: string) =>
    notifications.filter(n => n.userId === userId).sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ), [notifications]);

  const markNotificationRead = useCallback((notificationId: string) => {
    setNotifications(prev => prev.map(n =>
      n.id === notificationId ? { ...n, isRead: true } : n
    ));
  }, []);

  const addNotification = useCallback((data: Omit<Notification, 'id' | 'createdAt' | 'isRead'>) => {
    const notification: Notification = {
      ...data,
      id: `notif-${generateId()}`,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications(prev => [...prev, notification]);
  }, []);

  // Document Verification Functions
  const approveDocument = useCallback(async (userId: string, userRole: 'student' | 'landlord') => {
    // This is a placeholder - in production, this would call Supabase
    console.log(`Approving documents for ${userRole} ${userId}`);
    // The actual implementation would update the user's verification status in the database
  }, []);

  const rejectDocument = useCallback(async (userId: string, userRole: 'student' | 'landlord', reason: string) => {
    // This is a placeholder - in production, this would call Supabase
    console.log(`Rejecting documents for ${userRole} ${userId}: ${reason}`);
    // The actual implementation would update the user's verification status and add rejection notes
  }, []);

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
    approveDocument,
    rejectDocument,
  };

  return (
    <AppDataContext.Provider value={value}>
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData(): AppDataContextType {
  const context = useContext(AppDataContext);
  if (context === undefined) {
    throw new Error('useAppData must be used within an AppDataProvider');
  }
  return context;
}

export default AppDataContext;
