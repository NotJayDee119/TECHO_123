// Student Dashboard
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, useAppData } from '../../context';
import { Building2, Calendar, Star, Gift, Shield, CheckCircle, Clock, AlertTriangle, Bell, Eye, X, Image as ImageIcon } from 'lucide-react';
import { formatCurrency, formatDate, getDaysRemaining } from '../../utils/helpers';

type StudentDashboardTab = 'dashboard' | 'paymentHistory';

const categoryLabels = {
  safety: 'Safety',
  cleanliness: 'Cleanliness',
  noiseLevel: 'Noise Level',
  internetQuality: 'Internet Quality',
  landlordBehavior: 'Landlord Behavior',
  security: 'Security',
  maintenance: 'Maintenance',
  value: 'Value for Money',
};

const reviewBreakdownGroups: Array<{ title: string; keys: Array<keyof typeof categoryLabels> }> = [
  { title: 'Environment Review', keys: ['cleanliness', 'noiseLevel'] },
  { title: 'Transportation Review', keys: ['value'] },
  { title: 'Safety & Security Review', keys: ['safety', 'security'] },
  { title: 'Connectivity Review', keys: ['internetQuality'] },
  { title: 'Landlord & Maintenance Review', keys: ['landlordBehavior', 'maintenance'] },
];

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user, getParents, linkParent } = useAuth();
  const { getBookingsByStudent, getBoardingHouse, getRoom, getReviewsByStudent, getRewardsByStudent, 
          reviewTokens, getMoveInVerification, completeBooking } = useAppData();
  const [collaboratorEmail, setCollaboratorEmail] = useState('');
  const [collaboratorMessage, setCollaboratorMessage] = useState('');
  const [collaboratorError, setCollaboratorError] = useState('');
  const [isLinkingCollaborator, setIsLinkingCollaborator] = useState(false);
  const [activeTab, setActiveTab] = useState<StudentDashboardTab>('dashboard');
  const [moveOutFlowBookingId, setMoveOutFlowBookingId] = useState<string | null>(null);
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const [pendingReviewBookingId, setPendingReviewBookingId] = useState<string | null>(null);
  const [linkedParent, setLinkedParent] = useState<any>(null);
  const [moveOutReviewRatings, setMoveOutReviewRatings] = useState<Record<keyof typeof categoryLabels, number>>({
    safety: 0,
    cleanliness: 0,
    noiseLevel: 0,
    internetQuality: 0,
    landlordBehavior: 0,
    security: 0,
    maintenance: 0,
    value: 0,
  });
  const [moveOutReviewImages, setMoveOutReviewImages] = useState<string[]>([]);
  const [moveOutReviewComments, setMoveOutReviewComments] = useState<Record<keyof typeof categoryLabels, string>>({
    safety: '',
    cleanliness: '',
    noiseLevel: '',
    internetQuality: '',
    landlordBehavior: '',
    security: '',
    maintenance: '',
    value: '',
  });
  const [moveOutOverallComment, setMoveOutOverallComment] = useState('');
  const [moveOutReviewError, setMoveOutReviewError] = useState('');

  // Load linked parent data
  useEffect(() => {
    const loadParentData = async () => {
      if (user && user.role === 'student') {
        const studentUser = user as any;
        if (studentUser.linkedParentId) {
          const parents = await getParents();
          const parent = parents.find((p) => p.id === studentUser.linkedParentId);
          setLinkedParent(parent || null);
        }
      }
    };
    loadParentData();
  }, [user, getParents]);

  if (!user || user.role !== 'student') {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-4">Please login as a student to access this page.</p>
          <Link to="/login" className="text-gray-900 font-semibold hover:underline">Go to Login</Link>
        </div>
      </div>
    );
  }

  const studentUser = user as any;
  const bookings = getBookingsByStudent(user.id);
  const reviews = getReviewsByStudent(user.id);
  const rewards = getRewardsByStudent(user.id);
  // linkedParent is now loaded via useEffect
  const activeBookings = bookings.filter(b => b.status === 'active');
  const totalRewards = rewards.filter(r => r.status === 'released').reduce((sum, r) => sum + r.amount, 0);
  const selectedReview = reviews.find((review) => review.id === selectedReviewId) || null;

  const paymentHistoryEntries = useMemo(() => {
    const realEntries = bookings.map((booking) => {
      const boardingHouse = getBoardingHouse(booking.boardingHouseId);
      const isReservation = booking.bookingType === 'reservation';
      return {
        id: `real-${booking.id}`,
        source: boardingHouse?.name || 'Boarding House',
        type: isReservation ? 'Reservation Payment' : 'Booking Payment',
        amount: booking.reservationFee,
        status: booking.paymentStatus === 'paid' ? 'Paid' : 'Unpaid',
        paidAt: booking.createdAt,
        reference: `TX-${booking.id}`,
        reservationExpiresAt: booking.reservationExpiresAt,
      };
    });

    const sampleEntries = [
      {
        id: 'sample-payment-1',
        source: 'Sunshine Boarding House',
        type: 'Reservation Payment',
        amount: 6500,
        status: 'Paid',
        paidAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        reference: 'TX-SAMPLE-2026-101',
        reservationExpiresAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'sample-payment-2',
        source: 'City View Residences',
        type: 'Booking Payment',
        amount: 7200,
        status: 'Paid',
        paidAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
        reference: 'TX-SAMPLE-2026-102',
        reservationExpiresAt: undefined,
      },
    ];

    return [...realEntries, ...sampleEntries].sort(
      (a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime()
    );
  }, [bookings, getBoardingHouse]);
  
  // Get pending review tokens for this student
  const pendingTokens = reviewTokens.filter(t => 
    t.studentId === user.id && !t.isUsed && new Date(t.expiresAt) > new Date()
  );

  useEffect(() => {
    if (!pendingReviewBookingId) return;

    const reviewToken = reviewTokens.find(
      (token) => token.bookingId === pendingReviewBookingId && !token.isUsed
    );

    if (reviewToken) {
      setPendingReviewBookingId(null);
      navigate(`/review?token=${reviewToken.token}`);
    }
  }, [pendingReviewBookingId, reviewTokens, navigate]);

  const handleLeaveBooking = (bookingId: string) => {
    if (window.confirm('Confirm move-out and leave this room?')) {
      const existingToken = reviewTokens.find(
        (token) => token.bookingId === bookingId && !token.isUsed
      );

      completeBooking(bookingId);

      if (existingToken) {
        navigate(`/review?token=${existingToken.token}`);
        return;
      }

      setPendingReviewBookingId(bookingId);
    }
  };

  const getSectionAverageRating = (review: NonNullable<typeof selectedReview>, keys: Array<keyof typeof categoryLabels>) => {
    const total = keys.reduce((sum, key) => sum + review.categoryRatings[key], 0);
    return total / keys.length;
  };

  const getCategoryComment = (review: NonNullable<typeof selectedReview>, key: keyof typeof categoryLabels) => {
    const reviewWithComments = review as typeof review & { categoryComments?: Partial<Record<keyof typeof categoryLabels, string>> };
    return reviewWithComments.categoryComments?.[key] || review.writtenReview;
  };

  const handleAddCollaborator = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = collaboratorEmail.trim().toLowerCase();

    if (!email) {
      setCollaboratorError('Please enter a collaborator email address.');
      setCollaboratorMessage('');
      return;
    }

    setIsLinkingCollaborator(true);
    setCollaboratorError('');
    setCollaboratorMessage('');

    const result = await linkParent(user.id, email);

    if (!result.success) {
      setCollaboratorError(result.error || 'Unable to add collaborator right now.');
      setIsLinkingCollaborator(false);
      return;
    }

    setCollaboratorMessage('Collaborator linked successfully.');
    setCollaboratorEmail('');
    setIsLinkingCollaborator(false);
  };

  const resetMoveOutReviewForm = () => {
    setMoveOutReviewRatings({
      safety: 0,
      cleanliness: 0,
      noiseLevel: 0,
      internetQuality: 0,
      landlordBehavior: 0,
      security: 0,
      maintenance: 0,
      value: 0,
    });
    setMoveOutReviewImages([]);
    setMoveOutReviewComments({
      safety: '',
      cleanliness: '',
      noiseLevel: '',
      internetQuality: '',
      landlordBehavior: '',
      security: '',
      maintenance: '',
      value: '',
    });
    setMoveOutOverallComment('');
    setMoveOutReviewError('');
  };

  const openMoveOutFlow = (bookingId: string) => {
    resetMoveOutReviewForm();
    setMoveOutFlowBookingId(bookingId);
  };

  const handleMoveOutReviewImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMoveOutReviewImages((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleContinueFromMoveOutReview = () => {
    if (!moveOutFlowBookingId) return;

    const hasUnratedCategory = Object.values(moveOutReviewRatings).some((rating) => rating === 0);
    if (hasUnratedCategory) {
      setMoveOutReviewError('Please rate all review categories before continuing.');
      return;
    }

    if (moveOutReviewImages.length === 0) {
      setMoveOutReviewError('Please upload at least one image.');
      return;
    }

    if (!moveOutOverallComment.trim()) {
      setMoveOutReviewError('Please add an overall comment before continuing.');
      return;
    }

    setMoveOutReviewError('');

    if (moveOutFlowBookingId === '__sample__') {
      setMoveOutFlowBookingId(null);
      resetMoveOutReviewForm();
      return;
    }

    handleLeaveBooking(moveOutFlowBookingId);
    setMoveOutFlowBookingId(null);
    resetMoveOutReviewForm();
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-gray-900">Welcome, {user.firstName}!</h1>
              {studentUser.identityVerificationStatus === 'verified' && (
                <span className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                  <Shield className="w-4 h-4" /> Verified
                </span>
              )}
            </div>
            <p className="text-gray-600">Track your stays and earn rewards</p>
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
                onClick={() => setActiveTab('paymentHistory')}
                className={`w-full px-3 py-2 rounded-lg text-left text-sm flex items-center gap-2 ${
                  activeTab === 'paymentHistory'
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Bell className="w-4 h-4" /> Payment History
              </button>
            </div>
          </aside>

          <div className="space-y-6">
            {activeTab === 'dashboard' ? (
              <>
        {/* Verification Warning */}
        {studentUser.identityVerificationStatus !== 'verified' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-yellow-600" />
              <div>
                <p className="font-medium text-yellow-800">Complete your identity verification</p>
                <p className="text-sm text-yellow-700">Upload a government ID to submit reviews and earn rewards</p>
              </div>
            </div>
            <Link to="/verify-id" className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700">
              Verify Now
            </Link>
          </div>
        )}

        {/* Pending Review Alert */}
        {pendingTokens.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Star className="w-6 h-6 text-blue-600" />
                <div>
                  <p className="font-medium text-blue-800">You have {pendingTokens.length} review(s) pending!</p>
                  <p className="text-sm text-blue-700">Share your experience and earn PHP 30 per review</p>
                </div>
              </div>
              <Link to={`/review?token=${pendingTokens[0].token}`}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Write Review
              </Link>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Building2 className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Stays</p>
                <p className="text-2xl font-bold text-gray-900">{bookings.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Stay</p>
                <p className="text-2xl font-bold text-gray-900">{bookings.filter(b => b.status === 'active').length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Star className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Reviews</p>
                <p className="text-2xl font-bold text-gray-900">{reviews.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <Gift className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Rewards</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalRewards)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Bookings List */}
          <div className="lg:col-span-2 space-y-6">
            {/* Currently Staying */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-bold text-gray-900">Currently Staying</h2>
              </div>
              {activeBookings.length === 0 ? (
                <div className="p-6 space-y-4">
                  <p className="text-sm text-gray-500">You are not currently checked in to an active stay.</p>
                  <div className="border border-dashed border-gray-300 rounded-xl p-4 bg-gray-50">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 bg-blue-100 px-2 py-1 rounded-full inline-block mb-2">Sample Stay</p>
                        <h3 className="font-semibold text-gray-900">Sunshine Boarding House</h3>
                        <p className="text-sm text-gray-600">Room 203 • Manila</p>
                        <p className="text-sm text-gray-500 mt-1">June 1, 2026 - May 31, 2027</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openMoveOutFlow('__sample__')}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
                      >
                        Move Out
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {activeBookings.map((booking) => {
                    const bh = getBoardingHouse(booking.boardingHouseId);
                    const room = getRoom(booking.roomId);
                    return (
                      <div key={booking.id} className="p-6">
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-green-700 bg-green-100 px-2 py-1 rounded-full inline-block mb-2">Active Stay</p>
                            <h3 className="font-semibold text-gray-900">{bh?.name}</h3>
                            <p className="text-sm text-gray-600">Room {room?.roomNumber} • {bh?.city}</p>
                            <p className="text-sm text-gray-500 mt-1">{formatDate(booking.moveInDate)} - {formatDate(booking.moveOutDate)}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => openMoveOutFlow(booking.id)}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
                          >
                            Move Out
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Active/Upcoming Bookings */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-gray-900">Your Stays</h2>
                <Link
                  to="/"
                  className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm hover:bg-gray-800"
                >
                  New Booking
                </Link>
              </div>
              <div className="divide-y divide-gray-100">
                {bookings.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <Building2 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No bookings yet. Ask your collaborator to book a room for you!</p>
                  </div>
                ) : (
                  bookings.map((booking) => {
                    const bh = getBoardingHouse(booking.boardingHouseId);
                    const room = getRoom(booking.roomId);
                    const moveIn = getMoveInVerification(booking.id);
                    const needsMoveIn = booking.status === 'confirmed' && !moveIn;
                    
                    return (
                      <div key={booking.id} className="p-6">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`px-2 py-1 text-xs rounded-full ${
                                booking.status === 'active' ? 'bg-green-100 text-green-700' :
                                booking.status === 'completed' ? 'bg-gray-100 text-gray-700' :
                                booking.status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                                'bg-yellow-100 text-yellow-700'
                              }`}>
                                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                              </span>
                              {moveIn?.isVerified && (
                                <span className="flex items-center gap-1 text-xs text-green-600">
                                  <CheckCircle className="w-3 h-3" /> Move-in confirmed
                                </span>
                              )}
                            </div>
                            <h3 className="font-semibold text-gray-900">{bh?.name}</h3>
                            <p className="text-sm text-gray-600">Room {room?.roomNumber} • {bh?.city}</p>
                            <p className="text-sm text-gray-500 mt-1">
                              {formatDate(booking.moveInDate)} - {formatDate(booking.moveOutDate)}
                            </p>
                          </div>
                          <div className="text-right">
                            {needsMoveIn ? (
                              <Link to={`/move-in/${booking.id}`}
                                className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm hover:bg-gray-800">
                                Confirm Move-In
                              </Link>
                            ) : booking.status === 'active' ? (
                              <button
                                type="button"
                                onClick={() => openMoveOutFlow(booking.id)}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
                              >
                                Move Out
                              </button>
                            ) : booking.status === 'completed' && (
                              <span className="text-sm text-gray-500">Stay completed</span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Reviews */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-bold text-gray-900">Your Reviews</h2>
              </div>
              <div className="divide-y divide-gray-100">
                {reviews.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <Star className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No reviews yet. Complete a stay to write a review!</p>
                  </div>
                ) : (
                  reviews.map((review) => {
                    const bh = getBoardingHouse(review.boardingHouseId);
                    return (
                      <div key={review.id} className="p-6">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold text-gray-900">{bh?.name}</h3>
                            <div className="flex items-center gap-1 mt-1">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} className={`w-4 h-4 ${i < review.overallRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                              ))}
                            </div>
                            <p className="text-sm text-gray-600 mt-2 line-clamp-2">{review.writtenReview}</p>
                          </div>
                          <div className="text-right space-y-2">
                            <span className={`px-2 py-1 text-xs rounded-full inline-block ${
                              review.status === 'published' ? 'bg-green-100 text-green-700' :
                              review.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {review.status.charAt(0).toUpperCase() + review.status.slice(1)}
                            </span>
                            <button
                              type="button"
                              onClick={() => setSelectedReviewId(review.id)}
                              className="flex items-center gap-1 text-sm text-blue-700 hover:text-blue-800"
                            >
                              <Eye className="w-4 h-4" /> View Review
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Collaborator */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Collaborator</h2>
              {linkedParent ? (
                <div className="p-3 bg-gray-50 rounded-lg mb-3">
                  <p className="font-medium text-gray-900">{linkedParent.firstName} {linkedParent.lastName}</p>
                  <p className="text-sm text-gray-600">{linkedParent.email}</p>
                </div>
              ) : (
                <p className="text-sm text-gray-500 mb-3">No linked collaborator yet.</p>
              )}

              <form onSubmit={handleAddCollaborator} className="space-y-2">
                <input
                  type="email"
                  value={collaboratorEmail}
                  onChange={(e) => setCollaboratorEmail(e.target.value)}
                  placeholder="email address"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
                />
                <button
                  type="submit"
                  disabled={isLinkingCollaborator}
                  className="w-full px-3 py-2 bg-gray-900 text-white rounded-lg text-sm hover:bg-gray-800 disabled:bg-gray-400"
                >
                  {isLinkingCollaborator ? 'Adding...' : 'Add Collaborator'}
                </button>
              </form>
              {collaboratorError && <p className="text-xs text-red-600 mt-2">{collaboratorError}</p>}
              {collaboratorMessage && <p className="text-xs text-green-600 mt-2">{collaboratorMessage}</p>}
            </div>

            {/* Rewards */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Your Rewards</h2>
              <div className="text-center py-4">
                <Gift className="w-12 h-12 mx-auto mb-2 text-orange-500" />
                <p className="text-3xl font-bold text-gray-900">{formatCurrency(totalRewards)}</p>
                <p className="text-sm text-gray-500">Total earned from reviews</p>
              </div>
              {rewards.length > 0 && (
                <div className="mt-4 space-y-2">
                  {rewards.slice(0, 3).map((reward) => (
                    <div key={reward.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                        <span className="text-sm text-gray-600 block">Review Coupon</span>
                        {reward.couponCode && <span className="text-xs text-gray-500">{reward.couponCode}</span>}
                      </div>
                      <span className="font-medium text-green-600">+{formatCurrency(reward.amount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pending Reviews */}
            {pendingTokens.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Pending Reviews</h2>
                <div className="space-y-3">
                  {pendingTokens.map((token) => (
                    <div key={token.token} className="p-4 bg-blue-50 rounded-lg">
                      <div className="flex items-center gap-2 text-blue-700 mb-2">
                        <Clock className="w-4 h-4" />
                        <span className="text-sm font-medium">{getDaysRemaining(token.expiresAt)} days left</span>
                      </div>
                      <Link to={`/review?token=${token.token}`}
                        className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 block text-center">
                        Write Review
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
              </>
            ) : (
              <div className="bg-white rounded-xl shadow-sm">
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-xl font-bold text-gray-900">Payment History</h2>
                  <p className="text-sm text-gray-600 mt-1">All booking and reservation payments, including sample records.</p>
                </div>

                {paymentHistoryEntries.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <Bell className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No payment history yet.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {paymentHistoryEntries.map((entry) => (
                      <div key={entry.id} className="p-6">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                          <div>
                            <p className="font-semibold text-gray-900">{entry.source}</p>
                            <p className="text-sm text-gray-600">{entry.type}</p>
                            <p className="text-xs text-gray-500 mt-1">Reference: {entry.reference}</p>
                            <p className="text-xs text-gray-500">Paid: {formatDate(entry.paidAt)}</p>
                            {entry.reservationExpiresAt && (
                              <p className="text-xs text-blue-700 mt-1">
                                Reservation Expires: {new Date(entry.reservationExpiresAt).toLocaleString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                  hour: 'numeric',
                                  minute: '2-digit',
                                })}
                              </p>
                            )}
                          </div>

                          <div className="text-right">
                            <p className="text-lg font-bold text-gray-900">{formatCurrency(entry.amount)}</p>
                            <span className={`inline-block text-xs px-2 py-1 rounded-full ${
                              entry.status === 'Paid'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}>
                              {entry.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {moveOutFlowBookingId && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
          <div className="bg-white max-w-xl w-full rounded-2xl shadow-xl p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Move Out Review Form</h3>
                <p className="text-sm text-gray-600">Fill all categories and upload at least 1 image to continue.</p>
              </div>
              <button type="button" onClick={() => { setMoveOutFlowBookingId(null); resetMoveOutReviewForm(); }} className="text-gray-500 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-5 max-h-[60vh] overflow-y-auto pr-1">
              <div>
                <p className="text-sm font-semibold text-gray-900 mb-3">Review Categorization</p>
                <div className="space-y-3">
                  {Object.entries(categoryLabels).map(([key, label]) => (
                    <div key={key} className="border border-gray-100 rounded-lg p-3 bg-gray-50/60">
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <span className="text-sm font-medium text-gray-700">{label}</span>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((rating) => (
                            <button
                              key={rating}
                              type="button"
                              onClick={() => {
                                setMoveOutReviewRatings((prev) => ({
                                  ...prev,
                                  [key]: rating,
                                }));
                                setMoveOutReviewError('');
                              }}
                              className="p-0.5"
                            >
                              <Star
                                className={`w-5 h-5 ${
                                  rating <= moveOutReviewRatings[key as keyof typeof moveOutReviewRatings]
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'text-gray-300'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <textarea
                        value={moveOutReviewComments[key as keyof typeof moveOutReviewComments]}
                        onChange={(e) => {
                          const comment = e.target.value;
                          setMoveOutReviewComments((prev) => ({
                            ...prev,
                            [key]: comment,
                          }));
                        }}
                        rows={2}
                        placeholder={`Add your comment for ${label.toLowerCase()}...`}
                        className="w-full text-sm px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900"
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-4 border border-gray-100 rounded-lg p-3 bg-gray-50/60">
                  <p className="text-sm font-medium text-gray-700 mb-2">Overall Comment</p>
                  <textarea
                    value={moveOutOverallComment}
                    onChange={(e) => setMoveOutOverallComment(e.target.value)}
                    rows={3}
                    placeholder="Write your overall stay comment..."
                    className="w-full text-sm px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900"
                  />
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-gray-900 mb-2">Review Images (Required)</p>
                <div className="flex flex-wrap gap-3 items-center">
                  {moveOutReviewImages.map((image, index) => (
                    <div key={`${image}-${index}`} className="w-16 h-16 rounded-md overflow-hidden bg-gray-100">
                      <img src={image} alt={`Review upload ${index + 1}`} className="w-full h-full object-cover" />
                    </div>
                  ))}

                  <label className="w-16 h-16 border-2 border-dashed border-gray-300 rounded-md flex items-center justify-center cursor-pointer hover:border-gray-400">
                    <ImageIcon className="w-5 h-5 text-gray-400" />
                    <input type="file" accept="image/*" multiple onChange={handleMoveOutReviewImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

              {moveOutReviewError && (
                <p className="text-sm text-red-600">{moveOutReviewError}</p>
              )}
            </div>

            <div className="mt-6 flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => { setMoveOutFlowBookingId(null); resetMoveOutReviewForm(); }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleContinueFromMoveOutReview}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Continue to Review
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedReview && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4 py-6 overflow-y-auto">
          <div className="bg-white max-w-3xl w-full rounded-2xl shadow-xl p-6 max-h-full overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Review Details</h3>
                <p className="text-sm text-gray-600">See category breakdown and review images.</p>
              </div>
              <button type="button" onClick={() => setSelectedReviewId(null)} className="text-gray-500 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-6">
              <p className="text-sm text-gray-500 mb-2">Overall Rating</p>
              <div className="flex items-center gap-2 mb-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-5 h-5 ${i < selectedReview.overallRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                ))}
                <span className="text-sm font-medium text-gray-700">{selectedReview.overallRating.toFixed(1)} / 5</span>
              </div>
              <p className="text-xs text-gray-500 mb-2">Based on your submitted renter review</p>
              <p className="text-sm text-gray-700">{selectedReview.writtenReview}</p>
            </div>

            <div className="space-y-4 mb-6">
              {reviewBreakdownGroups.map((group) => {
                  const averageSectionRating = getSectionAverageRating(selectedReview, group.keys);
                  return (
                    <div key={group.title} className="border border-gray-100 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <p className="text-sm font-semibold text-gray-900">{group.title}</p>
                        <span className="text-sm font-medium text-gray-700">{averageSectionRating.toFixed(1)} / 5</span>
                      </div>
                      <div className="flex items-center gap-1 mb-3">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={`${group.title}-${star}`}
                            className={`w-4 h-4 ${star <= Math.round(averageSectionRating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                          />
                        ))}
                      </div>
                      <div className="space-y-3">
                        {group.keys.map((key) => (
                          <div key={key} className="bg-gray-50 rounded-md p-3">
                            <div className="flex justify-between items-center mb-1">
                              <p className="text-sm font-medium text-gray-700">{categoryLabels[key]}</p>
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={`${key}-${star}`}
                                    className={`w-3.5 h-3.5 ${star <= Math.round(selectedReview.categoryRatings[key]) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                                  />
                                ))}
                                <span className="text-xs text-gray-500">{selectedReview.categoryRatings[key].toFixed(1)} / 5</span>
                              </div>
                            </div>
                            <p className="text-sm text-gray-600">{getCategoryComment(selectedReview, key)}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-900 mb-3">Review Image</p>
              {selectedReview.photos.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {selectedReview.photos.map((photo, index) => (
                    <div key={`${photo}-${index}`} className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                      <img src={photo} alt={`Review image ${index + 1}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-red-600">No review image uploaded.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
