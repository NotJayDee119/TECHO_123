// Landlord Dashboard
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, useAppData } from '../../context';
import {
  Building2,
  Calendar,
  Star,
  CheckCircle,
  Clock,
  Heart,
  MapPin,
  Wifi,
  Shield,
  Pencil,
  CircleDollarSign,
  Percent,
  Wallet,
  Users,
  DoorOpen,
  TriangleAlert,
  BarChart3,
  PieChart,
  Wrench,
  TrendingUp,
} from 'lucide-react';
import { formatDate, formatCurrency } from '../../utils/helpers';

type FormRoomType = 'single' | 'double' | 'dormitory' | 'studio';

interface PropertyFormData {
  name: string;
  address: string;
  city: string;
  description: string;
  coverPhoto: string;
  amenities: string;
}

type DashboardTab = 'dashboard' | 'manageProperty' | 'tenantBookingMonitor';
type TrendView = 'daily' | 'monthly' | 'yearly';
type TenantPaymentStatus = 'paid' | 'pending' | 'overdue';
type DashboardDetailView = 'tenants' | 'vacant' | 'unpaid';

interface RoomListingForm {
  boardingHouseId: string;
  address: string;
  roomNumber: string;
  type: FormRoomType;
  capacity: number;
  pricePerMonth: string;
  description: string;
  coverPhoto: string;
  amenities: string;
  roomLength: string;
  roomWidth: string;
  floorLevel: 'ground' | '2nd' | '3rd';
  windowDirection: 'north' | 'south' | 'east' | 'west';
  naturalLight: 'none' | 'minimal' | 'moderate' | 'abundant';
  ventilationType: 'natural' | 'electric_fan' | 'aircon';
  ceilingHeight: string;
  flooringType: 'tile' | 'wood' | 'concrete';
  wallCondition: 'newly_painted' | 'good' | 'fair' | 'needs_repair';
  bedSize: 'single' | 'double' | 'queen';
  waterAvailability: '24hrs' | 'scheduled';
  waterSchedule: string;
  waterPressure: 'low' | 'medium' | 'high';
  electricityIncluded: 'yes' | 'no';
  electricityMonthlyCap: string;
  wifiIncluded: 'yes' | 'no';
  wifiSpeedMbps: string;
  wifiVerifiedMbps: string;
  backupPower: 'yes' | 'no';
  hotWater: 'yes' | 'no';
  waterSource: 'mwss' | 'deep_well' | 'shared_tank';
  floodHistory: 'never' | 'rarely' | 'sometimes' | 'frequently';
  roadDistanceMeters: string;
  noiseLevel: string;
  nearestTransport: string;
  nearestTransportDistance: string;
  nearestMarket: string;
  nearestMarketDistance: string;
  nearestHospital: string;
  nearestHospitalDistance: string;
  neighborhoodType: 'residential' | 'commercial' | 'mixed';
  streetLighting: 'well_lit' | 'moderate' | 'poorly_lit';
  cctvPresent: 'yes' | 'no';
  cctvLocation: string;
  gatedEntrance: 'yes' | 'no';
  curfewPolicy: 'yes' | 'no';
  curfewTime: string;
  securityGuard: 'yes' | 'no';
  securityGuardHours: string;
  fireExitsPresent: 'yes' | 'no';
  fireExtinguisherPresent: 'yes' | 'no';
  emergencyContactPosted: 'yes' | 'no';
  cookingAllowedInRoom: 'yes' | 'no';
  commonKitchenAvailable: 'yes' | 'no';
  visitorsAllowed: 'yes' | 'daytime_only' | 'no';
  petsAllowed: 'yes' | 'no';
  laundryAreaAvailable: 'yes' | 'no';
  laundryCost: string;
  bathroomType: 'shared' | 'private';
  tenantsSharingBathroom: string;
  parkingAvailable: 'yes' | 'no';
  parkingCost: string;
  photoAircon: string;
  photoBathroom: string;
  photoSecurityPost: string;
  photoCctv: string;
  photoKitchen: string;
  photoParking: string;
  videoWalkthroughUrl: string;
  videoMinutes: string;
  videoHasTimestamp: 'yes' | 'no';
  gpsAddress: string;
  gpsPinnedLocation: string;
}

interface RoomEditForm {
  boardingHouseId: string;
  roomNumber: string;
  type: FormRoomType;
  capacity: string;
  pricePerMonth: string;
  description: string;
  coverPhoto: string;
  amenities: string;
  isAvailable: 'yes' | 'no';
}

const DEFAULT_ROOM_FORM: RoomListingForm = {
  boardingHouseId: '',
  address: '',
  roomNumber: '',
  type: 'single',
  capacity: 1,
  pricePerMonth: '',
  description: '',
  coverPhoto: '',
  amenities: '',
  roomLength: '',
  roomWidth: '',
  floorLevel: 'ground',
  windowDirection: 'north',
  naturalLight: 'moderate',
  ventilationType: 'natural',
  ceilingHeight: '',
  flooringType: 'tile',
  wallCondition: 'good',
  bedSize: 'single',
  waterAvailability: '24hrs',
  waterSchedule: '',
  waterPressure: 'medium',
  electricityIncluded: 'no',
  electricityMonthlyCap: '',
  wifiIncluded: 'no',
  wifiSpeedMbps: '',
  wifiVerifiedMbps: '',
  backupPower: 'no',
  hotWater: 'no',
  waterSource: 'mwss',
  floodHistory: 'never',
  roadDistanceMeters: '',
  noiseLevel: '3',
  nearestTransport: '',
  nearestTransportDistance: '',
  nearestMarket: '',
  nearestMarketDistance: '',
  nearestHospital: '',
  nearestHospitalDistance: '',
  neighborhoodType: 'residential',
  streetLighting: 'moderate',
  cctvPresent: 'no',
  cctvLocation: '',
  gatedEntrance: 'no',
  curfewPolicy: 'no',
  curfewTime: '',
  securityGuard: 'no',
  securityGuardHours: '',
  fireExitsPresent: 'no',
  fireExtinguisherPresent: 'no',
  emergencyContactPosted: 'no',
  cookingAllowedInRoom: 'no',
  commonKitchenAvailable: 'no',
  visitorsAllowed: 'daytime_only',
  petsAllowed: 'no',
  laundryAreaAvailable: 'no',
  laundryCost: '',
  bathroomType: 'shared',
  tenantsSharingBathroom: '',
  parkingAvailable: 'no',
  parkingCost: '',
  photoAircon: '',
  photoBathroom: '',
  photoSecurityPost: '',
  photoCctv: '',
  photoKitchen: '',
  photoParking: '',
  videoWalkthroughUrl: '',
  videoMinutes: '',
  videoHasTimestamp: 'no',
  gpsAddress: '',
  gpsPinnedLocation: '',
};

const REQUIRED_FIELDS: Array<keyof RoomListingForm> = [
  'boardingHouseId',
  'address',
  'roomNumber',
  'pricePerMonth',
  'description',
  'roomLength',
  'roomWidth',
  'ceilingHeight',
  'floodHistory',
  'waterPressure',
  'roadDistanceMeters',
  'noiseLevel',
  'nearestTransport',
  'nearestTransportDistance',
  'nearestMarket',
  'nearestMarketDistance',
  'nearestHospital',
  'nearestHospitalDistance',
];

const DEFAULT_PROPERTY_FORM: PropertyFormData = {
  name: '',
  address: '',
  city: '',
  description: '',
  coverPhoto: '',
  amenities: '',
};

const DEFAULT_ROOM_EDIT_FORM: RoomEditForm = {
  boardingHouseId: '',
  roomNumber: '',
  type: 'single',
  capacity: '1',
  pricePerMonth: '',
  description: '',
  coverPhoto: '',
  amenities: '',
  isAvailable: 'yes',
};

