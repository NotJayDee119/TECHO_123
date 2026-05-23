// Mock data for SharedSpace Platform
import type {
  BoardingHouse,
  Room,
  ParentUser,
  StudentUser,
  LandlordUser,
  Booking,
  Review,
  MoveInVerification,
  ReviewToken,
  Reward,
  ReviewFlag,
  Notification,
} from '../types';

// Sample Landlords
export const mockLandlords: LandlordUser[] = [
  {
    id: 'landlord-001',
    email: 'maria.santos@email.com',
    phone: '09171234567',
    firstName: 'Maria',
    lastName: 'Santos',
    role: 'landlord',
    createdAt: '2023-01-15T08:00:00Z',
    isVerified: true,
    boardingHouseIds: ['bh-001', 'bh-002'],
  },
  {
    id: 'landlord-002',
    email: 'jose.reyes@email.com',
    phone: '09181234567',
    firstName: 'Jose',
    lastName: 'Reyes',
    role: 'landlord',
    createdAt: '2023-02-20T09:00:00Z',
    isVerified: true,
    boardingHouseIds: ['bh-003'],
  },
];

// Sample Boarding Houses
export const mockBoardingHouses: BoardingHouse[] = [
  {
    id: 'bh-001',
    name: 'Sunshine Boarding House',
    address: '123 Mabini St., Sampaloc',
    city: 'Manila',
    description: 'A cozy and affordable boarding house near major universities. Perfect for students who value safety and convenience.',
    landlordId: 'landlord-001',
    photos: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
    ],
    amenities: ['WiFi', 'Laundry Area', 'Common Kitchen', 'CCTV', '24/7 Security'],
    rating: 4.8,
    totalReviews: 45,
    createdAt: '2023-01-20T10:00:00Z',
  },
  {
    id: 'bh-002',
    name: 'Green Valley Dormitory',
    address: '456 España Blvd., Quezon City',
    city: 'Quezon City',
    description: 'Modern dormitory with excellent facilities. Close to UP Diliman and Ateneo de Manila.',
    landlordId: 'landlord-001',
    photos: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800',
    ],
    amenities: ['High-Speed WiFi', 'Air Conditioning', 'Study Area', 'Gym', 'CCTV', 'Parking'],
    rating: 4.9,
    totalReviews: 78,
    createdAt: '2023-03-10T11:00:00Z',
  },
  {
    id: 'bh-003',
    name: 'Student Haven',
    address: '789 Taft Ave., Pasay',
    city: 'Pasay',
    description: 'Budget-friendly accommodation for students. Near De La Salle University and College of Saint Benilde.',
    landlordId: 'landlord-002',
    photos: [
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800',
      'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=800',
    ],
    amenities: ['WiFi', 'Shared Kitchen', 'Laundry Service', 'Study Room', 'CCTV'],
    rating: 4.7,
    totalReviews: 32,
    createdAt: '2023-04-05T12:00:00Z',
  },
];

