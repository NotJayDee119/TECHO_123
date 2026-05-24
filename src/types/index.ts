// SharedSpace Platform Types

// User Types
export type UserRole = 'parent' | 'student' | 'landlord' | 'admin';

export type VerificationStatus = 'pending' | 'verified' | 'rejected';

export interface User {
  id: string;
  email: string;
  phone?: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  createdAt: string;
  isVerified: boolean;
}

export interface ParentUser extends User {
  role: 'parent';
  linkedStudentIds: string[];
}

export interface StudentUser extends User {
  role: 'student';
  linkedParentId?: string;
  governmentIdType?: 'philsys' | 'drivers_license' | 'passport';
  governmentIdPhoto?: string;
  identityVerificationStatus: VerificationStatus;
  verificationStatus?: VerificationStatus;
  verificationNotes?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  documentsSubmittedAt?: string;
}

export interface LandlordUser extends User {
  role: 'landlord';
  boardingHouseIds: string[];
  identityVerificationStatus?: VerificationStatus;
  propertyDocumentType?: 'land_title' | 'lease_contract' | 'barangay_clearance' | 'tax_declaration';
  propertyDocumentPhoto?: string;
  businessPermitPhoto?: string;
  addressProofPhoto?: string;
  verificationStatus?: VerificationStatus;
  verificationNotes?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  documentsSubmittedAt?: string;
}

export interface AdminUser extends User {
  role: 'admin';
}

// Boarding House & Room Types
export interface BoardingHouse {
  id: string;
  name: string;
  address: string;
  city: string;
  description: string;
  landlordId: string;
  photos: string[];
  amenities: string[];
  rating: number;
  totalReviews: number;
  createdAt: string;
}

export interface Room {
  id: string;
  boardingHouseId: string;
  roomNumber: string;
  type: 'single' | 'double' | 'dormitory' | 'studio';
  capacity: number;
  pricePerMonth: number;
  description: string;
  photos: string[];
  amenities: string[];
  isAvailable: boolean;
  rating: number;
  totalReviews: number;
}

// Booking Types
export type BookingStatus = 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';

export interface Booking {
  id: string; // Format: BK-YYYY-XXXXX
  parentId: string;
  studentId: string;
  roomId: string;
  boardingHouseId: string;
  moveInDate: string;
  moveOutDate: string;
  status: BookingStatus;
  reservationFee: number;
  monthlyRent: number;
  bookingType?: 'booking' | 'reservation';
  reservationExpiresAt?: string;
  paymentStatus?: 'paid' | 'unpaid';
  createdAt: string;
  confirmedAt?: string;
  moveInConfirmedAt?: string;
  completedAt?: string;
}

export interface MoveInVerification {
  bookingId: string;
  studentId: string;
  confirmedDate: string;
  roomNumber: string;
  boardingHouseName: string;
  verificationMethod?: 'photo' | 'qr_code' | 'landlord_confirmation';
  verificationPhoto?: string;
  isVerified: boolean;
  createdAt: string;
}

// Review Types
export type ReviewStatus = 'pending' | 'approved' | 'flagged' | 'removed' | 'published';

export interface CategoryRatings {
  safety: number;
  cleanliness: number;
  noiseLevel: number;
  internetQuality: number;
  landlordBehavior: number;
  security: number;
  maintenance: number;
  value: number;
}

export interface Review {
  id: string;
  bookingId: string;
  studentId: string;
  roomId: string;
  boardingHouseId: string;
  stayLocation: string;
  overallRating: number; // 1-5
  categoryRatings: CategoryRatings;
  writtenReview: string;
  photos: string[];
  status: ReviewStatus;
  reviewToken: string;
  tokenUsedAt?: string;
  tokenExpiresAt: string;
  stayMonth: string;
  stayYear: number;
  createdAt: string;
  publishedAt?: string;
  verifiedTenant: boolean;
  landlordResponse?: string;
  landlordResponseAt?: string;
  flagReason?: string;
  flaggedAt?: string;
  adminNotes?: string;
}

export interface ReviewToken {
  token: string;
  bookingId: string;
  studentId: string;
  isUsed: boolean;
  expiresAt: string;
  createdAt: string;
}

// Reward Types
export type RewardStatus = 'pending' | 'released' | 'failed';
export type RewardType = 'gcash' | 'platform_points';

export interface Reward {
  id: string;
  reviewId: string;
  studentId: string;
  type: RewardType;
  amount: number; // PHP 30 for GCash or equivalent points
  couponCode?: string;
  status: RewardStatus;
  createdAt: string;
  releasedAt?: string;
}

// Flag Types
export interface ReviewFlag {
  id: string;
  reviewId: string;
  landlordId: string;
  reason: string;
  flagType: 'false_accusations' | 'hate_speech' | 'non_tenant' | 'other';
  createdAt: string;
  resolvedAt?: string;
  resolution?: 'approved' | 'removed';
  adminNotes?: string;
}

// Notification Types
export type NotificationType = 
  | 'booking_confirmed' 
  | 'move_in_reminder' 
  | 'review_invitation' 
  | 'review_published'
  | 'reward_released'
  | 'flag_notification';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  metadata?: Record<string, any>;
}

// Auth Context Types
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Payment Types
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type PaymentType = 'reservation_fee' | 'monthly_rent' | 'security_deposit' | 'other';
export type PaymentMethod = 'gcash' | 'cash' | 'bank_transfer' | 'card' | 'other';

export interface Payment {
  id: string;
  bookingId?: string;
  payerId?: string;
  payeeId?: string;
  boardingHouseId?: string;
  amount: number;
  paymentType: PaymentType;
  paymentMethod?: PaymentMethod;
  referenceNumber?: string;
  status: PaymentStatus;
  notes?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

// Student Invitation (parent → student)
export interface StudentInvitation {
  id: string;
  parentId: string;
  parentEmail: string;
  parentName: string;
  studentEmail: string;
  invitationToken: string;
  status: 'pending' | 'accepted' | 'expired';
  createdAt: string;
  expiresAt: string;
  acceptedAt?: string;
  acceptedBy?: string;
}

// Document Verification Types
export interface DocumentVerification {
  id: string;
  userId: string;
  userRole: 'student' | 'landlord';
  documentType: string;
  documentUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  adminId?: string;
  adminNotes?: string;
  submittedAt: string;
  reviewedAt?: string;
  createdAt: string;
}

// App State
export interface AppState {
  users: User[];
  boardingHouses: BoardingHouse[];
  rooms: Room[];
  bookings: Booking[];
  reviews: Review[];
  reviewTokens: ReviewToken[];
  rewards: Reward[];
  reviewFlags: ReviewFlag[];
  notifications: Notification[];
  moveInVerifications: MoveInVerification[];
  documentVerifications: DocumentVerification[];
}