const LandlordDashboard = () => {
  const { user, getStudents } = useAuth();
    const { getBookingsByLandlord, getBoardingHousesByLandlord,
      confirmBooking, rooms, createRoom, createBoardingHouse, updateRoom } = useAppData();
  const [activeTab, setActiveTab] = useState<DashboardTab>('dashboard');
  const [trendView, setTrendView] = useState<TrendView>('monthly');
  const [selectedAnalyticsYear, setSelectedAnalyticsYear] = useState(new Date().getFullYear());
  const [hoveredTrendIndex, setHoveredTrendIndex] = useState<number | null>(null);
  const [selectedOccupancyPropertyId, setSelectedOccupancyPropertyId] = useState<'all' | string>('all');
  const [dashboardDetailView, setDashboardDetailView] = useState<DashboardDetailView>('tenants');
  const [tenantSearch, setTenantSearch] = useState('');
  const [tenantStatusFilter, setTenantStatusFilter] = useState<'all' | TenantPaymentStatus>('all');
  const [vacantSearch, setVacantSearch] = useState('');
  const [vacancyFilter, setVacancyFilter] = useState<'all' | 'recent' | 'long'>('all');
  const [paymentIssueSearch, setPaymentIssueSearch] = useState('');
  const [paymentIssueFilter, setPaymentIssueFilter] = useState<'all' | 'pending' | 'overdue'>('all');
  const [paymentStatusOverrides, setPaymentStatusOverrides] = useState<Record<string, TenantPaymentStatus>>({});
  const [manageBookingSearch, setManageBookingSearch] = useState('');
  const [manageBookingFilter, setManageBookingFilter] = useState<'all' | 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled'>('all');
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);
  const [addRoomStep, setAddRoomStep] = useState(0);
  const [touchedRadioGroups, setTouchedRadioGroups] = useState<Record<string, boolean>>({});
    const [showAddPropertyForm, setShowAddPropertyForm] = useState(false);
  const [propertyAccreditationFile, setPropertyAccreditationFile] = useState<File | null>(null);
  const [showPropertyAccreditationModal, setShowPropertyAccreditationModal] = useState(false);
  const [selectedPropertyForAccreditationId, setSelectedPropertyForAccreditationId] = useState<string | null>(null);
  const [selectedPropertyAccreditationFile, setSelectedPropertyAccreditationFile] = useState<File | null>(null);
  const [propertyAccreditationError, setPropertyAccreditationError] = useState('');
  const [propertyAccreditationSubmissions, setPropertyAccreditationSubmissions] = useState<Record<string, { fileName: string; submittedAt: string }>>({});
  const [showRoomDetailModal, setShowRoomDetailModal] = useState(false);
  const [showEditRoomModal, setShowEditRoomModal] = useState(false);
  const [showBookingDetailModal, setShowBookingDetailModal] = useState(false);
  const [showTenantManagementDetailModal, setShowTenantManagementDetailModal] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [selectedTenantManagementBookingId, setSelectedTenantManagementBookingId] = useState<string | null>(null);
  const [newRoom, setNewRoom] = useState<RoomListingForm>(DEFAULT_ROOM_FORM);
    const [newProperty, setNewProperty] = useState<PropertyFormData>(DEFAULT_PROPERTY_FORM);
  const [editRoomForm, setEditRoomForm] = useState<RoomEditForm>(DEFAULT_ROOM_EDIT_FORM);
  const [roomFormError, setRoomFormError] = useState('');
  const [editRoomError, setEditRoomError] = useState('');
    const [propertyFormError, setPropertyFormError] = useState('');
    const [evidenceFiles, setEvidenceFiles] = useState<Array<{ id: string; name: string; url: string; kind: 'image' | 'video' }>>([]);
      const [accreditationFiles, setAccreditationFiles] = useState<Array<{ id: string; name: string; url: string; kind: 'image' | 'video' }>>([]);

  if (!user || user.role !== 'landlord') {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <Link to="/login" className="text-gray-900 font-semibold hover:underline">Go to Login</Link>
        </div>
      </div>
    );
  }

  const bookings = getBookingsByLandlord(user.id);
  const boardingHouses = getBoardingHousesByLandlord(user.id);
  const pendingBookings = bookings.filter(b => b.status === 'pending');
  const students = getStudents();

  const landlordRooms = useMemo(
    () =>
      rooms
        .filter((room) => boardingHouses.some((bh) => bh.id === room.boardingHouseId))
        .map((room) => ({
          ...room,
          boardingHouse: boardingHouses.find((bh) => bh.id === room.boardingHouseId),
          isSample: false,
        })),
    [rooms, boardingHouses]
  );

  const sampleBoardingHouse = boardingHouses[0] || {
    id: 'sample-bh',
    name: 'Sample Tuluyan Hub Residence',
    city: 'Quezon City',
    address: '123 Campus Avenue, Quezon City',
    description: 'Sample listing preview for landlord room cards.',
    photos: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200'],
    amenities: ['WiFi', 'CCTV', 'Laundry Area', 'Common Kitchen'],
  };

  const sampleRoomCard = {
    id: 'sample-landlord-room',
    boardingHouseId: sampleBoardingHouse.id,
    roomNumber: 'A-101',
    type: 'single' as FormRoomType,
    capacity: 1,
    pricePerMonth: 6500,
    description:
      'Sample room preview. Add your first room listing and your real room cards will appear here automatically.',
    photos: [sampleBoardingHouse.photos[0]],
    amenities: ['Bed', 'Desk', 'Fan', 'WiFi'],
    isAvailable: true,
    rating: 4.8,
    totalReviews: 12,
    boardingHouse: sampleBoardingHouse,
    isSample: true,
  };

  const displayedRoomCards = landlordRooms.length > 0 ? landlordRooms : [sampleRoomCard];

  const selectedRoomData = displayedRoomCards.find((room) => room.id === selectedRoomId) || null;

  const openRoomDetailModal = (roomId: string) => {
    setSelectedRoomId(roomId);
    setShowRoomDetailModal(true);
  };

  const openEditRoomModal = () => {
    if (!selectedRoomData || selectedRoomData.isSample) return;

    setEditRoomError('');
    setEditRoomForm({
      boardingHouseId: selectedRoomData.boardingHouseId,
      roomNumber: selectedRoomData.roomNumber,
      type: selectedRoomData.type,
      capacity: String(selectedRoomData.capacity),
      pricePerMonth: String(selectedRoomData.pricePerMonth),
      description: selectedRoomData.description,
      coverPhoto: selectedRoomData.photos[0] || '',
      amenities: selectedRoomData.amenities.join(', '),
      isAvailable: selectedRoomData.isAvailable ? 'yes' : 'no',
    });
    setShowEditRoomModal(true);
  };

  const handleSaveRoomEdit = (e: React.FormEvent) => {
    e.preventDefault();
    setEditRoomError('');

    if (!selectedRoomData || selectedRoomData.isSample) {
      setEditRoomError('Sample room cannot be edited.');
      return;
    }

    if (!editRoomForm.roomNumber.trim() || !editRoomForm.pricePerMonth.trim() || !editRoomForm.description.trim()) {
      setEditRoomError('Room number, monthly price, and description are required.');
      return;
    }

    const capacity = Number(editRoomForm.capacity);
    const pricePerMonth = Number(editRoomForm.pricePerMonth);

    if (!Number.isFinite(capacity) || capacity < 1) {
      setEditRoomError('Capacity must be at least 1.');
      return;
    }

    if (!Number.isFinite(pricePerMonth) || pricePerMonth < 0) {
      setEditRoomError('Monthly price must be a valid non-negative number.');
      return;
    }

    updateRoom(selectedRoomData.id, {
      boardingHouseId: editRoomForm.boardingHouseId,
      roomNumber: editRoomForm.roomNumber.trim(),
      type: editRoomForm.type,
      capacity,
      pricePerMonth,
      description: editRoomForm.description.trim(),
      photos: [
        editRoomForm.coverPhoto.trim() ||
          selectedRoomData.boardingHouse?.photos[0] ||
          'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
      ],
      amenities: editRoomForm.amenities
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      isAvailable: editRoomForm.isAvailable === 'yes',
    });

    setShowEditRoomModal(false);
  };

  const landlordRoomIds = useMemo(
    () => rooms.filter((room) => boardingHouses.some((bh) => bh.id === room.boardingHouseId)).map((room) => room.id),
    [rooms, boardingHouses]
  );

  const bookingMonitorRows = useMemo(() => {
    return bookings
      .filter((booking) => landlordRoomIds.includes(booking.roomId))
      .map((booking) => {
        const student = students.find((item) => item.id === booking.studentId);
        const room = rooms.find((item) => item.id === booking.roomId);
        const boardingHouse = boardingHouses.find((item) => item.id === booking.boardingHouseId);

        return {
          id: booking.id,
          bookedAt: booking.createdAt,
          tenantName: student ? `${student.firstName} ${student.lastName}` : 'Unknown tenant',
          propertyName: boardingHouse?.name || 'Unknown property',
          roomNumber: room?.roomNumber || 'N/A',
          moveInDate: booking.moveInDate,
          monthlyRent: booking.monthlyRent,
          status: booking.status,
        };
      })
      .filter((row) => {
        const normalizedSearch = manageBookingSearch.trim().toLowerCase();
        const matchesSearch =
          normalizedSearch.length === 0 ||
          row.tenantName.toLowerCase().includes(normalizedSearch) ||
          row.propertyName.toLowerCase().includes(normalizedSearch) ||
          row.roomNumber.toLowerCase().includes(normalizedSearch) ||
          row.id.toLowerCase().includes(normalizedSearch);

        const matchesFilter = manageBookingFilter === 'all' || row.status === manageBookingFilter;
        return matchesSearch && matchesFilter;
      })
      .sort((a, b) => {
        const statusPriority = (status: string) => (status === 'pending' ? 0 : 1);
        const priorityDiff = statusPriority(a.status) - statusPriority(b.status);
        if (priorityDiff !== 0) return priorityDiff;

        return new Date(b.bookedAt).getTime() - new Date(a.bookedAt).getTime();
      });
  }, [bookings, landlordRoomIds, students, rooms, boardingHouses, manageBookingSearch, manageBookingFilter]);

  const selectedBookingData = useMemo(() => {
    if (!selectedBookingId) return null;

    const booking = bookings.find((item) => item.id === selectedBookingId);
    if (!booking) return null;

    const tenant = students.find((item) => item.id === booking.studentId);
    const room = rooms.find((item) => item.id === booking.roomId);
    const property = boardingHouses.find((item) => item.id === booking.boardingHouseId);

    return {
      booking,
      tenant,
      room,
      property,
    };
  }, [selectedBookingId, bookings, students, rooms, boardingHouses]);

  const openBookingDetailModal = (bookingId: string) => {
    setSelectedBookingId(bookingId);
    setShowBookingDetailModal(true);
  };

  const openTenantManagementDetailModal = (bookingId: string) => {
    setSelectedTenantManagementBookingId(bookingId);
    setShowTenantManagementDetailModal(true);
  };

  const landlordRoomsCount = landlordRoomIds.length;

  const monthOptions = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const availableYears = useMemo(() => {
    const years = new Set<number>([new Date().getFullYear()]);
    bookings.forEach((booking) => {
      years.add(new Date(booking.moveInDate).getFullYear());
      years.add(new Date(booking.moveOutDate).getFullYear());
    });
    return Array.from(years).sort((a, b) => b - a);
  }, [bookings]);

  const monthSeriesForYear = useMemo(
    () =>
      Array.from({ length: 12 }, (_, monthIndex) => {
        const start = new Date(selectedAnalyticsYear, monthIndex, 1);
        const end = new Date(selectedAnalyticsYear, monthIndex + 1, 0);
        return {
          label: monthOptions[monthIndex],
          start,
          end,
        };
      }),
    [selectedAnalyticsYear]
  );

  const isRevenueBooking = (status: string) => status === 'active' || status === 'completed';

  const getBookingsInRange = (monthStart: Date, monthEnd: Date) =>
    bookings.filter((booking) => {
      if (!landlordRoomIds.includes(booking.roomId) || !isRevenueBooking(booking.status)) return false;
      const moveIn = new Date(booking.moveInDate);
      const moveOut = new Date(booking.moveOutDate);
      return moveIn <= monthEnd && moveOut >= monthStart;
    });

  const monthlyRevenueSeries = monthSeriesForYear.map((month) => {
    const monthBookings = getBookingsInRange(month.start, month.end);
    return monthBookings.reduce((sum, booking) => sum + booking.monthlyRent, 0);
  });

  const totalRevenue = bookings
    .filter((booking) => landlordRoomIds.includes(booking.roomId) && isRevenueBooking(booking.status))
    .reduce((sum, booking) => {
      const start = new Date(booking.moveInDate);
      const end = new Date(booking.moveOutDate);
      const monthDiff = Math.max(
        1,
        (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1
      );
      return sum + booking.monthlyRent * monthDiff;
    }, 0);

  const currentDate = new Date();
  const currentMonthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const currentMonthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const previousMonthStart = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
  const previousMonthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0);

  const currentMonthBookings = getBookingsInRange(currentMonthStart, currentMonthEnd);
  const previousMonthBookings = getBookingsInRange(previousMonthStart, previousMonthEnd);
  const currentMonthlyRevenue = monthlyRevenueSeries[currentDate.getMonth()] || 0;
  const previousMonthlyRevenue = monthlyRevenueSeries[Math.max(currentDate.getMonth() - 1, 0)] || 0;

  const occupiedRoomIds = new Set(currentMonthBookings.map((booking) => booking.roomId));
  const occupiedRoomsCount = occupiedRoomIds.size;
  const maintenanceRoomsCount = landlordRooms.filter((room) => !room.isAvailable && !occupiedRoomIds.has(room.id)).length;
  const vacantRoomsCount = Math.max(landlordRoomsCount - occupiedRoomsCount - maintenanceRoomsCount, 0);

  const currentOccupancyRate = landlordRoomsCount === 0 ? 0 : Math.round((occupiedRoomsCount / landlordRoomsCount) * 100);
  const previousOccupancyRate = landlordRoomsCount === 0 ? 0 : Math.round((new Set(previousMonthBookings.map((booking) => booking.roomId)).size / landlordRoomsCount) * 100);

  const activeTenantIds = Array.from(new Set(currentMonthBookings.map((booking) => booking.studentId)));
  const activeTenantsCount = activeTenantIds.length;

  const tenantPaymentRows = currentMonthBookings
    .map((booking, index) => {
      const student = students.find((item) => item.id === booking.studentId);
      const room = rooms.find((item) => item.id === booking.roomId);
      let derivedStatus: TenantPaymentStatus;

      if (booking.paymentStatus === 'paid') {
        derivedStatus = 'paid';
      } else if (booking.paymentStatus === 'unpaid') {
        derivedStatus = index % 2 === 0 ? 'overdue' : 'pending';
      } else if (booking.status === 'completed') {
        derivedStatus = 'paid';
      } else if (booking.status === 'active' && index % 3 === 0) {
        derivedStatus = 'overdue';
      } else {
        derivedStatus = 'pending';
      }

      const dueDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 5 + index);
      const paymentStatus = paymentStatusOverrides[booking.id] || derivedStatus;

      return {
        id: booking.id,
        tenantName: student ? `${student.firstName} ${student.lastName}` : 'Unknown tenant',
        roomNumber: room?.roomNumber || 'N/A',
        status: paymentStatus,
        dueDate: dueDate.toISOString(),
        monthlyRent: booking.monthlyRent,
      };
    });

  const paidTenantsCount = tenantPaymentRows.filter((item) => item.status === 'paid').length;
  const pendingTenantsCount = tenantPaymentRows.filter((item) => item.status === 'pending').length;
  const overdueTenantsCount = tenantPaymentRows.filter((item) => item.status === 'overdue').length;
  const unpaidTenantsCount = pendingTenantsCount + overdueTenantsCount;
  const collectionDenominator = Math.max(tenantPaymentRows.length, 1);
  const collectionRate = Math.round((paidTenantsCount / collectionDenominator) * 100);

  const revenueChangePercent = previousMonthlyRevenue === 0
    ? (currentMonthlyRevenue > 0 ? 100 : 0)
    : Math.round(((currentMonthlyRevenue - previousMonthlyRevenue) / previousMonthlyRevenue) * 100);

  const occupancyChangePercent = previousOccupancyRate === 0
    ? (currentOccupancyRate > 0 ? 100 : 0)
    : Math.round(((currentOccupancyRate - previousOccupancyRate) / previousOccupancyRate) * 100);

  const buildTrendData = () => {
    if (trendView === 'daily') {
      const daysInMonth = new Date(selectedAnalyticsYear, currentDate.getMonth() + 1, 0).getDate();
      const labels = Array.from({ length: daysInMonth }, (_, i) => `${i + 1}`);
      const values = labels.map((_, dayIndex) => {
        const dayStart = new Date(selectedAnalyticsYear, currentDate.getMonth(), dayIndex + 1);
        const dayEnd = new Date(selectedAnalyticsYear, currentDate.getMonth(), dayIndex + 1, 23, 59, 59);
        const dayBookings = getBookingsInRange(dayStart, dayEnd);
        const days = Math.max(1, new Date(dayStart.getFullYear(), dayStart.getMonth() + 1, 0).getDate());
        return Math.round(dayBookings.reduce((sum, booking) => sum + booking.monthlyRent / days, 0));
      });

      return {
        labels,
        values,
        periodLabel: `${monthOptions[currentDate.getMonth()]} ${selectedAnalyticsYear}`,
      };
    }

    if (trendView === 'yearly') {
      const years = Array.from({ length: 5 }, (_, idx) => selectedAnalyticsYear - 4 + idx);
      const values = years.map((year) => {
        return bookings
          .filter((booking) => landlordRoomIds.includes(booking.roomId) && isRevenueBooking(booking.status))
          .reduce((sum, booking) => {
            const moveIn = new Date(booking.moveInDate);
            const moveOut = new Date(booking.moveOutDate);
            const overlapStart = new Date(Math.max(moveIn.getTime(), new Date(year, 0, 1).getTime()));
            const overlapEnd = new Date(Math.min(moveOut.getTime(), new Date(year, 11, 31).getTime()));
            if (overlapStart > overlapEnd) return sum;

            const coveredMonths = Math.max(
              1,
              (overlapEnd.getFullYear() - overlapStart.getFullYear()) * 12 + (overlapEnd.getMonth() - overlapStart.getMonth()) + 1
            );

            return sum + booking.monthlyRent * coveredMonths;
          }, 0);
      });

      return {
        labels: years.map((year) => String(year)),
        values,
        periodLabel: `${years[0]}-${years[years.length - 1]}`,
      };
    }

    return {
      labels: monthOptions,
      values: monthlyRevenueSeries,
      periodLabel: String(selectedAnalyticsYear),
    };
  };

  const defaultTrendFallback =
    trendView === 'daily'
      ? [1200, 1450, 1320, 1600, 1700, 1680, 1890, 1940, 2060, 1980, 2120, 2230, 2190, 2310, 2400, 2450, 2510, 2590, 2680, 2750, 2830, 2910, 2990, 3070, 3190, 3240, 3320, 3410, 3500, 3620, 3740]
      : trendView === 'yearly'
        ? [280000, 340000, 390000, 470000, 540000]
        : [32000, 38000, 36000, 43000, 47000, 51000, 49000, 56000, 54000, 59000, 61000, 65000];

  const trendData = useMemo(() => {
    const builtData = buildTrendData();
    const hasRealValues = builtData.values.some((value) => value > 0);

    return {
      labels: builtData.labels,
      values: hasRealValues ? builtData.values : builtData.labels.map((_, idx) => defaultTrendFallback[idx % defaultTrendFallback.length]),
      periodLabel: builtData.periodLabel,
      isSample: !hasRealValues,
    };
  }, [trendView, selectedAnalyticsYear, monthlyRevenueSeries, bookings, landlordRoomIds]);

  const chartMax = Math.max(...trendData.values, 1);
  const hoveredTrendPoint = hoveredTrendIndex === null
    ? null
    : {
        label: trendData.labels[hoveredTrendIndex],
        value: trendData.values[hoveredTrendIndex] || 0,
      };

  const trendComparison = useMemo(() => {
    const values = trendData.values;
    if (values.length < 2) return { value: 0, text: 'No prior period to compare' };
    const latest = values[values.length - 1];
    const previous = values[values.length - 2];
    const change = previous === 0 ? (latest > 0 ? 100 : 0) : Math.round(((latest - previous) / previous) * 100);

    const suffix = trendView === 'yearly' ? 'vs last year' : trendView === 'daily' ? 'vs yesterday' : 'vs last month';
    return {
      value: change,
      text: `${change >= 0 ? '+' : ''}${change}% ${suffix}`,
    };
  }, [trendData.values, trendView]);

  const trendSummary = useMemo(() => {
    const values = trendData.values;
    const labels = trendData.labels;
    const bestIndex = values.indexOf(Math.max(...values));
    const lowestIndex = values.indexOf(Math.min(...values));

    let risingFromIndex = 0;
    for (let i = 0; i < values.length - 2; i += 1) {
      if (values[i + 1] >= values[i] && values[i + 2] >= values[i + 1]) {
        risingFromIndex = i;
        break;
      }
    }

    return {
      best: `${labels[bestIndex]} (${formatCurrency(values[bestIndex])})`,
      lowest: `${labels[lowestIndex]} (${formatCurrency(values[lowestIndex])})`,
      trendDescription: values[values.length - 1] >= values[0]
        ? `Earnings increasing since ${labels[risingFromIndex]}.`
        : 'Earnings are fluctuating; focus on occupancy and collections.',
    };
  }, [trendData.labels, trendData.values]);

  const occupancyOverviewRooms =
    selectedOccupancyPropertyId === 'all'
      ? landlordRooms
      : landlordRooms.filter((room) => room.boardingHouseId === selectedOccupancyPropertyId);

  const occupancyOverviewRoomIds = new Set(occupancyOverviewRooms.map((room) => room.id));
  const occupancyOverviewBookings = currentMonthBookings.filter((booking) => occupancyOverviewRoomIds.has(booking.roomId));
  const occupancyOverviewOccupiedRoomIds = new Set(occupancyOverviewBookings.map((booking) => booking.roomId));
  const occupancyOverviewTotalRooms = occupancyOverviewRooms.length;
  const occupancyOverviewOccupiedRoomsCount = occupancyOverviewOccupiedRoomIds.size;
  const occupancyOverviewMaintenanceRoomsCount = occupancyOverviewRooms.filter(
    (room) => !room.isAvailable && !occupancyOverviewOccupiedRoomIds.has(room.id)
  ).length;
  const occupancyOverviewVacantRoomsCount = Math.max(
    occupancyOverviewTotalRooms - occupancyOverviewOccupiedRoomsCount - occupancyOverviewMaintenanceRoomsCount,
    0
  );
  const occupancyOverviewRate =
    occupancyOverviewTotalRooms === 0
      ? 0
      : Math.round((occupancyOverviewOccupiedRoomsCount / occupancyOverviewTotalRooms) * 100);

  const occupancySegments = [
    { label: 'Occupied Rooms', value: occupancyOverviewOccupiedRoomsCount, color: '#16a34a', icon: Users },
    { label: 'Vacant Rooms', value: occupancyOverviewVacantRoomsCount, color: '#d97706', icon: DoorOpen },
    { label: 'Maintenance Rooms', value: occupancyOverviewMaintenanceRoomsCount, color: '#4b5563', icon: Wrench },
  ];

  const occupancyRing = `conic-gradient(${occupancySegments
    .map((segment, index) => {
      const start = occupancySegments
        .slice(0, index)
        .reduce((sum, item) => sum + (occupancyOverviewTotalRooms === 0 ? 0 : (item.value / occupancyOverviewTotalRooms) * 360), 0);
      const sweep = occupancyOverviewTotalRooms === 0 ? 0 : (segment.value / occupancyOverviewTotalRooms) * 360;
      return `${segment.color} ${start}deg ${start + sweep}deg`;
    })
    .join(', ')})`;

  const potentialVacancyLoss = vacantRoomsCount * 4500;
  const collectibleAmount = tenantPaymentRows
    .filter((item) => item.status !== 'paid')
    .reduce((sum, item) => sum + item.monthlyRent, 0);

  const insightCards = [
    {
      id: 'vacancy',
      title: `${vacantRoomsCount} vacant rooms - potential loss: ${formatCurrency(potentialVacancyLoss)}/month`,
      tone: vacantRoomsCount > 0 ? 'warning' : 'good',
    },
    {
      id: 'collection',
      title: `${unpaidTenantsCount} tenants unpaid - collect ${formatCurrency(collectibleAmount)}`,
      tone: unpaidTenantsCount > 0 ? 'critical' : 'good',
    },
    {
      id: 'occupancy',
      title: `Occupancy ${occupancyChangePercent >= 0 ? 'improved' : 'dropped'} ${Math.abs(occupancyChangePercent)}% compared to last month`,
      tone: occupancyChangePercent < 0 ? 'critical' : 'good',
    },
  ];

  const kpiCards = [
    {
      id: 'total-earnings',
      title: 'Total Earnings (PHP)',
      value: `PHP ${totalRevenue.toLocaleString()}`,
      detail: `This month: PHP ${currentMonthlyRevenue.toLocaleString()} (${revenueChangePercent >= 0 ? '+' : ''}${revenueChangePercent}%)`,
      icon: CircleDollarSign,
      tone: 'good',
    },
    {
      id: 'occupancy-rate',
      title: 'Occupancy Rate (%)',
      value: `${currentOccupancyRate}%`,
      detail: `${occupiedRoomsCount} / ${Math.max(landlordRoomsCount, 1)} rooms occupied`,
      icon: Percent,
      tone: currentOccupancyRate >= 70 ? 'good' : 'warning',
    },
    {
      id: 'collection-rate',
      title: 'Collection Rate (%)',
      value: `${collectionRate}%`,
      detail: `${paidTenantsCount}/${Math.max(tenantPaymentRows.length, 1)} tenants paid`,
      icon: Wallet,
      tone: collectionRate >= 80 ? 'good' : 'warning',
    },
    {
      id: 'active-tenants',
      title: 'Active Tenants',
      value: String(activeTenantsCount),
      detail: 'Current active occupants',
      icon: Users,
      tone: 'neutral',
    },
    {
      id: 'vacant-rooms',
      title: 'Vacant Rooms',
      value: String(vacantRoomsCount),
      detail: vacantRoomsCount > 0 ? 'Needs attention' : 'Fully occupied',
      icon: DoorOpen,
      tone: vacantRoomsCount > 0 ? 'warning' : 'good',
    },
    {
      id: 'unpaid-tenants',
      title: 'Unpaid Tenants',
      value: String(unpaidTenantsCount),
      detail: overdueTenantsCount > 0 ? `${overdueTenantsCount} overdue` : 'No overdue accounts',
      icon: TriangleAlert,
      tone: unpaidTenantsCount > 0 ? 'critical' : 'good',
    },
  ];

  const dashboardKpiCards = kpiCards.filter(
    (card) => !['active-tenants', 'vacant-rooms', 'unpaid-tenants'].includes(card.id)
  );

  const managePropertyKpiCards = kpiCards.filter((card) =>
    ['active-tenants', 'vacant-rooms', 'unpaid-tenants'].includes(card.id)
  );

  const handleManagePropertyCardClick = (cardId: string) => {
    if (cardId === 'active-tenants') {
      setDashboardDetailView('tenants');
    } else if (cardId === 'vacant-rooms') {
      setDashboardDetailView('vacant');
    } else if (cardId === 'unpaid-tenants') {
      setDashboardDetailView('unpaid');
    }

    document.getElementById('manage-property-detail-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const tenantPaymentMap = new Map(tenantPaymentRows.map((row) => [row.id, row]));

  const tenantManagementBookings = bookings
    .filter((booking) => landlordRoomIds.includes(booking.roomId) && (booking.status === 'active' || booking.status === 'completed'))
    .sort((a, b) => new Date(b.moveInDate).getTime() - new Date(a.moveInDate).getTime());

  const getNextDueDate = (moveInDate: string, existingDueDate?: string) => {
    if (existingDueDate) return existingDueDate;

    const dueCutoffDay = 5;
    const baseDate = new Date(Math.max(currentDate.getTime(), new Date(moveInDate).getTime()));
    const nextDue = new Date(
      baseDate.getFullYear(),
      baseDate.getDate() > dueCutoffDay ? baseDate.getMonth() + 1 : baseDate.getMonth(),
      dueCutoffDay
    );

    return nextDue.toISOString();
  };

  const activeTenantRows = tenantManagementBookings
    .map((booking) => {
      const student = students.find((item) => item.id === booking.studentId);
      const room = rooms.find((item) => item.id === booking.roomId);
      const payment = tenantPaymentMap.get(booking.id);

      return {
        id: booking.id,
        tenantName: student ? `${student.firstName} ${student.lastName}` : 'Unknown tenant',
        roomNumber: room?.roomNumber || 'N/A',
        moveInDate: booking.moveInDate,
        monthlyRent: booking.monthlyRent,
        nextDueDate: getNextDueDate(booking.moveInDate, payment?.dueDate),
        paymentStatus: payment?.status || (booking.status === 'completed' ? 'paid' : 'pending'),
      };
    })
    .filter((row) => {
      const normalizedSearch = tenantSearch.trim().toLowerCase();
      const matchesSearch =
        normalizedSearch.length === 0 ||
        row.tenantName.toLowerCase().includes(normalizedSearch) ||
        row.roomNumber.toLowerCase().includes(normalizedSearch);
      const matchesStatus = tenantStatusFilter === 'all' || row.paymentStatus === tenantStatusFilter;
      return matchesSearch && matchesStatus;
    });

  const selectedTenantManagementData = useMemo(() => {
    if (!selectedTenantManagementBookingId) return null;

    const booking = bookings.find((item) => item.id === selectedTenantManagementBookingId);
    if (!booking) return null;

    const tenant = students.find((item) => item.id === booking.studentId);
    const room = rooms.find((item) => item.id === booking.roomId);
    const property = boardingHouses.find((item) => item.id === booking.boardingHouseId);
    const payment = tenantPaymentMap.get(booking.id);
    const nextDueDate = getNextDueDate(booking.moveInDate, payment?.dueDate);
    const daysUntilDue = Math.ceil((new Date(nextDueDate).getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
    const paymentStatus: TenantPaymentStatus =
      payment?.status || (booking.status === 'completed' ? 'paid' : booking.paymentStatus === 'unpaid' ? 'overdue' : 'pending');

    return {
      booking,
      tenant,
      room,
      property,
      nextDueDate,
      daysUntilDue,
      paymentStatus,
      estimatedAmountDue: booking.monthlyRent,
      monthlyRevenue: booking.monthlyRent,
    };
  }, [selectedTenantManagementBookingId, bookings, students, rooms, boardingHouses, tenantPaymentMap, currentDate]);

  const vacantRoomRows = landlordRooms
    .filter((room) => room.isAvailable && !occupiedRoomIds.has(room.id))
    .map((room, index) => {
      const lastBooking = bookings
        .filter((booking) => booking.roomId === room.id)
        .sort((a, b) => new Date(b.moveOutDate).getTime() - new Date(a.moveOutDate).getTime())[0];

      const vacantSince = lastBooking
        ? new Date(lastBooking.moveOutDate)
        : new Date(currentDate.getFullYear(), Math.max(currentDate.getMonth() - 1 - index, 0), 1);

      const daysVacant = Math.max(1, Math.floor((currentDate.getTime() - vacantSince.getTime()) / (1000 * 60 * 60 * 24)));

      return {
        id: room.id,
        roomNumber: room.roomNumber,
        price: room.pricePerMonth,
        capacity: room.capacity,
        status: daysVacant > 45 ? 'Long vacant' : 'Recently vacant',
        daysVacant,
      };
    })
    .filter((room) => {
      const normalizedSearch = vacantSearch.trim().toLowerCase();
      const matchesSearch = normalizedSearch.length === 0 || room.roomNumber.toLowerCase().includes(normalizedSearch);
      const matchesVacancyFilter =
        vacancyFilter === 'all' || (vacancyFilter === 'long' ? room.daysVacant > 45 : room.daysVacant <= 45);
      return matchesSearch && matchesVacancyFilter;
    });

  const unpaidTenantRows = tenantPaymentRows
    .filter((row) => row.status === 'pending' || row.status === 'overdue')
    .map((row) => {
      const dueDate = new Date(row.dueDate);
      const daysOverdue = Math.max(0, Math.floor((currentDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)));

      return {
        ...row,
        amountDue: row.monthlyRent,
        daysOverdue,
      };
    })
    .filter((row) => {
      const normalizedSearch = paymentIssueSearch.trim().toLowerCase();
      const matchesSearch =
        normalizedSearch.length === 0 ||
        row.tenantName.toLowerCase().includes(normalizedSearch) ||
        row.roomNumber.toLowerCase().includes(normalizedSearch);
      const matchesFilter = paymentIssueFilter === 'all' || row.status === paymentIssueFilter;
      return matchesSearch && matchesFilter;
    });

  const markTenantAsPaid = (bookingId: string) => {
    setPaymentStatusOverrides((prev) => ({ ...prev, [bookingId]: 'paid' }));
  };

  const sendPaymentReminder = (bookingId: string) => {
    setPaymentStatusOverrides((prev) => {
      if (prev[bookingId] === 'paid') return prev;
      return { ...prev, [bookingId]: 'overdue' };
    });
  };

  const handleKpiCardClick = (cardId: string) => {
    if (cardId === 'total-earnings') {
      setTrendView('monthly');
      document.getElementById('earnings-trend-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (cardId === 'active-tenants') {
      setActiveTab('manageProperty');
      setDashboardDetailView('tenants');
      setTimeout(() => {
        document.getElementById('manage-property-detail-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 0);
      return;
    }

    if (cardId === 'vacant-rooms') {
      setActiveTab('manageProperty');
      setDashboardDetailView('vacant');
      setTimeout(() => {
        document.getElementById('manage-property-detail-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 0);
      return;
    }

    if (cardId === 'unpaid-tenants') {
      setActiveTab('manageProperty');
      setDashboardDetailView('unpaid');
      setTimeout(() => {
        document.getElementById('manage-property-detail-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 0);
      return;
    }

    if (cardId === 'occupancy-rate') {
      document.getElementById('occupancy-overview-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (cardId === 'collection-rate') {
      setDashboardDetailView('unpaid');
      document.getElementById('payment-status-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleConfirmBooking = (bookingId: string) => {
    confirmBooking(bookingId);
  };

  const handleAddProperty = (e: React.FormEvent) => {
    e.preventDefault();
    setPropertyFormError('');

    if (!newProperty.name || !newProperty.address || !newProperty.city || !newProperty.description) {
      setPropertyFormError('Please complete all required property fields.');
      return;
    }

    createBoardingHouse({
      name: newProperty.name,
      address: newProperty.address,
      city: newProperty.city,
      description: newProperty.description,
      landlordId: user.id,
      photos: [newProperty.coverPhoto || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'],
      amenities: newProperty.amenities
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    });

    setNewProperty(DEFAULT_PROPERTY_FORM);
    setPropertyAccreditationFile(null);
    setShowAddPropertyForm(false);
  };

  const handlePropertyAccreditationFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPropertyAccreditationFile(file);
  };

  const handlePropertyAccreditationDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    const acceptedMimeTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!acceptedMimeTypes.includes(file.type)) {
      setPropertyFormError('Accreditation proof must be PDF, JPG, or PNG.');
      return;
    }

    setPropertyFormError('');
    setPropertyAccreditationFile(file);
  };

  const selectedPropertyForAccreditation =
    selectedPropertyForAccreditationId
      ? boardingHouses.find((item) => item.id === selectedPropertyForAccreditationId) || null
      : null;

  const openPropertyAccreditationModal = (propertyId: string) => {
    setSelectedPropertyForAccreditationId(propertyId);
    setSelectedPropertyAccreditationFile(null);
    setPropertyAccreditationError('');
    setShowPropertyAccreditationModal(true);
  };

  const handleSelectedPropertyAccreditationFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPropertyAccreditationError('');
    setSelectedPropertyAccreditationFile(file);
  };

  const handleSelectedPropertyAccreditationDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    const acceptedMimeTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!acceptedMimeTypes.includes(file.type)) {
      setPropertyAccreditationError('Accreditation proof must be PDF, JPG, or PNG.');
      return;
    }

    setPropertyAccreditationError('');
    setSelectedPropertyAccreditationFile(file);
  };

  const handleSubmitSelectedPropertyAccreditation = () => {
    if (!selectedPropertyForAccreditationId) return;
    if (!selectedPropertyAccreditationFile) {
      setPropertyAccreditationError('Please upload an accreditation proof file before submitting.');
      return;
    }

    setPropertyAccreditationSubmissions((prev) => ({
      ...prev,
      [selectedPropertyForAccreditationId]: {
        fileName: selectedPropertyAccreditationFile.name,
        submittedAt: new Date().toISOString(),
      },
    }));

    setShowPropertyAccreditationModal(false);
    setSelectedPropertyAccreditationFile(null);
    setPropertyAccreditationError('');
  };

  const renderRadioGroup = (
    name: string,
    label: string,
    value: string,
    options: Array<{ value: string; label: string }>,
    onChange: (value: string) => void,
    className = ''
  ) => (
    <div className={`rounded-lg border border-gray-300 p-3 text-sm ${className}`.trim()}>
      <p className="font-medium text-gray-900 mb-2">{label}</p>
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {options.map((option) => (
          <label key={option.value} className="inline-flex items-center gap-2">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={name.startsWith('edit') ? value === option.value : Boolean(touchedRadioGroups[name]) && value === option.value}
              onChange={(e) => {
                if (!name.startsWith('edit')) {
                  setTouchedRadioGroups((prev) => ({ ...prev, [name]: true }));
                }
                onChange(e.target.value);
              }}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </div>
  );

  const getMissingFields = (form: RoomListingForm) => {
    return REQUIRED_FIELDS.filter((field) => !String(form[field]).trim());
  };

  const calculateCompleteness = (form: RoomListingForm) => {
    const filled = REQUIRED_FIELDS.filter((field) => {
      const value = String(form[field]).trim();
      const defaultValue = String(DEFAULT_ROOM_FORM[field]).trim();
      if (!value) return false;
      if (defaultValue && value === defaultValue) return false;
      return true;
    }).length;
    return Math.round((filled / REQUIRED_FIELDS.length) * 100);
  };

  const wifiMismatch =
    newRoom.wifiIncluded === 'yes' &&
    newRoom.wifiSpeedMbps &&
    newRoom.wifiVerifiedMbps &&
    Number(newRoom.wifiVerifiedMbps) < Number(newRoom.wifiSpeedMbps);

  const completeness = calculateCompleteness(newRoom);
  const missingFields = getMissingFields(newRoom);

  const addRoomSteps = [
    'Basic Listing Data',
    'Physical Room Data',
    'Utilities Data',
    'Environmental and Surroundings Data',
    'Safety and Security Data',
    'House Rules and Shared Spaces Data',
    'Mandatory Evidence and Verification',
    'Accredited Rooms for Universities (Optional)',
  ] as const;

  const closeAddRoomModal = () => {
    setShowAddRoomModal(false);
    setAddRoomStep(0);
    setTouchedRadioGroups({});
    setRoomFormError('');
  };

  const validateCurrentAddRoomStep = () => {
    if (addRoomStep === 0) {
      if (!newRoom.boardingHouseId || !newRoom.address.trim() || !newRoom.roomNumber.trim() || !newRoom.pricePerMonth.trim() || !newRoom.description.trim()) {
        setRoomFormError('Please complete all required fields in Basic Listing Data before continuing.');
        return false;
      }
    }

    if (addRoomStep === 2) {
      if (newRoom.waterAvailability === 'scheduled' && !newRoom.waterSchedule.trim()) {
        setRoomFormError('Water schedule is required when water availability is scheduled.');
        return false;
      }

      if (newRoom.electricityIncluded === 'yes' && !newRoom.electricityMonthlyCap.trim()) {
        setRoomFormError('Monthly electricity cap is required when electricity is included.');
        return false;
      }

      if (newRoom.wifiIncluded === 'yes' && (!newRoom.wifiSpeedMbps.trim() || !newRoom.wifiVerifiedMbps.trim())) {
        setRoomFormError('WiFi speed and verified WiFi speed are required when WiFi is included.');
        return false;
      }

      if (wifiMismatch) {
        setRoomFormError('WiFi verification failed. Verified speed must match or exceed declared speed.');
        return false;
      }
    }

    if (addRoomStep === 4) {
      if (newRoom.cctvPresent === 'yes' && !newRoom.cctvLocation.trim()) {
        setRoomFormError('CCTV location is required when CCTV is present.');
        return false;
      }

      if (newRoom.curfewPolicy === 'yes' && !newRoom.curfewTime.trim()) {
        setRoomFormError('Curfew time is required when curfew policy is enabled.');
        return false;
      }

      if (newRoom.securityGuard === 'yes' && !newRoom.securityGuardHours.trim()) {
        setRoomFormError('Security guard hours are required when security guard is present.');
        return false;
      }
    }

    if (addRoomStep === 5) {
      if (newRoom.laundryAreaAvailable === 'yes' && !newRoom.laundryCost.trim()) {
        setRoomFormError('Laundry cost is required when laundry area is available.');
        return false;
      }

      if (newRoom.bathroomType === 'shared' && !newRoom.tenantsSharingBathroom.trim()) {
        setRoomFormError('Number of tenants sharing bathroom is required for shared bathrooms.');
        return false;
      }

      if (newRoom.parkingAvailable === 'yes' && !newRoom.parkingCost.trim()) {
        setRoomFormError('Parking cost is required when parking is available.');
        return false;
      }
    }

    if (addRoomStep === 6 && evidenceFiles.length === 0) {
      setRoomFormError('Please upload at least one evidence file (image or video).');
      return false;
    }

    return true;
  };

  const handleNextAddRoomStep = () => {
    setRoomFormError('');
    if (!validateCurrentAddRoomStep()) return;
    setAddRoomStep((prev) => Math.min(prev + 1, addRoomSteps.length - 1));
  };

  const handlePrevAddRoomStep = () => {
    setRoomFormError('');
    setAddRoomStep((prev) => Math.max(prev - 1, 0));
  };

  const handleEvidenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const nextItems = Array.from(files).map((file) => ({
      id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
      name: file.name,
      url: URL.createObjectURL(file),
      kind: file.type.startsWith('video/') ? 'video' as const : 'image' as const,
    }));

    setEvidenceFiles((prev) => [...prev, ...nextItems]);
    e.currentTarget.value = '';
  };

  const removeEvidenceFile = (fileId: string) => {
    setEvidenceFiles((prev) => {
      const target = prev.find((item) => item.id === fileId);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((item) => item.id !== fileId);
    });
  };

  const handleAccreditationUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const nextItems = Array.from(files).map((file) => ({
      id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
      name: file.name,
      url: URL.createObjectURL(file),
      kind: file.type.startsWith('video/') ? 'video' as const : 'image' as const,
    }));

    setAccreditationFiles((prev) => [...prev, ...nextItems]);
    e.currentTarget.value = '';
  };

  const removeAccreditationFile = (fileId: string) => {
    setAccreditationFiles((prev) => {
      const target = prev.find((item) => item.id === fileId);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((item) => item.id !== fileId);
    });
  };

  const handleUploadRoom = (e: React.FormEvent) => {
    e.preventDefault();

    if (addRoomStep < addRoomSteps.length - 1) {
      handleNextAddRoomStep();
      return;
    }

    setRoomFormError('');
    const missing = getMissingFields(newRoom);
    if (missing.length > 0) {
      setRoomFormError(`Complete all required fields before publishing. Missing: ${missing.join(', ')}`);
      return;
    }

    if (newRoom.waterAvailability === 'scheduled' && !newRoom.waterSchedule.trim()) {
      setRoomFormError('Water schedule is required when water availability is scheduled.');
      return;
    }

    if (newRoom.electricityIncluded === 'yes' && !newRoom.electricityMonthlyCap.trim()) {
      setRoomFormError('Monthly electricity cap is required when electricity is included.');
      return;
    }

    if (newRoom.wifiIncluded === 'yes' && (!newRoom.wifiSpeedMbps.trim() || !newRoom.wifiVerifiedMbps.trim())) {
      setRoomFormError('WiFi speed and verified WiFi speed are required when WiFi is included.');
      return;
    }

    if (wifiMismatch) {
      setRoomFormError('WiFi verification failed. Verified speed must match or exceed declared speed.');
      return;
    }

    if (newRoom.cctvPresent === 'yes' && !newRoom.cctvLocation.trim()) {
      setRoomFormError('CCTV location is required when CCTV is present.');
      return;
    }

    if (newRoom.curfewPolicy === 'yes' && !newRoom.curfewTime.trim()) {
      setRoomFormError('Curfew time is required when curfew policy is enabled.');
      return;
    }

    if (newRoom.securityGuard === 'yes' && !newRoom.securityGuardHours.trim()) {
      setRoomFormError('Security guard hours are required when security guard is present.');
      return;
    }

    if (newRoom.laundryAreaAvailable === 'yes' && !newRoom.laundryCost.trim()) {
      setRoomFormError('Laundry cost is required when laundry area is available.');
      return;
    }

    if (newRoom.bathroomType === 'shared' && !newRoom.tenantsSharingBathroom.trim()) {
      setRoomFormError('Number of tenants sharing bathroom is required for shared bathrooms.');
      return;
    }

    if (newRoom.parkingAvailable === 'yes' && !newRoom.parkingCost.trim()) {
      setRoomFormError('Parking cost is required when parking is available.');
      return;
    }

    if (evidenceFiles.length === 0) {
      setRoomFormError('Please upload at least one evidence file (image or video).');
      return;
    }

    createRoom({
      boardingHouseId: newRoom.boardingHouseId,
      roomNumber: newRoom.roomNumber,
      type: newRoom.type,
      capacity: Number(newRoom.capacity),
      pricePerMonth: Number(newRoom.pricePerMonth),
      description: `${newRoom.description}\n\nEnvironmental Data:\n` +
        `Room: ${newRoom.roomLength}m x ${newRoom.roomWidth}m, ${newRoom.floorLevel} floor, ${newRoom.windowDirection} window\n` +
        `Natural light: ${newRoom.naturalLight}, Ventilation: ${newRoom.ventilationType}, Ceiling: ${newRoom.ceilingHeight}m\n` +
        `Utilities: Water ${newRoom.waterAvailability}${newRoom.waterSchedule ? ` (${newRoom.waterSchedule})` : ''}, Pressure ${newRoom.waterPressure}, WiFi ${newRoom.wifiIncluded === 'yes' ? `${newRoom.wifiSpeedMbps} Mbps` : 'No'}\n` +
        `Flood history: ${newRoom.floodHistory}, Noise level: ${newRoom.noiseLevel}/5\n` +
        `Safety: CCTV ${newRoom.cctvPresent}, Gated ${newRoom.gatedEntrance}, Fire exits ${newRoom.fireExitsPresent}`,
      photos: [newRoom.coverPhoto || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'],
      amenities: newRoom.amenities
        .split(',')
        .map(a => a.trim())
        .filter(Boolean),
    });

    setNewRoom(DEFAULT_ROOM_FORM);
    evidenceFiles.forEach((file) => URL.revokeObjectURL(file.url));
    accreditationFiles.forEach((file) => URL.revokeObjectURL(file.url));
    setEvidenceFiles([]);
    setAccreditationFiles([]);
    setTouchedRadioGroups({});
    setAddRoomStep(0);
    setShowAddRoomModal(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Welcome, {user.firstName}!</h1>
            <p className="text-gray-600">Manage your properties and bookings</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[230px_minmax(0,1fr)] gap-8">
          <aside className="bg-white rounded-xl shadow-sm p-4 h-fit">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">Navigation</h2>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className={`w-full px-3 py-2 rounded-lg text-left text-sm flex items-center gap-2 ${
                  activeTab === 'dashboard'
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Calendar className="w-4 h-4" /> Dashboard
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('manageProperty')}
                className={`w-full px-3 py-2 rounded-lg text-left text-sm flex items-center gap-2 ${
                  activeTab === 'manageProperty'
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Building2 className="w-4 h-4" /> Manage Property
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('tenantBookingMonitor')}
                className={`w-full px-3 py-2 rounded-lg text-left text-sm flex items-center gap-2 ${
                  activeTab === 'tenantBookingMonitor'
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Clock className="w-4 h-4" /> Tenant Booking Monitor
              </button>
            </div>

            {activeTab === 'manageProperty' && (
              <div className="mt-5 pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-gray-900">Your Properties</h3>
                  <button
                    type="button"
                    onClick={() => setShowAddPropertyForm(true)}
                    className="px-2 py-1 rounded-md bg-gray-900 text-white text-[11px] hover:bg-gray-800"
                  >
                    Add
                  </button>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {boardingHouses.map((bh) => (
                    <button
                      key={bh.id}
                      type="button"
                      onClick={() => openPropertyAccreditationModal(bh.id)}
                      className="w-full text-left p-2.5 bg-gray-50 rounded-lg border border-gray-100 hover:shadow-sm hover:border-gray-300 transition-colors"
                    >
                      <p className="text-sm font-medium text-gray-900 leading-tight">{bh.name}</p>
                      <p className="text-xs text-gray-500">{bh.city}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                        <span className="text-xs font-medium text-gray-800">{bh.rating}</span>
                        <span className="text-xs text-gray-500">({bh.totalReviews})</span>
                      </div>

                      {propertyAccreditationSubmissions[bh.id] ? (
                        <p className="text-[11px] text-green-700 mt-1">
                          Accreditation submitted: {formatDate(propertyAccreditationSubmissions[bh.id].submittedAt)}
                        </p>
                      ) : (
                        <p className="text-[11px] text-blue-700 mt-1">Click to apply for accreditation</p>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>

          <div className="space-y-6">
            {activeTab === 'dashboard' ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {dashboardKpiCards.map((card) => {
                    const Icon = card.icon;
                    const toneClass =
                      card.tone === 'good'
                        ? 'border-green-200 bg-green-50/70'
                        : card.tone === 'warning'
                          ? 'border-yellow-200 bg-yellow-50/70'
                          : card.tone === 'critical'
                            ? 'border-red-200 bg-red-50/70'
                            : 'border-gray-200 bg-white';

                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => handleKpiCardClick(card.id)}
                        className={`rounded-2xl border p-5 shadow-sm text-left cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 ${toneClass}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{card.title}</p>
                            <p className="mt-2 text-3xl font-bold text-gray-900">{card.value}</p>
                            <p className="text-xs text-gray-600 mt-1">{card.detail}</p>
                          </div>
                          <div className="w-10 h-10 rounded-xl bg-white/90 border border-gray-200 flex items-center justify-center">
                            <Icon className="w-5 h-5 text-gray-700" />
                          </div>
                        </div>
                        {card.id === 'occupancy-rate' && (
                          <div className="mt-4">
                            <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
                              <div
                                className="h-full bg-green-600"
                                style={{ width: `${Math.min(currentOccupancyRate, 100)}%` }}
                              ></div>
                            </div>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div id="earnings-trend-section" className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  <div className="xl:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2"><BarChart3 className="w-5 h-5" /> Earnings Trend</h2>
                        <p className="text-sm text-gray-600">Filter by daily, monthly, or yearly performance</p>
                        {trendData.isSample && (
                          <p className="text-xs text-blue-700 mt-1">Showing sample data preview for this chart.</p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {(['daily', 'monthly', 'yearly'] as TrendView[]).map((view) => (
                          <button
                            key={view}
                            type="button"
                            onClick={() => {
                              setTrendView(view);
                              setHoveredTrendIndex(null);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                              trendView === view
                                ? 'bg-gray-900 text-white border-gray-900'
                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                            }`}
                          >
                            {view[0].toUpperCase() + view.slice(1)}
                          </button>
                        ))}
                        <select
                          value={selectedAnalyticsYear}
                          onChange={(e) => setSelectedAnalyticsYear(Number(e.target.value))}
                          className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm"
                        >
                          {availableYears.map((year) => (
                            <option key={year} value={year}>{year}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="mb-4 flex items-center justify-between">
                      <p className="text-sm text-gray-500">Period: {trendData.periodLabel}</p>
                      <p className={`text-sm font-semibold flex items-center gap-1 ${trendComparison.value >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                        <TrendingUp className="w-4 h-4" /> {trendComparison.text}
                      </p>
                    </div>

                    <div className="relative overflow-x-auto pb-1">
                      {hoveredTrendPoint && (
                        <div className="absolute right-0 -top-2 z-10 rounded-lg bg-gray-900 text-white text-xs px-3 py-2 shadow-lg">
                          {hoveredTrendPoint.label}: {formatCurrency(hoveredTrendPoint.value)}
                        </div>
                      )}
                      <div className="min-w-160 grid grid-cols-12 gap-2 items-end h-64">
                        {trendData.values.map((value, index) => (
                          <button
                            key={`${trendData.labels[index]}-${index}`}
                            type="button"
                            onMouseEnter={() => setHoveredTrendIndex(index)}
                            onMouseLeave={() => setHoveredTrendIndex(null)}
                            className="flex flex-col items-center gap-2 group"
                            title={`${trendData.labels[index]}: ${formatCurrency(Math.round(value))}`}
                          >
                            <span className="sr-only">{trendData.labels[index]} {value}</span>
                            <div
                              className="w-full rounded-t-md bg-slate-700 group-hover:bg-slate-900 transition-colors"
                              style={{ height: `${Math.max((value / chartMax) * 210, 10)}px` }}
                            ></div>
                            <span className="text-[11px] text-gray-600">{trendData.labels[index]}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="rounded-xl border border-green-200 bg-green-50 p-3">
                        <p className="text-xs uppercase tracking-wide text-green-700 font-semibold">Best Month</p>
                        <p className="text-sm font-semibold text-green-900 mt-1">{trendSummary.best}</p>
                      </div>
                      <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-3">
                        <p className="text-xs uppercase tracking-wide text-yellow-700 font-semibold">Lowest Month</p>
                        <p className="text-sm font-semibold text-yellow-900 mt-1">{trendSummary.lowest}</p>
                      </div>
                      <div className="rounded-xl border border-blue-200 bg-blue-50 p-3">
                        <p className="text-xs uppercase tracking-wide text-blue-700 font-semibold">Trend</p>
                        <p className="text-sm font-semibold text-blue-900 mt-1">{trendSummary.trendDescription}</p>
                      </div>
                    </div>
                  </div>

                  <div id="occupancy-overview-section" className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-1"><PieChart className="w-5 h-5" /> Occupancy Overview</h2>
                        <p className="text-sm text-gray-600">Live room status distribution</p>
                      </div>
                      <select
                        value={selectedOccupancyPropertyId}
                        onChange={(e) => setSelectedOccupancyPropertyId(e.target.value as 'all' | string)}
                        className="px-3 py-2 rounded-lg border border-gray-300 text-xs sm:text-sm max-w-45"
                      >
                        <option value="all">All Properties</option>
                        {boardingHouses.map((bh) => (
                          <option key={bh.id} value={bh.id}>{bh.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center justify-center mb-5">
                      <div
                        className="w-44 h-44 rounded-full relative"
                        style={{ background: occupancyRing }}
                      >
                        <div className="absolute inset-6 rounded-full bg-white flex flex-col items-center justify-center border border-gray-100">
                          <span className="text-xs text-gray-500">Occupancy</span>
                          <span className="text-3xl font-bold text-gray-900">{occupancyOverviewRate}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {occupancySegments.map((segment) => {
                        const SegmentIcon = segment.icon;
                        return (
                          <div key={segment.label} className="flex items-center justify-between p-2 rounded-lg border border-gray-100">
                            <div className="flex items-center gap-2">
                              <SegmentIcon className="w-4 h-4" style={{ color: segment.color }} />
                              <span className="text-sm text-gray-700">{segment.label}</span>
                            </div>
                            <span className="text-sm font-semibold text-gray-900">{segment.value}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Smart Insights & Alerts</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {insightCards.map((insight) => (
                      <div
                        key={insight.id}
                        className={`rounded-xl border p-4 ${
                          insight.tone === 'critical'
                            ? 'bg-red-50 border-red-200 text-red-900'
                            : insight.tone === 'warning'
                              ? 'bg-yellow-50 border-yellow-200 text-yellow-900'
                              : 'bg-green-50 border-green-200 text-green-900'
                        }`}
                      >
                        <p className="text-sm font-semibold">{insight.title}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div id="payment-status-section" className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 xl:col-span-1">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Payment Status</h2>
                    <div className="space-y-3">
                      <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                        <p className="text-xs uppercase tracking-wide text-green-700 font-semibold">Paid</p>
                        <p className="text-2xl font-bold text-green-900">{paidTenantsCount}</p>
                      </div>
                      <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4">
                        <p className="text-xs uppercase tracking-wide text-yellow-700 font-semibold">Pending</p>
                        <p className="text-2xl font-bold text-yellow-900">{pendingTenantsCount}</p>
                      </div>
                      <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                        <p className="text-xs uppercase tracking-wide text-red-700 font-semibold">Overdue</p>
                        <p className="text-2xl font-bold text-red-900">{overdueTenantsCount}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 xl:col-span-2">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Tenant Payment Table</h2>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-140 text-sm">
                        <thead>
                          <tr className="text-left text-gray-500 border-b border-gray-100">
                            <th className="pb-3 font-medium">Tenant Name</th>
                            <th className="pb-3 font-medium">Room</th>
                            <th className="pb-3 font-medium">Status</th>
                            <th className="pb-3 font-medium">Due Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {tenantPaymentRows.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="py-6 text-center text-gray-500">No active tenant payment records for this month.</td>
                            </tr>
                          ) : (
                            tenantPaymentRows.map((row) => (
                              <tr key={row.id} className="border-b border-gray-100 last:border-0">
                                <td className="py-3 text-gray-800 font-medium">{row.tenantName}</td>
                                <td className="py-3 text-gray-700">{row.roomNumber}</td>
                                <td className="py-3">
                                  <span
                                    className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${
                                      row.status === 'paid'
                                        ? 'bg-green-100 text-green-700'
                                        : row.status === 'pending'
                                          ? 'bg-yellow-100 text-yellow-700'
                                          : 'bg-red-100 text-red-700'
                                    }`}
                                  >
                                    {row.status}
                                  </span>
                                </td>
                                <td className="py-3 text-gray-700">{formatDate(row.dueDate)}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {pendingBookings.length > 0 && (
                  <div className="bg-white rounded-xl shadow-sm">
                    <div className="p-6 border-b border-gray-100 flex items-center gap-2">
                      <Clock className="w-5 h-5 text-yellow-600" />
                      <h2 className="text-xl font-bold text-gray-900">Pending Bookings ({pendingBookings.length})</h2>
                    </div>
                    <div className="divide-y divide-gray-100">
                      {pendingBookings.map((booking) => {
                        const room = rooms.find(r => r.id === booking.roomId);
                        const bh = boardingHouses.find(b => b.id === booking.boardingHouseId);
                        const student = students.find(s => s.id === booking.studentId);
                        return (
                          <div key={booking.id} className="p-6">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="text-sm text-gray-500">{booking.id}</p>
                                <h3 className="font-semibold text-gray-900">{bh?.name} - Room {room?.roomNumber}</h3>
                                <p className="text-sm text-gray-600">
                                  Student: {student?.firstName} {student?.lastName}
                                </p>
                                <p className="text-sm text-gray-500">
                                  {formatDate(booking.moveInDate)} - {formatDate(booking.moveOutDate)}
                                </p>
                              </div>
                              <button onClick={() => handleConfirmBooking(booking.id)}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2">
                                <CheckCircle className="w-4 h-4" /> Confirm
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

              </>
            ) : activeTab === 'manageProperty' ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {managePropertyKpiCards.map((card) => {
                    const Icon = card.icon;
                    const toneClass =
                      card.tone === 'good'
                        ? 'border-green-200 bg-green-50/70'
                        : card.tone === 'warning'
                          ? 'border-yellow-200 bg-yellow-50/70'
                          : card.tone === 'critical'
                            ? 'border-red-200 bg-red-50/70'
                            : 'border-gray-200 bg-white';

                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => handleManagePropertyCardClick(card.id)}
                        className={`rounded-2xl border p-5 shadow-sm text-left cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 ${toneClass}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{card.title}</p>
                            <p className="mt-2 text-4xl font-bold text-gray-900">{card.value}</p>
                            <p className="text-sm text-gray-600 mt-1">{card.detail}</p>
                          </div>
                          <div className="w-10 h-10 rounded-xl bg-white/90 border border-gray-200 flex items-center justify-center">
                            <Icon className="w-5 h-5 text-gray-700" />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div id="manage-property-detail-section" className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">
                        {dashboardDetailView === 'tenants'
                          ? 'Tenant Management'
                          : dashboardDetailView === 'vacant'
                            ? 'Room Availability'
                            : 'Payment Issues'}
                      </h2>
                      <p className="text-sm text-gray-600">
                        {dashboardDetailView === 'tenants'
                          ? 'Manage active tenants with quick search and payment filters.'
                          : dashboardDetailView === 'vacant'
                            ? 'Focus on vacant inventory and assign new tenants faster.'
                            : 'Resolve unpaid accounts by urgency and follow-up actions.'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDashboardDetailView('tenants')}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${
                          dashboardDetailView === 'tenants'
                            ? 'bg-gray-900 text-white border-gray-900'
                            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        Active Tenants
                      </button>
                      <button
                        type="button"
                        onClick={() => setDashboardDetailView('vacant')}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${
                          dashboardDetailView === 'vacant'
                            ? 'bg-gray-900 text-white border-gray-900'
                            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        Vacant Rooms
                      </button>
                    </div>
                  </div>

                  {dashboardDetailView === 'tenants' && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            value={tenantSearch}
                            onChange={(e) => setTenantSearch(e.target.value)}
                            placeholder="Search tenant or room"
                            className="px-3 py-2 rounded-lg border border-gray-300 text-sm w-56"
                          />
                          <select
                            value={tenantStatusFilter}
                            onChange={(e) => setTenantStatusFilter(e.target.value as 'all' | TenantPaymentStatus)}
                            className="px-3 py-2 rounded-lg border border-gray-300 text-sm"
                          >
                            <option value="all">All Status</option>
                            <option value="paid">Paid</option>
                            <option value="pending">Pending</option>
                            <option value="overdue">Overdue</option>
                          </select>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-sm min-w-140">
                          <thead>
                            <tr className="text-left text-gray-500 border-b border-gray-100">
                              <th className="pb-2 font-medium">Name</th>
                              <th className="pb-2 font-medium">Room Number</th>
                              <th className="pb-2 font-medium">Monthly Rent</th>
                              <th className="pb-2 font-medium">Next Due</th>
                              <th className="pb-2 font-medium">Payment Status</th>
                              <th className="pb-2 font-medium">Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {activeTenantRows.length === 0 ? (
                              <tr>
                                <td colSpan={6} className="py-5 text-center text-gray-500">No active tenants found for current filters.</td>
                              </tr>
                            ) : (
                              activeTenantRows.map((row) => (
                                <tr
                                  key={row.id}
                                  role="button"
                                  tabIndex={0}
                                  onClick={() => openTenantManagementDetailModal(row.id)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      openTenantManagementDetailModal(row.id);
                                    }
                                  }}
                                  className="border-b border-gray-100 last:border-0 cursor-pointer hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-300"
                                >
                                  <td className="py-3 font-medium text-gray-800">{row.tenantName}</td>
                                  <td className="py-3 text-gray-700">{row.roomNumber}</td>
                                  <td className="py-3 text-gray-700">{formatCurrency(row.monthlyRent)}</td>
                                  <td className="py-3 text-gray-700">{formatDate(row.nextDueDate)}</td>
                                  <td className="py-3">
                                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${
                                      row.paymentStatus === 'paid'
                                        ? 'bg-green-100 text-green-700'
                                        : row.paymentStatus === 'pending'
                                          ? 'bg-yellow-100 text-yellow-700'
                                          : 'bg-red-100 text-red-700'
                                    }`}>
                                      {row.paymentStatus}
                                    </span>
                                  </td>
                                  <td className="py-3">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        openTenantManagementDetailModal(row.id);
                                      }}
                                      className="px-3 py-1.5 bg-gray-900 text-white rounded-lg text-xs hover:bg-gray-800"
                                    >
                                      Open Details
                                    </button>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}

                  {dashboardDetailView === 'vacant' && (
                    <>
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <input
                          value={vacantSearch}
                          onChange={(e) => setVacantSearch(e.target.value)}
                          placeholder="Search room number"
                          className="px-3 py-2 rounded-lg border border-gray-300 text-sm w-56"
                        />
                        <select
                          value={vacancyFilter}
                          onChange={(e) => setVacancyFilter(e.target.value as 'all' | 'recent' | 'long')}
                          className="px-3 py-2 rounded-lg border border-gray-300 text-sm"
                        >
                          <option value="all">All Vacant Rooms</option>
                          <option value="recent">Recently Vacant</option>
                          <option value="long">Long Vacant</option>
                        </select>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-sm min-w-140">
                          <thead>
                            <tr className="text-left text-gray-500 border-b border-gray-100">
                              <th className="pb-2 font-medium">Room Number</th>
                              <th className="pb-2 font-medium">Price</th>
                              <th className="pb-2 font-medium">Capacity</th>
                              <th className="pb-2 font-medium">Status</th>
                              <th className="pb-2 font-medium">Vacant Duration</th>
                              <th className="pb-2 font-medium">Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {vacantRoomRows.length === 0 ? (
                              <tr>
                                <td colSpan={6} className="py-5 text-center text-gray-500">No vacant rooms found for selected filters.</td>
                              </tr>
                            ) : (
                              vacantRoomRows.map((room) => (
                                <tr key={room.id} className="border-b border-gray-100 last:border-0">
                                  <td className="py-3 font-medium text-gray-800">{room.roomNumber}</td>
                                  <td className="py-3 text-gray-700">{formatCurrency(room.price)}</td>
                                  <td className="py-3 text-gray-700">{room.capacity}</td>
                                  <td className="py-3">
                                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${
                                      room.daysVacant > 45 ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                      {room.status}
                                    </span>
                                  </td>
                                  <td className="py-3 text-gray-700">{room.daysVacant} days</td>
                                  <td className="py-3">
                                    <button
                                      type="button"
                                      onClick={() => openRoomDetailModal(room.id)}
                                      className="px-3 py-1.5 rounded-lg bg-gray-900 text-white text-xs hover:bg-gray-800"
                                    >
                                      Open Details
                                    </button>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}

                  {dashboardDetailView === 'unpaid' && (
                    <>
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <input
                          value={paymentIssueSearch}
                          onChange={(e) => setPaymentIssueSearch(e.target.value)}
                          placeholder="Search tenant or room"
                          className="px-3 py-2 rounded-lg border border-gray-300 text-sm w-56"
                        />
                        <select
                          value={paymentIssueFilter}
                          onChange={(e) => setPaymentIssueFilter(e.target.value as 'all' | 'pending' | 'overdue')}
                          className="px-3 py-2 rounded-lg border border-gray-300 text-sm"
                        >
                          <option value="all">All Unpaid</option>
                          <option value="pending">Pending</option>
                          <option value="overdue">Overdue</option>
                        </select>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-sm min-w-140">
                          <thead>
                            <tr className="text-left text-gray-500 border-b border-gray-100">
                              <th className="pb-2 font-medium">Tenant Name</th>
                              <th className="pb-2 font-medium">Room Number</th>
                              <th className="pb-2 font-medium">Amount Due</th>
                              <th className="pb-2 font-medium">Due Date</th>
                              <th className="pb-2 font-medium">Days Overdue</th>
                              <th className="pb-2 font-medium">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {unpaidTenantRows.length === 0 ? (
                              <tr>
                                <td colSpan={6} className="py-5 text-center text-gray-500">No unpaid tenants found for selected filters.</td>
                              </tr>
                            ) : (
                              unpaidTenantRows.map((row) => {
                                const urgencyClass =
                                  row.daysOverdue >= 14
                                    ? 'text-red-700 bg-red-100'
                                    : row.daysOverdue >= 7
                                      ? 'text-yellow-700 bg-yellow-100'
                                      : 'text-blue-700 bg-blue-100';

                                return (
                                  <tr key={row.id} className="border-b border-gray-100 last:border-0">
                                    <td className="py-3 font-medium text-gray-800">{row.tenantName}</td>
                                    <td className="py-3 text-gray-700">{row.roomNumber}</td>
                                    <td className="py-3 text-gray-700">{formatCurrency(row.amountDue)}</td>
                                    <td className="py-3 text-gray-700">{formatDate(row.dueDate)}</td>
                                    <td className="py-3">
                                      <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${urgencyClass}`}>
                                        {row.daysOverdue} day(s)
                                      </span>
                                    </td>
                                    <td className="py-3">
                                      <div className="flex items-center gap-2">
                                        <button
                                          type="button"
                                          onClick={() => markTenantAsPaid(row.id)}
                                          className="px-2.5 py-1.5 rounded-lg bg-green-600 text-white text-xs hover:bg-green-700"
                                        >
                                          Mark as Paid
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => sendPaymentReminder(row.id)}
                                          className="px-2.5 py-1.5 rounded-lg bg-amber-500 text-white text-xs hover:bg-amber-600"
                                        >
                                          Send Reminder
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div>
                      <h2 className="text-lg font-bold text-gray-900">Room Listings</h2>
                      <p className="text-sm text-gray-600">Cards match the Home page style. Click any card to open room details.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAddRoomStep(0);
                        setTouchedRadioGroups({});
                        setRoomFormError('');
                        setShowAddRoomModal(true);
                      }}
                      className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm hover:bg-gray-800"
                    >
                      Add Room
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                    {displayedRoomCards.map((room) => (
                      <button
                        key={room.id}
                        type="button"
                        onClick={() => openRoomDetailModal(room.id)}
                        className="group cursor-pointer text-left"
                      >
                        <div className="relative aspect-4/3 rounded-xl overflow-hidden mb-2">
                          <img
                            src={room.photos[0] || room.boardingHouse?.photos[0]}
                            alt={`Room ${room.roomNumber}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                          <span
                            className={`absolute top-3 left-3 text-[10px] px-2 py-1 rounded-full ${
                              room.isSample ? 'bg-blue-600 text-white' : 'bg-gray-900 text-white'
                            }`}
                          >
                            {room.isSample ? 'Sample Card' : 'Your Listing'}
                          </span>
                          <span className="absolute top-3 right-3 p-2">
                            <Heart className="w-5 h-5 text-white fill-black/20 stroke-white" />
                          </span>
                          {!room.isAvailable && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                              <span className="text-white font-semibold">Not Available</span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-gray-900 truncate text-sm">{room.boardingHouse?.city}</h3>
                            <div className="flex items-center space-x-1">
                              <Star className="w-4 h-4 fill-current text-gray-900" />
                              <span className="text-xs font-medium text-gray-900">{room.rating}</span>
                            </div>
                          </div>
                          <p className="text-gray-600 text-xs truncate">{room.boardingHouse?.name} - Room {room.roomNumber}</p>
                          <p className="text-gray-600 text-xs">{room.totalReviews} reviews • {room.type}</p>
                          <p className="font-semibold text-gray-900 text-sm">
                            {formatCurrency(room.pricePerMonth)} <span className="font-normal text-gray-600">/ month</span>
                          </p>
                          <span className="inline-block text-xs px-2 py-1 rounded-full bg-gray-900 text-white">
                            View Details
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div id="tenant-booking-monitor-tab" className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">Tenant Booking Monitor</h2>
                    <p className="text-sm text-gray-600">See exactly when a tenant books a room and review booking details.</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      value={manageBookingSearch}
                      onChange={(e) => setManageBookingSearch(e.target.value)}
                      placeholder="Search tenant, room, property, or booking ID"
                      className="px-3 py-2 rounded-lg border border-gray-300 text-sm w-72"
                    />
                    <select
                      value={manageBookingFilter}
                      onChange={(e) => setManageBookingFilter(e.target.value as 'all' | 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled')}
                      className="px-3 py-2 rounded-lg border border-gray-300 text-sm"
                    >
                      <option value="all">All statuses</option>
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-160 text-sm">
                    <thead>
                      <tr className="text-left text-gray-500 border-b border-gray-100">
                        <th className="pb-3 font-medium">Booked On</th>
                        <th className="pb-3 font-medium">Tenant</th>
                        <th className="pb-3 font-medium">Property / Room</th>
                        <th className="pb-3 font-medium">Move-in Date</th>
                        <th className="pb-3 font-medium">Monthly Rent</th>
                        <th className="pb-3 font-medium">Status</th>
                        <th className="pb-3 font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookingMonitorRows.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-6 text-center text-gray-500">No room bookings found for selected filters.</td>
                        </tr>
                      ) : (
                        bookingMonitorRows.map((row) => (
                          <tr key={row.id} className="border-b border-gray-100 last:border-0">
                            <td className="py-3">
                              <p className="font-medium text-gray-800">{formatDate(row.bookedAt)}</p>
                              <p className="text-xs text-gray-500">{row.id}</p>
                            </td>
                            <td className="py-3 text-gray-800 font-medium">{row.tenantName}</td>
                            <td className="py-3 text-gray-700">{row.propertyName} - Room {row.roomNumber}</td>
                            <td className="py-3 text-gray-700">{formatDate(row.moveInDate)}</td>
                            <td className="py-3 text-gray-700">{formatCurrency(row.monthlyRent)}</td>
                            <td className="py-3">
                              <span
                                className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold capitalize ${
                                  row.status === 'completed' || row.status === 'active'
                                    ? 'bg-green-100 text-green-700'
                                    : row.status === 'pending' || row.status === 'confirmed'
                                      ? 'bg-yellow-100 text-yellow-700'
                                      : 'bg-red-100 text-red-700'
                                }`}
                              >
                                {row.status}
                              </span>
                            </td>
                            <td className="py-3">
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openBookingDetailModal(row.id)}
                                  className="px-3 py-1.5 bg-gray-900 text-white rounded-lg text-xs hover:bg-gray-800"
                                >
                                  Open Details
                                </button>
                                {row.status === 'pending' && (
                                  <button
                                    type="button"
                                    onClick={() => handleConfirmBooking(row.id)}
                                    className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs hover:bg-green-700"
                                  >
                                    Confirm Booking
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showAddPropertyForm && (
        <div className="fixed inset-0 z-50 bg-black/25 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Add Property</h2>
              <button
                type="button"
                onClick={() => {
                  setShowAddPropertyForm(false);
                  setPropertyAccreditationFile(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 text-sm hover:bg-gray-200"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleAddProperty} className="p-5 space-y-3 bg-gray-50/70">
              {propertyFormError && (
                <p className="text-xs text-red-700">{propertyFormError}</p>
              )}
              <input
                value={newProperty.name}
                onChange={(e) => setNewProperty({ ...newProperty, name: e.target.value })}
                placeholder="Property name"
                className="w-full p-2.5 border border-gray-300 rounded-lg text-sm"
                required
              />
              <input
                value={newProperty.address}
                onChange={(e) => setNewProperty({ ...newProperty, address: e.target.value })}
                placeholder="Address"
                className="w-full p-2.5 border border-gray-300 rounded-lg text-sm"
                required
              />
              <input
                value={newProperty.city}
                onChange={(e) => setNewProperty({ ...newProperty, city: e.target.value })}
                placeholder="City"
                className="w-full p-2.5 border border-gray-300 rounded-lg text-sm"
                required
              />
              <textarea
                value={newProperty.description}
                onChange={(e) => setNewProperty({ ...newProperty, description: e.target.value })}
                placeholder="Short description"
                className="w-full p-2.5 border border-gray-300 rounded-lg text-sm"
                rows={2}
                required
              />
              <input
                value={newProperty.coverPhoto}
                onChange={(e) => setNewProperty({ ...newProperty, coverPhoto: e.target.value })}
                placeholder="Cover photo URL"
                className="w-full p-2.5 border border-gray-300 rounded-lg text-sm"
              />
              <input
                value={newProperty.amenities}
                onChange={(e) => setNewProperty({ ...newProperty, amenities: e.target.value })}
                placeholder="Amenities (comma separated)"
                className="w-full p-2.5 border border-gray-300 rounded-lg text-sm"
              />

              <div>
                <p className="text-sm font-semibold text-gray-900">Accreditation</p>
              </div>
              <div className="rounded-lg border border-gray-200 p-3 bg-white">
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handlePropertyAccreditationDrop}
                  className="mt-2 rounded-lg border border-dashed border-gray-300 p-4 text-center"
                >
                  <p className="text-sm text-gray-600">Drag & Drop File Here</p>
                  <p className="text-xs text-gray-500 my-1">or</p>
                  <label className="inline-flex px-3 py-1.5 rounded-md bg-gray-100 text-gray-700 text-xs hover:bg-gray-200 cursor-pointer">
                    Browse File
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handlePropertyAccreditationFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
                <p className="text-xs text-gray-500 mt-2">Accepted: PDF, JPG, PNG</p>
                <p className="text-xs text-gray-600 mt-1">
                  {propertyAccreditationFile ? `Uploaded: ${propertyAccreditationFile.name}` : '(No file uploaded)'}
                </p>
              </div>

              <button
                type="submit"
                className="w-full px-3 py-2.5 rounded-lg bg-gray-900 text-white text-sm hover:bg-gray-800"
              >
                Save Property
              </button>
            </form>
          </div>
        </div>
      )}

      {showPropertyAccreditationModal && selectedPropertyForAccreditation && (
        <div className="fixed inset-0 z-50 bg-black/25 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Property Accreditation</h2>
                <p className="text-xs text-gray-500">{selectedPropertyForAccreditation.name}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowPropertyAccreditationModal(false);
                  setSelectedPropertyAccreditationFile(null);
                  setPropertyAccreditationError('');
                }}
                className="px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 text-sm hover:bg-gray-200"
              >
                Cancel
              </button>
            </div>

            <div className="p-5 space-y-3 bg-gray-50/70">
              {propertyAccreditationError && (
                <p className="text-xs text-red-700">{propertyAccreditationError}</p>
              )}

              <div>
                <p className="text-sm font-semibold text-gray-900">Accreditation</p>
              </div>
              <div className="rounded-lg border border-gray-200 p-3 bg-white">
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleSelectedPropertyAccreditationDrop}
                  className="mt-2 rounded-lg border border-dashed border-gray-300 p-4 text-center"
                >
                  <p className="text-sm text-gray-600">Drag & Drop File Here</p>
                  <p className="text-xs text-gray-500 my-1">or</p>
                  <label className="inline-flex px-3 py-1.5 rounded-md bg-gray-100 text-gray-700 text-xs hover:bg-gray-200 cursor-pointer">
                    Browse File
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleSelectedPropertyAccreditationFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
                <p className="text-xs text-gray-500 mt-2">Accepted: PDF, JPG, PNG</p>
                <p className="text-xs text-gray-600 mt-1">
                  {selectedPropertyAccreditationFile ? `Uploaded: ${selectedPropertyAccreditationFile.name}` : '(No file uploaded)'}
                </p>
              </div>

              <button
                type="button"
                onClick={handleSubmitSelectedPropertyAccreditation}
                className="w-full px-3 py-2.5 rounded-lg bg-gray-900 text-white text-sm hover:bg-gray-800"
              >
                Submit Accreditation
              </button>
            </div>
          </div>
        </div>
      )}

      {showRoomDetailModal && selectedRoomData && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center overflow-y-auto p-4">
          <div className="w-full max-w-6xl bg-white rounded-2xl shadow-xl mt-8 mb-10">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {selectedRoomData.boardingHouse?.name} - Room {selectedRoomData.roomNumber}
                </h2>
                <p className="text-sm text-gray-600">Detailed preview matching Room Detail page layout.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={openEditRoomModal}
                  disabled={selectedRoomData.isSample}
                  className="px-3 py-2 rounded-lg bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <Pencil className="w-4 h-4" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setShowRoomDetailModal(false)}
                  className="px-3 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <div className="aspect-video rounded-xl overflow-hidden">
                  <img
                    src={selectedRoomData.photos[0] || selectedRoomData.boardingHouse?.photos[0]}
                    alt={`Room ${selectedRoomData.roomNumber}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {(selectedRoomData.boardingHouse?.photos?.slice(0, 4) || [selectedRoomData.photos[0]]).map((photo, index) => (
                    <div key={`${photo}-${index}`} className="aspect-video rounded-xl overflow-hidden bg-gray-100">
                      <img src={photo} alt="Room preview" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  <div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                      <MapPin className="w-4 h-4" /> {selectedRoomData.boardingHouse?.city}
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      {selectedRoomData.boardingHouse?.name} - Room {selectedRoomData.roomNumber}
                    </h3>
                    <p className="text-gray-600">{selectedRoomData.boardingHouse?.address}</p>
                    <div className="flex items-center gap-4 mt-4">
                      <div className="flex items-center gap-1">
                        <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold">{selectedRoomData.rating}</span>
                        <span className="text-gray-500">({selectedRoomData.totalReviews} reviews)</span>
                      </div>
                      <span className="text-gray-300">|</span>
                      <span className="text-gray-600 capitalize">{selectedRoomData.type} room • {selectedRoomData.capacity} person(s)</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xl font-bold text-gray-900 mb-4">About this room</h4>
                    <p className="text-gray-700 whitespace-pre-line">{selectedRoomData.description}</p>
                    <p className="text-gray-700 mt-4">{selectedRoomData.boardingHouse?.description}</p>
                  </div>

                  <div>
                    <h4 className="text-xl font-bold text-gray-900 mb-4">Room Amenities</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {selectedRoomData.amenities.map((amenity, index) => (
                        <div key={`${amenity}-${index}`} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="text-gray-700">{amenity}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xl font-bold text-gray-900 mb-4">Building Amenities</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {(selectedRoomData.boardingHouse?.amenities || []).map((amenity, index) => (
                        <div key={`${amenity}-${index}`} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                          {amenity.toLowerCase().includes('wifi') ? (
                            <Wifi className="w-5 h-5 text-blue-600" />
                          ) : amenity.toLowerCase().includes('cctv') || amenity.toLowerCase().includes('security') ? (
                            <Shield className="w-5 h-5 text-green-600" />
                          ) : (
                            <CheckCircle className="w-5 h-5 text-gray-600" />
                          )}
                          <span className="text-gray-700">{amenity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-1">
                  <div className="bg-white rounded-xl border border-gray-200 p-5 sticky top-24">
                    <p className="text-2xl font-bold text-gray-900 mb-1">{formatCurrency(selectedRoomData.pricePerMonth)}</p>
                    <p className="text-sm text-gray-600 mb-4">per month</p>
                    <div className="space-y-2 text-sm mb-4">
                      <p><span className="text-gray-500">Room Number:</span> <span className="font-medium text-gray-900">{selectedRoomData.roomNumber}</span></p>
                      <p><span className="text-gray-500">Type:</span> <span className="font-medium text-gray-900 capitalize">{selectedRoomData.type}</span></p>
                      <p><span className="text-gray-500">Capacity:</span> <span className="font-medium text-gray-900">{selectedRoomData.capacity} person(s)</span></p>
                      <p><span className="text-gray-500">Availability:</span> <span className={`font-medium ${selectedRoomData.isAvailable ? 'text-green-700' : 'text-red-700'}`}>{selectedRoomData.isAvailable ? 'Available' : 'Not available'}</span></p>
                    </div>
                    {selectedRoomData.isSample && (
                      <p className="text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded-lg p-2">
                        This is a sample preview card. Add a room listing to see and edit your real room cards.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showBookingDetailModal && selectedBookingData && (
        <div className="fixed inset-0 z-55 bg-black/50 flex items-start justify-center overflow-y-auto p-4">
          <div className="w-full max-w-6xl bg-white rounded-2xl shadow-xl mt-8 mb-10 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Room Details - {selectedBookingData.booking.id}</h2>
                <p className="text-sm text-gray-600">Room and occupancy details.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowBookingDetailModal(false)}
                className="px-3 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                Close
              </button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="aspect-video rounded-xl overflow-hidden bg-gray-100">
                      <img
                        src={selectedBookingData.room?.photos?.[0] || selectedBookingData.property?.photos?.[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'}
                        alt="Booked room"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {(selectedBookingData.property?.photos?.slice(0, 4) || [selectedBookingData.room?.photos?.[0] || '']).filter(Boolean).map((photo, index) => (
                        <div key={`${photo}-${index}`} className="aspect-video rounded-lg overflow-hidden bg-gray-100">
                          <img src={photo} alt="Property preview" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">
                      {selectedBookingData.property?.name || 'Unknown Property'} - Room {selectedBookingData.room?.roomNumber || 'N/A'}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">{selectedBookingData.property?.address || 'Address unavailable'}</p>
                    <div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
                      <span className="capitalize">{selectedBookingData.room?.type || 'room'} room</span>
                      <span>Capacity: {selectedBookingData.room?.capacity || 0}</span>
                      <span>Move-in: {formatDate(selectedBookingData.booking.moveInDate)}</span>
                      <span>Move-out: {formatDate(selectedBookingData.booking.moveOutDate)}</span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 p-4 bg-gray-50">
                    <h4 className="font-semibold text-gray-900 mb-2">Tenant Staying In This Room</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      <p><span className="text-gray-500">Name:</span> <span className="font-medium text-gray-900">{selectedBookingData.tenant ? `${selectedBookingData.tenant.firstName} ${selectedBookingData.tenant.lastName}` : 'Unknown tenant'}</span></p>
                      <p><span className="text-gray-500">Email:</span> <span className="font-medium text-gray-900">{selectedBookingData.tenant?.email || 'N/A'}</span></p>
                      <p><span className="text-gray-500">Phone:</span> <span className="font-medium text-gray-900">{selectedBookingData.tenant?.phone || 'N/A'}</span></p>
                      <p><span className="text-gray-500">Status:</span> <span className="font-medium text-gray-900">Occupied</span></p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-1">
                  <div className="bg-white rounded-xl border border-gray-200 p-5 sticky top-24 space-y-4">
                    <div className="rounded-lg border border-gray-200 p-3">
                      <p className="text-xs uppercase tracking-wide text-gray-500">Occupancy Status</p>
                      <p className="text-lg font-bold mt-1 text-green-700">
                        Currently Occupied
                      </p>
                    </div>

                    <div className="rounded-lg border border-gray-200 p-3 bg-gray-50">
                      <p className="text-xs uppercase tracking-wide text-gray-500">Occupied By</p>
                      <p className="text-xl font-bold text-gray-900 mt-1">
                        {selectedBookingData.tenant
                          ? `${selectedBookingData.tenant.firstName} ${selectedBookingData.tenant.lastName}`
                          : 'Unknown tenant'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Current room occupant record.</p>
                    </div>

                    {selectedBookingData.booking.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => {
                          handleConfirmBooking(selectedBookingData.booking.id);
                          setShowBookingDetailModal(false);
                        }}
                        className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                      >
                        Confirm Booking
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showTenantManagementDetailModal && selectedTenantManagementData && (
        <div className="fixed inset-0 z-55 bg-black/50 flex items-start justify-center overflow-y-auto p-4">
          <div className="w-full max-w-6xl bg-white rounded-2xl shadow-xl mt-8 mb-10 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Room Details - {selectedTenantManagementData.booking.id}</h2>
                <p className="text-sm text-gray-600">Room, tenant, and payment tracking details.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowTenantManagementDetailModal(false)}
                className="px-3 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                Close
              </button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="aspect-video rounded-xl overflow-hidden bg-gray-100">
                      <img
                        src={selectedTenantManagementData.room?.photos?.[0] || selectedTenantManagementData.property?.photos?.[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'}
                        alt="Booked room"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {(selectedTenantManagementData.property?.photos?.slice(0, 4) || [selectedTenantManagementData.room?.photos?.[0] || '']).filter(Boolean).map((photo, index) => (
                        <div key={`${photo}-${index}`} className="aspect-video rounded-lg overflow-hidden bg-gray-100">
                          <img src={photo} alt="Property preview" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">
                      {selectedTenantManagementData.property?.name || 'Unknown Property'} - Room {selectedTenantManagementData.room?.roomNumber || 'N/A'}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">{selectedTenantManagementData.property?.address || 'Address unavailable'}</p>
                    <div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
                      <span className="capitalize">{selectedTenantManagementData.room?.type || 'room'} room</span>
                      <span>Capacity: {selectedTenantManagementData.room?.capacity || 0}</span>
                      <span>Move-in: {formatDate(selectedTenantManagementData.booking.moveInDate)}</span>
                      <span>Move-out: {formatDate(selectedTenantManagementData.booking.moveOutDate)}</span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 p-4 bg-gray-50">
                    <h4 className="font-semibold text-gray-900 mb-2">Tenant Staying In This Room</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      <p><span className="text-gray-500">Name:</span> <span className="font-medium text-gray-900">{selectedTenantManagementData.tenant ? `${selectedTenantManagementData.tenant.firstName} ${selectedTenantManagementData.tenant.lastName}` : 'Unknown tenant'}</span></p>
                      <p><span className="text-gray-500">Email:</span> <span className="font-medium text-gray-900">{selectedTenantManagementData.tenant?.email || 'N/A'}</span></p>
                      <p><span className="text-gray-500">Phone:</span> <span className="font-medium text-gray-900">{selectedTenantManagementData.tenant?.phone || 'N/A'}</span></p>
                      <p><span className="text-gray-500">Booking Status:</span> <span className="font-medium text-gray-900 capitalize">{selectedTenantManagementData.booking.status}</span></p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-1">
                  <div className="bg-white rounded-xl border border-gray-200 p-5 sticky top-24 space-y-4">
                    <div>
                      <p className="text-3xl font-bold text-gray-900">{formatCurrency(selectedTenantManagementData.booking.monthlyRent)}</p>
                      <p className="text-sm text-gray-600">Monthly rent</p>
                    </div>

                    <div className="rounded-lg border border-gray-200 p-3">
                      <p className="text-xs uppercase tracking-wide text-gray-500">Next Payment Due</p>
                      <p className="text-lg font-bold text-gray-900 mt-1">{formatDate(selectedTenantManagementData.nextDueDate)}</p>
                      <p className={`text-xs mt-1 font-semibold ${selectedTenantManagementData.daysUntilDue < 0 ? 'text-red-700' : selectedTenantManagementData.daysUntilDue <= 3 ? 'text-yellow-700' : 'text-green-700'}`}>
                        {selectedTenantManagementData.daysUntilDue < 0
                          ? `${Math.abs(selectedTenantManagementData.daysUntilDue)} day(s) overdue`
                          : `${selectedTenantManagementData.daysUntilDue} day(s) remaining`}
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm text-gray-600">Payment Progress</p>
                        <span className={`text-xs px-2 py-1 rounded-full font-semibold capitalize ${
                          selectedTenantManagementData.paymentStatus === 'paid'
                            ? 'bg-green-100 text-green-700'
                            : selectedTenantManagementData.paymentStatus === 'pending'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-red-100 text-red-700'
                        }`}>
                          {selectedTenantManagementData.paymentStatus}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
                        <div
                          className={`h-full ${selectedTenantManagementData.paymentStatus === 'paid' ? 'bg-green-600' : selectedTenantManagementData.paymentStatus === 'pending' ? 'bg-yellow-500' : 'bg-red-600'}`}
                          style={{ width: `${selectedTenantManagementData.paymentStatus === 'paid' ? 100 : selectedTenantManagementData.paymentStatus === 'pending' ? 55 : 20}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="rounded-lg border border-gray-200 p-3 bg-gray-50">
                      <p className="text-xs uppercase tracking-wide text-gray-500">Estimated Amount Due</p>
                      <p className="text-xl font-bold text-gray-900 mt-1">{formatCurrency(selectedTenantManagementData.estimatedAmountDue)}</p>
                      <p className="text-xs text-gray-500 mt-1">Auto-tracked every month for this booking.</p>
                    </div>

                    <div className="rounded-lg border border-gray-200 p-3">
                      <p className="text-xs uppercase tracking-wide text-gray-500">Room Monthly Revenue</p>
                      <p className="text-xl font-bold text-green-700 mt-1">{formatCurrency(selectedTenantManagementData.monthlyRevenue)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showEditRoomModal && selectedRoomData && (
        <div className="fixed inset-0 z-60 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Edit Room Listing</h2>
              <button
                type="button"
                onClick={() => setShowEditRoomModal(false)}
                className="px-3 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSaveRoomEdit} className="p-5 space-y-3">
              {editRoomError && <p className="text-sm text-red-700">{editRoomError}</p>}

              <select
                value={editRoomForm.boardingHouseId}
                onChange={(e) => setEditRoomForm({ ...editRoomForm, boardingHouseId: e.target.value })}
                className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                required
              >
                <option value="">Select property</option>
                {boardingHouses.map((bh) => (
                  <option key={bh.id} value={bh.id}>{bh.name}</option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-2">
                <input
                  value={editRoomForm.roomNumber}
                  onChange={(e) => setEditRoomForm({ ...editRoomForm, roomNumber: e.target.value })}
                  placeholder="Room number"
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  required
                />
                <select
                  value={editRoomForm.type}
                  onChange={(e) => setEditRoomForm({ ...editRoomForm, type: e.target.value as FormRoomType })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="single">Single</option>
                  <option value="double">Double</option>
                  <option value="dormitory">Dormitory</option>
                  <option value="studio">Studio</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="1"
                  value={editRoomForm.capacity}
                  onChange={(e) => setEditRoomForm({ ...editRoomForm, capacity: e.target.value })}
                  placeholder="Capacity"
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  required
                />
                <input
                  type="number"
                  min="0"
                  value={editRoomForm.pricePerMonth}
                  onChange={(e) => setEditRoomForm({ ...editRoomForm, pricePerMonth: e.target.value })}
                  placeholder="Monthly price"
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  required
                />
              </div>

              <input
                value={editRoomForm.coverPhoto}
                onChange={(e) => setEditRoomForm({ ...editRoomForm, coverPhoto: e.target.value })}
                placeholder="Cover photo URL"
                className="w-full p-2 border border-gray-300 rounded-lg text-sm"
              />

              <textarea
                value={editRoomForm.description}
                onChange={(e) => setEditRoomForm({ ...editRoomForm, description: e.target.value })}
                placeholder="Description"
                className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                rows={4}
                required
              />

              <input
                value={editRoomForm.amenities}
                onChange={(e) => setEditRoomForm({ ...editRoomForm, amenities: e.target.value })}
                placeholder="Amenities (comma separated)"
                className="w-full p-2 border border-gray-300 rounded-lg text-sm"
              />

              {renderRadioGroup(
                'editRoomAvailable',
                'Room availability',
                editRoomForm.isAvailable,
                [
                  { value: 'yes', label: 'Available' },
                  { value: 'no', label: 'Not Available' },
                ],
                (value) => setEditRoomForm({ ...editRoomForm, isAvailable: value as RoomEditForm['isAvailable'] })
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditRoomModal(false)}
                  className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-gray-900 text-white hover:bg-gray-800"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddRoomModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-5xl max-h-[92vh] bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Add Room Listing</h2>
                <p className="text-sm text-gray-600">Complete all required fields to publish listing live.</p>
              </div>
              <button
                type="button"
                onClick={closeAddRoomModal}
                className="px-3 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                Close
              </button>
            </div>

            <div className="px-6 pt-5 pb-1">
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="font-medium text-gray-900">Listing Completeness</span>
                <span className="font-semibold text-gray-900">{completeness}%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-gray-200 overflow-hidden">
                <div className="h-full bg-gray-900" style={{ width: `${completeness}%` }}></div>
              </div>
              {missingFields.length > 0 && (
                <p className="text-xs text-amber-700 mt-2">Incomplete listings stay invisible to the public. Missing: {missingFields.slice(0, 6).join(', ')}{missingFields.length > 6 ? '...' : ''}</p>
              )}
              {roomFormError && (
                <p className="text-sm text-red-700 mt-2">{roomFormError}</p>
              )}
              {wifiMismatch && (
                <p className="text-xs text-red-700 mt-2">WiFi verification warning: declared speed is higher than verified speed.</p>
              )}
            </div>

            <form onSubmit={handleUploadRoom} className="p-6 pt-4 space-y-6">
              {addRoomStep === 0 && (
              <section className="rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Basic Listing Data</h3>
                <select
                  value={newRoom.boardingHouseId}
                  onChange={(e) => setNewRoom({ ...newRoom, boardingHouseId: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  required
                >
                  <option value="">Select property</option>
                  {boardingHouses.map((bh) => (
                    <option key={bh.id} value={bh.id}>{bh.name}</option>
                  ))}
                </select>
                <input
                  value={newRoom.address}
                  onChange={(e) => setNewRoom({ ...newRoom, address: e.target.value })}
                  placeholder="Room address"
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  required
                />
                <input
                  value={newRoom.roomNumber}
                  onChange={(e) => setNewRoom({ ...newRoom, roomNumber: e.target.value })}
                  placeholder="Room number"
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  required
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newRoom.type}
                    onChange={(e) => setNewRoom({ ...newRoom, type: e.target.value as FormRoomType })}
                    className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="single">Single</option>
                    <option value="double">Double</option>
                    <option value="dormitory">Dormitory</option>
                    <option value="studio">Studio</option>
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={newRoom.capacity}
                    onChange={(e) => setNewRoom({ ...newRoom, capacity: Number(e.target.value) })}
                    placeholder="Capacity"
                    className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <input
                  type="number"
                  min="0"
                  value={newRoom.pricePerMonth}
                  onChange={(e) => setNewRoom({ ...newRoom, pricePerMonth: e.target.value })}
                  placeholder="Monthly price"
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  required
                />
                <input
                  value={newRoom.coverPhoto}
                  onChange={(e) => setNewRoom({ ...newRoom, coverPhoto: e.target.value })}
                  placeholder="Cover photo URL (optional)"
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                />
                <textarea
                  value={newRoom.description}
                  onChange={(e) => setNewRoom({ ...newRoom, description: e.target.value })}
                  placeholder="Room description"
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  rows={2}
                  required
                />
                <input
                  value={newRoom.amenities}
                  onChange={(e) => setNewRoom({ ...newRoom, amenities: e.target.value })}
                  placeholder="Amenities (comma separated)"
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                />
              </section>
              )}

              {addRoomStep === 1 && (
              <section className="rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Physical Room Data</h3>
                <div className="grid md:grid-cols-3 gap-3">
                  <input type="number" min="1" step="0.1" value={newRoom.roomLength} onChange={(e) => setNewRoom({ ...newRoom, roomLength: e.target.value })} placeholder="Length (m)" className="w-full p-2 border border-gray-300 rounded-lg text-sm" required />
                  <input type="number" min="1" step="0.1" value={newRoom.roomWidth} onChange={(e) => setNewRoom({ ...newRoom, roomWidth: e.target.value })} placeholder="Width (m)" className="w-full p-2 border border-gray-300 rounded-lg text-sm" required />
                  <input type="number" min="2" step="0.1" value={newRoom.ceilingHeight} onChange={(e) => setNewRoom({ ...newRoom, ceilingHeight: e.target.value })} placeholder="Ceiling height (m)" className="w-full p-2 border border-gray-300 rounded-lg text-sm" required />
                  <select value={newRoom.floorLevel} onChange={(e) => setNewRoom({ ...newRoom, floorLevel: e.target.value as RoomListingForm['floorLevel'] })} className="w-full p-2 border border-gray-300 rounded-lg text-sm"><option value="ground">Ground floor</option><option value="2nd">2nd floor</option><option value="3rd">3rd floor</option></select>
                  <select value={newRoom.windowDirection} onChange={(e) => setNewRoom({ ...newRoom, windowDirection: e.target.value as RoomListingForm['windowDirection'] })} className="w-full p-2 border border-gray-300 rounded-lg text-sm"><option value="north">Window North</option><option value="south">Window South</option><option value="east">Window East</option><option value="west">Window West</option></select>
                  <select value={newRoom.naturalLight} onChange={(e) => setNewRoom({ ...newRoom, naturalLight: e.target.value as RoomListingForm['naturalLight'] })} className="w-full p-2 border border-gray-300 rounded-lg text-sm"><option value="none">Natural light: None</option><option value="minimal">Natural light: Minimal</option><option value="moderate">Natural light: Moderate</option><option value="abundant">Natural light: Abundant</option></select>
                  <select value={newRoom.ventilationType} onChange={(e) => setNewRoom({ ...newRoom, ventilationType: e.target.value as RoomListingForm['ventilationType'] })} className="w-full p-2 border border-gray-300 rounded-lg text-sm"><option value="natural">Ventilation: Natural</option><option value="electric_fan">Ventilation: Electric fan</option><option value="aircon">Ventilation: Aircon</option></select>
                  <select value={newRoom.flooringType} onChange={(e) => setNewRoom({ ...newRoom, flooringType: e.target.value as RoomListingForm['flooringType'] })} className="w-full p-2 border border-gray-300 rounded-lg text-sm"><option value="tile">Flooring: Tile</option><option value="wood">Flooring: Wood</option><option value="concrete">Flooring: Concrete</option></select>
                  <select value={newRoom.wallCondition} onChange={(e) => setNewRoom({ ...newRoom, wallCondition: e.target.value as RoomListingForm['wallCondition'] })} className="w-full p-2 border border-gray-300 rounded-lg text-sm"><option value="newly_painted">Wall: Newly painted</option><option value="good">Wall: Good</option><option value="fair">Wall: Fair</option><option value="needs_repair">Wall: Needs repair</option></select>
                  <select value={newRoom.bedSize} onChange={(e) => setNewRoom({ ...newRoom, bedSize: e.target.value as RoomListingForm['bedSize'] })} className="w-full p-2 border border-gray-300 rounded-lg text-sm"><option value="single">Bed: Single</option><option value="double">Bed: Double</option><option value="queen">Bed: Queen</option></select>
                </div>
              </section>
              )}

              {addRoomStep === 2 && (
              <section className="rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Utilities Data</h3>
                <div className="grid md:grid-cols-3 gap-3">
                  {renderRadioGroup(
                    'waterAvailability',
                    'Water availability',
                    newRoom.waterAvailability,
                    [
                      { value: '24hrs', label: '24hrs' },
                      { value: 'scheduled', label: 'Scheduled' },
                    ],
                    (value) => setNewRoom({ ...newRoom, waterAvailability: value as RoomListingForm['waterAvailability'] })
                  )}
                  {newRoom.waterAvailability === 'scheduled' && (
                    <input value={newRoom.waterSchedule} onChange={(e) => setNewRoom({ ...newRoom, waterSchedule: e.target.value })} placeholder="Scheduled hours (e.g. 6am-10pm)" className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
                  )}
                  {renderRadioGroup(
                    'waterPressure',
                    'Water pressure',
                    newRoom.waterPressure,
                    [
                      { value: 'low', label: 'Low' },
                      { value: 'medium', label: 'Medium' },
                      { value: 'high', label: 'High' },
                    ],
                    (value) => setNewRoom({ ...newRoom, waterPressure: value as RoomListingForm['waterPressure'] })
                  )}
                  {renderRadioGroup(
                    'electricityIncluded',
                    'Electricity included',
                    newRoom.electricityIncluded,
                    [
                      { value: 'yes', label: 'Yes' },
                      { value: 'no', label: 'No' },
                    ],
                    (value) => setNewRoom({ ...newRoom, electricityIncluded: value as RoomListingForm['electricityIncluded'] })
                  )}
                  {newRoom.electricityIncluded === 'yes' && (
                    <input type="number" min="0" value={newRoom.electricityMonthlyCap} onChange={(e) => setNewRoom({ ...newRoom, electricityMonthlyCap: e.target.value })} placeholder="Monthly electricity cap" className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
                  )}
                  {renderRadioGroup(
                    'wifiIncluded',
                    'WiFi included',
                    newRoom.wifiIncluded,
                    [
                      { value: 'yes', label: 'Yes' },
                      { value: 'no', label: 'No' },
                    ],
                    (value) => setNewRoom({ ...newRoom, wifiIncluded: value as RoomListingForm['wifiIncluded'] })
                  )}
                  {newRoom.wifiIncluded === 'yes' && (
                    <>
                      <input type="number" min="1" value={newRoom.wifiSpeedMbps} onChange={(e) => setNewRoom({ ...newRoom, wifiSpeedMbps: e.target.value })} placeholder="Declared speed (Mbps)" className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
                      <input type="number" min="1" value={newRoom.wifiVerifiedMbps} onChange={(e) => setNewRoom({ ...newRoom, wifiVerifiedMbps: e.target.value })} placeholder="Verified speed (Mbps)" className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
                    </>
                  )}
                  {renderRadioGroup(
                    'backupPower',
                    'Backup power',
                    newRoom.backupPower,
                    [
                      { value: 'yes', label: 'Yes' },
                      { value: 'no', label: 'No' },
                    ],
                    (value) => setNewRoom({ ...newRoom, backupPower: value as RoomListingForm['backupPower'] })
                  )}
                  {renderRadioGroup(
                    'hotWater',
                    'Hot water',
                    newRoom.hotWater,
                    [
                      { value: 'yes', label: 'Yes' },
                      { value: 'no', label: 'No' },
                    ],
                    (value) => setNewRoom({ ...newRoom, hotWater: value as RoomListingForm['hotWater'] })
                  )}
                  {renderRadioGroup(
                    'waterSource',
                    'Water source',
                    newRoom.waterSource,
                    [
                      { value: 'mwss', label: 'MWSS' },
                      { value: 'deep_well', label: 'Deep well' },
                      { value: 'shared_tank', label: 'Shared tank' },
                    ],
                    (value) => setNewRoom({ ...newRoom, waterSource: value as RoomListingForm['waterSource'] }),
                    'md:col-span-3'
                  )}
                </div>
              </section>
              )}

              {addRoomStep === 3 && (
              <section className="rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Environmental and Surroundings Data</h3>
                <div className="grid md:grid-cols-3 gap-3">
                  <select value={newRoom.floodHistory} onChange={(e) => setNewRoom({ ...newRoom, floodHistory: e.target.value as RoomListingForm['floodHistory'] })} className="w-full p-2 border border-gray-300 rounded-lg text-sm"><option value="never">Flood history: Never</option><option value="rarely">Flood history: Rarely</option><option value="sometimes">Flood history: Sometimes</option><option value="frequently">Flood history: Frequently</option></select>
                  <input type="number" min="0" value={newRoom.roadDistanceMeters} onChange={(e) => setNewRoom({ ...newRoom, roadDistanceMeters: e.target.value })} placeholder="Distance to main road (m)" className="w-full p-2 border border-gray-300 rounded-lg text-sm" required />
                  <input type="number" min="1" max="5" value={newRoom.noiseLevel} onChange={(e) => setNewRoom({ ...newRoom, noiseLevel: e.target.value })} placeholder="Noise level (1-5)" className="w-full p-2 border border-gray-300 rounded-lg text-sm" required />
                  <input value={newRoom.nearestTransport} onChange={(e) => setNewRoom({ ...newRoom, nearestTransport: e.target.value })} placeholder="Nearest public transport" className="w-full p-2 border border-gray-300 rounded-lg text-sm" required />
                  <input type="number" min="0" value={newRoom.nearestTransportDistance} onChange={(e) => setNewRoom({ ...newRoom, nearestTransportDistance: e.target.value })} placeholder="Transport distance (m)" className="w-full p-2 border border-gray-300 rounded-lg text-sm" required />
                  <input value={newRoom.nearestMarket} onChange={(e) => setNewRoom({ ...newRoom, nearestMarket: e.target.value })} placeholder="Nearest grocery/market" className="w-full p-2 border border-gray-300 rounded-lg text-sm" required />
                  <input type="number" min="0" value={newRoom.nearestMarketDistance} onChange={(e) => setNewRoom({ ...newRoom, nearestMarketDistance: e.target.value })} placeholder="Market distance (m)" className="w-full p-2 border border-gray-300 rounded-lg text-sm" required />
                  <input value={newRoom.nearestHospital} onChange={(e) => setNewRoom({ ...newRoom, nearestHospital: e.target.value })} placeholder="Nearest hospital/clinic" className="w-full p-2 border border-gray-300 rounded-lg text-sm" required />
                  <input type="number" min="0" value={newRoom.nearestHospitalDistance} onChange={(e) => setNewRoom({ ...newRoom, nearestHospitalDistance: e.target.value })} placeholder="Hospital distance (m)" className="w-full p-2 border border-gray-300 rounded-lg text-sm" required />
                  <select value={newRoom.neighborhoodType} onChange={(e) => setNewRoom({ ...newRoom, neighborhoodType: e.target.value as RoomListingForm['neighborhoodType'] })} className="w-full p-2 border border-gray-300 rounded-lg text-sm"><option value="residential">Neighborhood: Residential</option><option value="commercial">Neighborhood: Commercial</option><option value="mixed">Neighborhood: Mixed</option></select>
                  <select value={newRoom.streetLighting} onChange={(e) => setNewRoom({ ...newRoom, streetLighting: e.target.value as RoomListingForm['streetLighting'] })} className="w-full p-2 border border-gray-300 rounded-lg text-sm"><option value="well_lit">Street lighting: Well lit</option><option value="moderate">Street lighting: Moderate</option><option value="poorly_lit">Street lighting: Poorly lit</option></select>
                </div>
              </section>
              )}

              {addRoomStep === 4 && (
              <section className="rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Safety and Security Data</h3>
                <div className="grid md:grid-cols-3 gap-3">
                  {renderRadioGroup(
                    'cctvPresent',
                    'CCTV present',
                    newRoom.cctvPresent,
                    [
                      { value: 'yes', label: 'Yes' },
                      { value: 'no', label: 'No' },
                    ],
                    (value) => setNewRoom({ ...newRoom, cctvPresent: value as RoomListingForm['cctvPresent'] })
                  )}
                  {newRoom.cctvPresent === 'yes' && (
                    <input value={newRoom.cctvLocation} onChange={(e) => setNewRoom({ ...newRoom, cctvLocation: e.target.value })} placeholder="CCTV location (common areas)" className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
                  )}
                  {renderRadioGroup(
                    'gatedEntrance',
                    'Gated entrance',
                    newRoom.gatedEntrance,
                    [
                      { value: 'yes', label: 'Yes' },
                      { value: 'no', label: 'No' },
                    ],
                    (value) => setNewRoom({ ...newRoom, gatedEntrance: value as RoomListingForm['gatedEntrance'] })
                  )}
                  {renderRadioGroup(
                    'curfewPolicy',
                    'Curfew policy',
                    newRoom.curfewPolicy,
                    [
                      { value: 'yes', label: 'Yes' },
                      { value: 'no', label: 'No' },
                    ],
                    (value) => setNewRoom({ ...newRoom, curfewPolicy: value as RoomListingForm['curfewPolicy'] })
                  )}
                  {newRoom.curfewPolicy === 'yes' && (
                    <input type="time" value={newRoom.curfewTime} onChange={(e) => setNewRoom({ ...newRoom, curfewTime: e.target.value })} className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
                  )}
                  {renderRadioGroup(
                    'securityGuard',
                    'Security guard',
                    newRoom.securityGuard,
                    [
                      { value: 'yes', label: 'Yes' },
                      { value: 'no', label: 'No' },
                    ],
                    (value) => setNewRoom({ ...newRoom, securityGuard: value as RoomListingForm['securityGuard'] })
                  )}
                  {newRoom.securityGuard === 'yes' && (
                    <input value={newRoom.securityGuardHours} onChange={(e) => setNewRoom({ ...newRoom, securityGuardHours: e.target.value })} placeholder="Guard hours" className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
                  )}
                  {renderRadioGroup(
                    'fireExitsPresent',
                    'Fire exits present',
                    newRoom.fireExitsPresent,
                    [
                      { value: 'yes', label: 'Yes' },
                      { value: 'no', label: 'No' },
                    ],
                    (value) => setNewRoom({ ...newRoom, fireExitsPresent: value as RoomListingForm['fireExitsPresent'] })
                  )}
                  {renderRadioGroup(
                    'fireExtinguisherPresent',
                    'Fire extinguisher present',
                    newRoom.fireExtinguisherPresent,
                    [
                      { value: 'yes', label: 'Yes' },
                      { value: 'no', label: 'No' },
                    ],
                    (value) => setNewRoom({ ...newRoom, fireExtinguisherPresent: value as RoomListingForm['fireExtinguisherPresent'] })
                  )}
                  {renderRadioGroup(
                    'emergencyContactPosted',
                    'Emergency contact posted',
                    newRoom.emergencyContactPosted,
                    [
                      { value: 'yes', label: 'Yes' },
                      { value: 'no', label: 'No' },
                    ],
                    (value) => setNewRoom({ ...newRoom, emergencyContactPosted: value as RoomListingForm['emergencyContactPosted'] })
                  )}
                </div>
              </section>
              )}

              {addRoomStep === 5 && (
              <section className="rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3">House Rules and Shared Spaces Data</h3>
                <div className="grid md:grid-cols-3 gap-3">
                  {renderRadioGroup(
                    'cookingAllowedInRoom',
                    'Cooking allowed in room',
                    newRoom.cookingAllowedInRoom,
                    [
                      { value: 'yes', label: 'Yes' },
                      { value: 'no', label: 'No' },
                    ],
                    (value) => setNewRoom({ ...newRoom, cookingAllowedInRoom: value as RoomListingForm['cookingAllowedInRoom'] })
                  )}
                  {renderRadioGroup(
                    'commonKitchenAvailable',
                    'Common kitchen available',
                    newRoom.commonKitchenAvailable,
                    [
                      { value: 'yes', label: 'Yes' },
                      { value: 'no', label: 'No' },
                    ],
                    (value) => setNewRoom({ ...newRoom, commonKitchenAvailable: value as RoomListingForm['commonKitchenAvailable'] })
                  )}
                  {renderRadioGroup(
                    'visitorsAllowed',
                    'Visitors allowed',
                    newRoom.visitorsAllowed,
                    [
                      { value: 'yes', label: 'Yes' },
                      { value: 'daytime_only', label: 'Daytime only' },
                      { value: 'no', label: 'No' },
                    ],
                    (value) => setNewRoom({ ...newRoom, visitorsAllowed: value as RoomListingForm['visitorsAllowed'] })
                  )}
                  {renderRadioGroup(
                    'petsAllowed',
                    'Pets allowed',
                    newRoom.petsAllowed,
                    [
                      { value: 'yes', label: 'Yes' },
                      { value: 'no', label: 'No' },
                    ],
                    (value) => setNewRoom({ ...newRoom, petsAllowed: value as RoomListingForm['petsAllowed'] })
                  )}
                  {renderRadioGroup(
                    'laundryAreaAvailable',
                    'Laundry area available',
                    newRoom.laundryAreaAvailable,
                    [
                      { value: 'yes', label: 'Yes' },
                      { value: 'no', label: 'No' },
                    ],
                    (value) => setNewRoom({ ...newRoom, laundryAreaAvailable: value as RoomListingForm['laundryAreaAvailable'] })
                  )}
                  {newRoom.laundryAreaAvailable === 'yes' && (
                    <input type="number" min="0" value={newRoom.laundryCost} onChange={(e) => setNewRoom({ ...newRoom, laundryCost: e.target.value })} placeholder="Laundry cost" className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
                  )}
                  {renderRadioGroup(
                    'bathroomType',
                    'Bathroom type',
                    newRoom.bathroomType,
                    [
                      { value: 'shared', label: 'Shared' },
                      { value: 'private', label: 'Private' },
                    ],
                    (value) => setNewRoom({ ...newRoom, bathroomType: value as RoomListingForm['bathroomType'] })
                  )}
                  {newRoom.bathroomType === 'shared' && (
                    <input type="number" min="1" value={newRoom.tenantsSharingBathroom} onChange={(e) => setNewRoom({ ...newRoom, tenantsSharingBathroom: e.target.value })} placeholder="Tenants sharing bathroom" className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
                  )}
                  {renderRadioGroup(
                    'parkingAvailable',
                    'Parking available',
                    newRoom.parkingAvailable,
                    [
                      { value: 'yes', label: 'Yes' },
                      { value: 'no', label: 'No' },
                    ],
                    (value) => setNewRoom({ ...newRoom, parkingAvailable: value as RoomListingForm['parkingAvailable'] })
                  )}
                  {newRoom.parkingAvailable === 'yes' && (
                    <input type="number" min="0" value={newRoom.parkingCost} onChange={(e) => setNewRoom({ ...newRoom, parkingCost: e.target.value })} placeholder="Parking cost" className="w-full p-2 border border-gray-300 rounded-lg text-sm" />
                  )}
                </div>
              </section>
              )}

              {addRoomStep === 6 && (
              <section className="rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Mandatory Evidence and Verification</h3>
                <p className="text-xs text-gray-600 mb-3">Upload image/video evidence in one dropbox. Previews are shown below.</p>

                <label className="block border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-gray-400 bg-gray-50">
                  <input
                    type="file"
                    multiple
                    accept="image/*,video/*"
                    onChange={handleEvidenceUpload}
                    className="hidden"
                  />
                  <p className="text-sm font-medium text-gray-700">Input files...</p>
                  <p className="text-xs text-gray-500 mt-1">Drag/drop or click to upload images and videos</p>
                </label>

                {evidenceFiles.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
                    {evidenceFiles.map((file) => (
                      <div key={file.id} className="relative rounded-lg overflow-hidden border border-gray-200 bg-gray-100">
                        {file.kind === 'video' ? (
                          <video src={file.url} className="w-full h-28 object-cover" controls muted />
                        ) : (
                          <img src={file.url} alt={file.name} className="w-full h-28 object-cover" />
                        )}
                        <div className="p-2 bg-white border-t border-gray-200">
                          <p className="text-xs text-gray-600 truncate" title={file.name}>{file.name}</p>
                          <button
                            type="button"
                            onClick={() => removeEvidenceFile(file.id)}
                            className="text-xs text-red-600 hover:text-red-700 mt-1"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
              )}

              {addRoomStep === 7 && (
              <section className="rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Accredited Rooms for Universities (Optional)</h3>
                <p className="text-xs text-gray-600 mb-3">Upload optional accreditation files/documents for university partnerships.</p>

                <label className="block border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-gray-400 bg-gray-50">
                  <input
                    type="file"
                    multiple
                    accept="image/*,video/*"
                    onChange={handleAccreditationUpload}
                    className="hidden"
                  />
                  <p className="text-sm font-medium text-gray-700">Input accreditation files...</p>
                  <p className="text-xs text-gray-500 mt-1">Optional: upload images or videos for accreditation proof</p>
                </label>

                {accreditationFiles.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
                    {accreditationFiles.map((file) => (
                      <div key={file.id} className="relative rounded-lg overflow-hidden border border-gray-200 bg-gray-100">
                        {file.kind === 'video' ? (
                          <video src={file.url} className="w-full h-28 object-cover" controls muted />
                        ) : (
                          <img src={file.url} alt={file.name} className="w-full h-28 object-cover" />
                        )}
                        <div className="p-2 bg-white border-t border-gray-200">
                          <p className="text-xs text-gray-600 truncate" title={file.name}>{file.name}</p>
                          <button
                            type="button"
                            onClick={() => removeAccreditationFile(file.id)}
                            className="text-xs text-red-600 hover:text-red-700 mt-1"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
              )}

              <div className="flex items-center justify-end gap-3">
                {addRoomStep > 0 && (
                  <button
                    type="button"
                    onClick={handlePrevAddRoomStep}
                    className="px-5 py-2 rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300"
                  >
                    Back
                  </button>
                )}
                {addRoomStep < addRoomSteps.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleNextAddRoomStep}
                    className="px-5 py-2 rounded-lg bg-gray-900 text-white hover:bg-gray-800"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={missingFields.length > 0}
                    className="px-5 py-2 rounded-lg bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-50"
                  >
                    Publish Listing
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandlordDashboard;