// Sample Rooms
export const mockRooms: Room[] = [
  // Sunshine Boarding House Rooms
  {
    id: 'room-001',
    boardingHouseId: 'bh-001',
    roomNumber: '101',
    type: 'single',
    capacity: 1,
    pricePerMonth: 6500,
    description: 'Cozy single room with natural lighting and built-in closet.',
    photos: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'],
    amenities: ['Bed', 'Study Desk', 'Closet', 'Electric Fan'],
    isAvailable: true,
    rating: 4.7,
    totalReviews: 12,
  },
  {
    id: 'room-002',
    boardingHouseId: 'bh-001',
    roomNumber: '102',
    type: 'double',
    capacity: 2,
    pricePerMonth: 8500,
    description: 'Spacious room for two with separate beds and study areas.',
    photos: ['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'],
    amenities: ['2 Beds', '2 Study Desks', 'Closet', 'Air Conditioner'],
    isAvailable: true,
    rating: 4.8,
    totalReviews: 18,
  },
  {
    id: 'room-003',
    boardingHouseId: 'bh-001',
    roomNumber: '203',
    type: 'single',
    capacity: 1,
    pricePerMonth: 7000,
    description: 'Premium single room with air conditioning and private bathroom.',
    photos: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'],
    amenities: ['Bed', 'Study Desk', 'Closet', 'Air Conditioner', 'Private Bathroom'],
    isAvailable: false,
    rating: 4.9,
    totalReviews: 15,
  },
  // Green Valley Dormitory Rooms
  {
    id: 'room-004',
    boardingHouseId: 'bh-002',
    roomNumber: '201',
    type: 'studio',
    capacity: 1,
    pricePerMonth: 12000,
    description: 'Modern studio unit with kitchenette and private bathroom.',
    photos: ['https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800'],
    amenities: ['Bed', 'Study Desk', 'Kitchenette', 'Air Conditioner', 'Private Bathroom', 'Mini Fridge'],
    isAvailable: true,
    rating: 4.95,
    totalReviews: 28,
  },
  {
    id: 'room-005',
    boardingHouseId: 'bh-002',
    roomNumber: '301',
    type: 'dormitory',
    capacity: 4,
    pricePerMonth: 4500,
    description: 'Bed space in a 4-person dorm room. Great for budget-conscious students.',
    photos: ['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800'],
    amenities: ['Bed', 'Locker', 'Shared Bathroom', 'Air Conditioner'],
    isAvailable: true,
    rating: 4.6,
    totalReviews: 35,
  },
  // Student Haven Rooms
  {
    id: 'room-006',
    boardingHouseId: 'bh-003',
    roomNumber: '105',
    type: 'single',
    capacity: 1,
    pricePerMonth: 5500,
    description: 'Affordable single room perfect for students on a budget.',
    photos: ['https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800'],
    amenities: ['Bed', 'Study Desk', 'Closet', 'Electric Fan'],
    isAvailable: true,
    rating: 4.5,
    totalReviews: 10,
  },
  {
    id: 'room-007',
    boardingHouseId: 'bh-003',
    roomNumber: '202',
    type: 'double',
    capacity: 2,
    pricePerMonth: 7500,
    description: 'Double room with good ventilation and study space.',
    photos: ['https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=800'],
    amenities: ['2 Beds', '2 Study Desks', 'Closet', 'Electric Fan', 'Shared Bathroom'],
    isAvailable: true,
    rating: 4.6,
    totalReviews: 8,
  },
];

// Sample Parent Users
export const mockParents: ParentUser[] = [
  {
    id: 'parent-001',
    email: 'juan.delacruz@email.com',
    phone: '09191234567',
    firstName: 'Juan',
    lastName: 'Dela Cruz',
    role: 'parent',
    createdAt: '2024-01-10T08:00:00Z',
    isVerified: true,
    linkedStudentIds: ['student-001'],
  },
  {
    id: 'parent-002',
    email: 'rosa.garcia@email.com',
    phone: '09201234567',
    firstName: 'Rosa',
    lastName: 'Garcia',
    role: 'parent',
    createdAt: '2024-02-15T09:00:00Z',
    isVerified: true,
    linkedStudentIds: ['student-002'],
  },
];

// Sample Student Users
export const mockStudents: StudentUser[] = [
  {
    id: 'student-001',
    email: 'pedro.delacruz@email.com',
    phone: '09211234567',
    firstName: 'Pedro',
    lastName: 'Dela Cruz',
    role: 'student',
    createdAt: '2024-01-12T10:00:00Z',
    isVerified: true,
    linkedParentId: 'parent-001',
    governmentIdType: 'philsys',
    identityVerificationStatus: 'verified',
  },
  {
    id: 'student-002',
    email: 'maria.garcia@email.com',
    phone: '09221234567',
    firstName: 'Maria',
    lastName: 'Garcia',
    role: 'student',
    createdAt: '2024-02-18T11:00:00Z',
    isVerified: true,
    linkedParentId: 'parent-002',
    governmentIdType: 'drivers_license',
    identityVerificationStatus: 'verified',
  },
];

// Sample Bookings
export const mockBookings: Booking[] = [
  {
    id: 'BK-2024-00187',
    parentId: 'parent-001',
    studentId: 'student-001',
    roomId: 'room-003',
    boardingHouseId: 'bh-001',
    moveInDate: '2024-06-01',
    moveOutDate: '2025-05-31',
    status: 'completed',
    reservationFee: 7000,
    monthlyRent: 7000,
    createdAt: '2024-05-15T08:00:00Z',
    confirmedAt: '2024-05-16T10:00:00Z',
    moveInConfirmedAt: '2024-06-01T14:00:00Z',
    completedAt: '2025-05-31T12:00:00Z',
  },
  {
    id: 'BK-2024-00256',
    parentId: 'parent-002',
    studentId: 'student-002',
    roomId: 'room-004',
    boardingHouseId: 'bh-002',
    moveInDate: '2024-08-01',
    moveOutDate: '2025-07-31',
    status: 'active',
    reservationFee: 12000,
    monthlyRent: 12000,
    createdAt: '2024-07-20T09:00:00Z',
    confirmedAt: '2024-07-21T11:00:00Z',
    moveInConfirmedAt: '2024-08-01T15:00:00Z',
  },
];

// Sample Move-In Verifications
export const mockMoveInVerifications: MoveInVerification[] = [
  {
    bookingId: 'BK-2024-00187',
    studentId: 'student-001',
    confirmedDate: '2024-06-01',
    roomNumber: '203',
    boardingHouseName: 'Sunshine Boarding House',
    verificationMethod: 'photo',
    isVerified: true,
    createdAt: '2024-06-01T14:00:00Z',
  },
  {
    bookingId: 'BK-2024-00256',
    studentId: 'student-002',
    confirmedDate: '2024-08-01',
    roomNumber: '201',
    boardingHouseName: 'Green Valley Dormitory',
    verificationMethod: 'qr_code',
    isVerified: true,
    createdAt: '2024-08-01T15:00:00Z',
  },
];

// Sample Review Tokens
export const mockReviewTokens: ReviewToken[] = [
  {
    token: 'xK92mPq7AbC123De',
    bookingId: 'BK-2024-00187',
    studentId: 'student-001',
    isUsed: true,
    expiresAt: '2025-06-14T12:00:00Z',
    createdAt: '2025-05-31T12:00:00Z',
  },
];

// Sample Reviews
export const mockReviews: Review[] = [
  {
    id: 'review-001',
    bookingId: 'BK-2024-00187',
    studentId: 'student-001',
    roomId: 'room-003',
    boardingHouseId: 'bh-001',
    stayLocation: 'Sampaloc, Manila',
    overallRating: 5,
    categoryRatings: {
      safety: 5,
      cleanliness: 5,
      noiseLevel: 4,
      internetQuality: 4,
      landlordBehavior: 5,
      security: 5,
      maintenance: 5,
      value: 5,
    },
    writtenReview: 'I had an amazing stay at Sunshine Boarding House. The room was clean, well-maintained, and the landlord Mrs. Santos was very accommodating. The location is perfect for UST students - just a short walk to campus. Security is top-notch with CCTV everywhere and 24/7 guards. Highly recommended for students looking for a safe and comfortable place to stay!',
    photos: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
    ],
    status: 'published',
    reviewToken: 'xK92mPq7AbC123De',
    tokenUsedAt: '2025-06-02T10:00:00Z',
    tokenExpiresAt: '2025-06-14T12:00:00Z',
    stayMonth: 'June',
    stayYear: 2024,
    createdAt: '2025-06-02T10:00:00Z',
    publishedAt: '2025-06-04T12:00:00Z',
    verifiedTenant: true,
  },
];

// Sample Rewards
export const mockRewards: Reward[] = [
  {
    id: 'reward-001',
    reviewId: 'review-001',
    studentId: 'student-001',
    type: 'gcash',
    amount: 30,
    couponCode: 'SS-WELCOME30',
    status: 'released',
    createdAt: '2025-06-04T12:00:00Z',
    releasedAt: '2025-06-04T12:05:00Z',
  },
];

// Sample Review Flags
export const mockReviewFlags: ReviewFlag[] = [];

// Sample Notifications
export const mockNotifications: Notification[] = [
  {
    id: 'notif-001',
    userId: 'student-001',
    type: 'review_published',
    title: 'Your Review is Live!',
    message: 'Your review for Sunshine Boarding House Room 203 has been published. Thank you for helping other students!',
    isRead: false,
    createdAt: '2025-06-04T12:00:00Z',
    metadata: { reviewId: 'review-001' },
  },
  {
    id: 'notif-002',
    userId: 'student-001',
    type: 'reward_released',
    title: 'Coupon Received!',
    message: 'You received a PHP 30 coupon after your verified review. Code: SS-WELCOME30',
    isRead: false,
    createdAt: '2025-06-04T12:05:00Z',
    metadata: { rewardId: 'reward-001', amount: 30, couponCode: 'SS-WELCOME30' },
  },
];

// Export all mock data as initial state
export const initialMockData = {
  landlords: mockLandlords,
  parents: mockParents,
  students: mockStudents,
  boardingHouses: mockBoardingHouses,
  rooms: mockRooms,
  bookings: mockBookings,
  moveInVerifications: mockMoveInVerifications,
  reviewTokens: mockReviewTokens,
  reviews: mockReviews,
  rewards: mockRewards,
  reviewFlags: mockReviewFlags,
  notifications: mockNotifications,
};
