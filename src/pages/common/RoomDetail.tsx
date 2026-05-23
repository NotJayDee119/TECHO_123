// Room Detail Page with Booking Flow
import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth, useAppData } from '../../context';
import { MapPin, Star, Wifi, Shield, CheckCircle, ArrowLeft, Eye, X } from 'lucide-react';
import { formatCurrency, getReviewDisplayName } from '../../utils/helpers';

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

const categorySections: Array<{ title: string; keys: Array<keyof typeof categoryLabels> }> = [
  { title: 'Environment Review', keys: ['cleanliness', 'noiseLevel'] },
  { title: 'Transportation Review', keys: ['value'] },
  { title: 'Safety & Security Review', keys: ['safety', 'security'] },
  { title: 'Connectivity Review', keys: ['internetQuality'] },
  { title: 'Landlord & Maintenance Review', keys: ['landlordBehavior', 'maintenance'] },
];

const RESERVATION_FEE = 200;

const RoomDetail = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { user, getStudents } = useAuth();
  const { getRoom, getBoardingHouse, getReviewsByRoom, createBooking, getBookingsByParent, getBookingsByStudent } = useAppData();

  const room = getRoom(roomId || '');
  const boardingHouse = room ? getBoardingHouse(room.boardingHouseId) : null;
  const reviews = room ? getReviewsByRoom(room.id) : [];
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const [selectedSummaryCategory, setSelectedSummaryCategory] = useState<keyof typeof categoryLabels | null>(null);

  const [showBookingForm, setShowBookingForm] = useState(false);
  const [showReserveForm, setShowReserveForm] = useState(false);
  const [linkedStudents, setLinkedStudents] = useState<any[]>([]);
  const isStudentUser = user?.role === 'student';
  const [bookingData, setBookingData] = useState({
    moveInDate: '',
    studentId: isStudentUser ? user?.id || '' : '',
  });

  // Load linked students for parent users
  useEffect(() => {
    const loadStudentsData = async () => {
      if (user && user.role === 'parent') {
        const parentUser = user as any;
        if (parentUser.linkedStudentIds && parentUser.linkedStudentIds.length > 0) {
          const students = await getStudents();
          const linked = students.filter(s => parentUser.linkedStudentIds?.includes(s.id));
          setLinkedStudents(linked);
          // Set first student as default if not already set
          if (!bookingData.studentId && linked.length > 0) {
            setBookingData(prev => ({ ...prev, studentId: linked[0].id }));
          }
        }
      }
    };
    loadStudentsData();
  }, [user, getStudents]);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [reservationPaymentMethod, setReservationPaymentMethod] = useState<'gcash' | 'card' | 'bank_transfer'>('gcash');
  const [reservationPaymentReference, setReservationPaymentReference] = useState('');
  const [reservationSuccessMessage, setReservationSuccessMessage] = useState('');

  const sampleReview = room
    ? {
        id: `sample-${room.id}`,
        bookingId: 'sample-booking',
        studentId: 'sample-student',
        roomId: room.id,
        boardingHouseId: boardingHouse?.id || '',
        stayLocation: boardingHouse?.city || 'Manila',
        overallRating: 5,
        categoryRatings: {
          safety: 5,
          cleanliness: 5,
          noiseLevel: 4,
          internetQuality: 4,
          landlordBehavior: 5,
          security: 5,
          maintenance: 4,
          value: 5,
        },
        categoryComments: {
          safety: 'I feel safe even when returning late because the area is well-lit.',
          cleanliness: 'Common areas and hallways are cleaned regularly every week.',
          noiseLevel: 'Noise is manageable; occasional traffic sounds in the evening.',
          internetQuality: 'Connection is stable for online classes and streaming.',
          landlordBehavior: 'Landlord responds politely and resolves concerns quickly.',
          security: 'CCTV and gate monitoring make the place feel secure.',
          maintenance: 'Minor issues are fixed in a day or two after reporting.',
          value: 'Monthly rent is fair for the location and amenities provided.',
        },
        writtenReview:
          'Great overall stay. The room is comfortable, secure, and close to daily student needs. I would recommend this place to other students looking for a reliable boarding house.',
        photos: [room.photos[0] || boardingHouse?.photos[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'],
        status: 'published' as const,
        reviewToken: 'sample-token',
        tokenExpiresAt: new Date().toISOString(),
        stayMonth: 'June',
        stayYear: 2026,
        createdAt: new Date().toISOString(),
        verifiedTenant: true,
        landlordResponse: undefined,
      }
    : null;

  const displayedReviews = reviews.length > 0 ? reviews : sampleReview ? [sampleReview] : [];
  const selectedReview = displayedReviews.find((review) => review.id === selectedReviewId) || null;
  const reviewCountForSummary = displayedReviews.length;
  const averageOverallRating = reviewCountForSummary > 0
    ? displayedReviews.reduce((sum, review) => sum + review.overallRating, 0) / reviewCountForSummary
    : 0;

  const averageCategoryRatings = (Object.keys(categoryLabels) as Array<keyof typeof categoryLabels>).reduce(
    (acc, key) => {
      if (reviewCountForSummary === 0) {
        acc[key] = 0;
        return acc;
      }

      const total = displayedReviews.reduce((sum, review) => sum + review.categoryRatings[key], 0);
      acc[key] = total / reviewCountForSummary;
      return acc;
    },
    {} as Record<keyof typeof categoryLabels, number>
  );

  const getSectionAverageRating = (review: NonNullable<typeof selectedReview>, keys: Array<keyof typeof categoryLabels>) => {
    const total = keys.reduce((sum, key) => sum + review.categoryRatings[key], 0);
    return total / keys.length;
  };

  const getCategoryComment = (review: NonNullable<typeof selectedReview>, key: keyof typeof categoryLabels) => {
    const reviewWithComments = review as typeof review & { categoryComments?: Partial<Record<keyof typeof categoryLabels, string>> };
    return reviewWithComments.categoryComments?.[key] || review.writtenReview;
  };

  const getCategoryCommentFromAnyReview = (
    review: (typeof displayedReviews)[number],
    key: keyof typeof categoryLabels
  ) => {
    const reviewWithComments = review as typeof review & { categoryComments?: Partial<Record<keyof typeof categoryLabels, string>> };
    return reviewWithComments.categoryComments?.[key] || review.writtenReview;
  };

  const selectedSummaryCategoryLabel = selectedSummaryCategory ? categoryLabels[selectedSummaryCategory] : '';

  const parentHasOpenBooking = user?.role === 'parent'
    ? getBookingsByParent(user.id).some((booking) => ['pending', 'confirmed', 'active'].includes(booking.status))
    : false;

  const studentHasOpenBooking = user?.role === 'student'
    ? getBookingsByStudent(user.id).some((booking) => ['pending', 'confirmed', 'active'].includes(booking.status))
    : false;

  const hasOpenBooking = parentHasOpenBooking || studentHasOpenBooking;

  useEffect(() => {
    if (isStudentUser && user?.id && bookingData.studentId !== user.id) {
      setBookingData(prev => ({ ...prev, studentId: user.id }));
      return;
    }

    if (!isStudentUser && !bookingData.studentId && linkedStudents[0]?.id) {
      setBookingData(prev => ({ ...prev, studentId: linkedStudents[0].id }));
    }
  }, [bookingData.studentId, linkedStudents, isStudentUser, user?.id]);

  if (!room || !boardingHouse) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Room Not Found</h2>
          <Link to="/" className="text-gray-900 font-semibold hover:underline">Back to Home</Link>
        </div>
      </div>
    );
  }

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !['parent', 'student'].includes(user.role)) {
      navigate('/login');
      return;
    }

    const isReservationFlow = showReserveForm;

    if (!isReservationFlow && hasOpenBooking) {
      setBookingError('You already have an active, pending, or confirmed booking. Complete your current stay before booking another room.');
      return;
    }

    if (isReservationFlow && !reservationPaymentReference.trim()) {
      setBookingError('Payment reference is required to complete reservation payment.');
      return;
    }

    setIsBooking(true);
    setBookingError('');
    const studentId = user.role === 'student' ? user.id : bookingData.studentId;

    if (user.role === 'parent' && !studentId) {
      alert('Please link a student account first');
      navigate('/link-student');
      return;
    }

    try {
      const reservationExpiresAt = new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString();
      const computedMoveOutDate = (() => {
        const base = bookingData.moveInDate ? new Date(bookingData.moveInDate) : new Date();
        base.setMonth(base.getMonth() + 1);
        return base.toISOString().split('T')[0];
      })();

      const booking = createBooking({
        parentId: user.role === 'parent' ? user.id : ((user as any).linkedParentId || user.id),
        studentId,
        roomId: room.id,
        boardingHouseId: boardingHouse.id,
        moveInDate: bookingData.moveInDate,
        moveOutDate: computedMoveOutDate,
        reservationFee: RESERVATION_FEE,
        monthlyRent: room.pricePerMonth,
        bookingType: isReservationFlow ? 'reservation' : 'booking',
        reservationExpiresAt: isReservationFlow ? reservationExpiresAt : undefined,
        paymentStatus: isReservationFlow ? 'paid' : 'unpaid',
      });

      if (isReservationFlow) {
        setReservationSuccessMessage(
          `Reservation paid and confirmed. Expires on ${new Date(reservationExpiresAt).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
          })}.`
        );
        setShowReserveForm(false);
        setShowBookingForm(false);
        setReservationPaymentReference('');
      } else {
        navigate(`/booking/confirmation/${booking.id}`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to create booking right now.';
      setBookingError(message);
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Link to="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-5 h-5" /> Back to listings
        </Link>

        {/* Image Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="aspect-video rounded-xl overflow-hidden">
            <img src={room.photos[0] || boardingHouse.photos[0]} alt={room.roomNumber}
              className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            {boardingHouse.photos.slice(0, 4).map((photo, i) => (
              <div key={i} className="aspect-video rounded-xl overflow-hidden">
                <img src={photo} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                <MapPin className="w-4 h-4" /> {boardingHouse.city}
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {boardingHouse.name} - Room {room.roomNumber}
              </h1>
              <p className="text-gray-600">{boardingHouse.address}</p>
              <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center gap-1">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold">{room.rating}</span>
                  <span className="text-gray-500">({room.totalReviews} reviews)</span>
                </div>
                <span className="text-gray-300">|</span>
                <span className="text-gray-600 capitalize">{room.type} room • {room.capacity} person(s)</span>
              </div>
            </div>

            {/* Description */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">About this room</h2>
              <p className="text-gray-700">{room.description}</p>
              <p className="text-gray-700 mt-4">{boardingHouse.description}</p>
            </div>

            {/* Amenities */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Room Amenities</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {room.amenities.map((amenity, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-white rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-gray-700">{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Building Amenities */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Building Amenities</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {boardingHouse.amenities.map((amenity, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-white rounded-lg">
                    {amenity.toLowerCase().includes('wifi') ? <Wifi className="w-5 h-5 text-blue-600" /> :
                     amenity.toLowerCase().includes('cctv') || amenity.toLowerCase().includes('security') ? 
                       <Shield className="w-5 h-5 text-green-600" /> :
                       <CheckCircle className="w-5 h-5 text-gray-600" />}
                    <span className="text-gray-700">{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Map (Optional)</h2>
              <div className="rounded-xl overflow-hidden border border-gray-200">
                <iframe
                  title="Boarding House Map"
                  src={`https://www.google.com/maps?q=${encodeURIComponent(`${boardingHouse.address}, ${boardingHouse.city}`)}&output=embed`}
                  className="w-full h-72"
                  loading="lazy"
                />
              </div>
            </div>

            {/* Reviews */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Reviews ({displayedReviews.length})
              </h2>
              {reviews.length === 0 && sampleReview && (
                <p className="text-sm text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 mb-4">
                  Showing a sample review preview for this room.
                </p>
              )}
              {displayedReviews.length > 0 ? (
                <div className="space-y-6">
                  {displayedReviews.map((review) => (
                    <div key={review.id} className="bg-white rounded-xl p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-gray-900">
                              {getReviewDisplayName(review.stayMonth, review.stayYear.toString())}
                            </span>
                            {review.verifiedTenant && (
                              <span className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                                <Shield className="w-3 h-3" /> Verified Tenant
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500">Stayed: {review.stayMonth} {review.stayYear}</p>
                          <p className="text-sm text-gray-500">Location: {review.stayLocation}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-4 h-4 ${i < review.overallRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-700">{review.writtenReview}</p>
                      
                      {review.photos.length > 0 && (
                        <div className="flex gap-2 mt-4">
                          {review.photos.slice(0, 3).map((photo, i) => (
                            <div key={i} className="w-20 h-20 rounded-lg overflow-hidden">
                              <img src={photo} alt="" className="w-full h-full object-cover" />
                            </div>
                          ))}
                        </div>
                      )}

                      {review.landlordResponse && (
                        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                          <p className="text-sm font-medium text-gray-700">Landlord Response:</p>
                          <p className="text-sm text-gray-600">{review.landlordResponse}</p>
                        </div>
                      )}

                      <div className="mt-4 pt-4 border-t border-gray-100">
                        <button
                          type="button"
                          onClick={() => setSelectedReviewId(review.id)}
                          className="inline-flex items-center gap-2 text-sm text-blue-700 hover:text-blue-800"
                        >
                          <Eye className="w-4 h-4" /> View Category Review
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No reviews yet for this room.</p>
              )}
            </div>
          </div>

          {/* Booking Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <span className="text-3xl font-bold text-gray-900">{formatCurrency(room.pricePerMonth)}</span>
                  <span className="text-gray-600"> / month</span>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold">{room.rating}</span>
                </div>
              </div>

              {reservationSuccessMessage && (
                <p className="text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2 mb-4">
                  {reservationSuccessMessage}
                </p>
              )}

              {!room.isAvailable ? (
                <div className="text-center py-4">
                  <p className="text-red-600 font-medium">This room is currently unavailable</p>
                </div>
              ) : !user ? (
                <div className="text-center">
                  <p className="text-gray-600 mb-4">Login as a parent or student to book this room</p>
                  <Link to="/login" className="w-full py-3 px-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 inline-block">
                    Login to Book
                  </Link>
                </div>
              ) : !['parent', 'student'].includes(user.role) ? (
                <div className="text-center">
                  <p className="text-gray-600 mb-4">Only parents or students can book rooms</p>
                  <p className="text-sm text-gray-500">Use a parent or student account to reserve this listing</p>
                </div>
              ) : !showBookingForm && !showReserveForm ? (
                <div className="space-y-2">
                  <button
                    onClick={() => {
                      setShowBookingForm(true);
                      setShowReserveForm(false);
                      setBookingError('');
                    }}
                    disabled={hasOpenBooking}
                    className="w-full py-3 px-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Book Room
                  </button>
                  {hasOpenBooking && (
                    <p className="text-xs text-yellow-700 bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2">
                      You already have an ongoing booking, but you can still reserve another room.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setShowReserveForm(true);
                      setShowBookingForm(false);
                      setBookingError('');
                    }}
                    className="w-full py-3 px-4 border border-gray-900 text-gray-900 rounded-xl font-semibold hover:bg-gray-50"
                  >
                    Reserve Room
                  </button>
                </div>
              ) : (
                <form onSubmit={handleBooking} className="space-y-4">
                  {user.role === 'parent' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Assign Student</label>
                      <select
                        required
                        value={bookingData.studentId}
                        onChange={(e) => setBookingData({ ...bookingData, studentId: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900"
                      >
                        <option value="">Select student</option>
                        {linkedStudents.map((student) => (
                          <option key={student.id} value={student.id}>
                            {student.firstName} {student.lastName}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  {user.role === 'student' && (
                    <p className="text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                      Booking as student account: {user.firstName} {user.lastName}
                    </p>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Move-in Date</label>
                    <input type="date" required value={bookingData.moveInDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setBookingData({ ...bookingData, moveInDate: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900" />
                  </div>
                  
                  <div className="border-t border-gray-200 pt-4 space-y-2">
                    <div className="flex justify-between text-gray-600">
                      <span>Reservation fee</span>
                      <span>{formatCurrency(RESERVATION_FEE)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Monthly rent</span>
                      <span>{formatCurrency(room.pricePerMonth)}</span>
                    </div>
                    <div className="flex justify-between font-semibold text-gray-900 pt-2 border-t">
                      <span>Due now</span>
                      <span>{formatCurrency(RESERVATION_FEE)}</span>
                    </div>
                  </div>

                  {showReserveForm && (
                    <div className="border border-blue-200 bg-blue-50 rounded-xl p-3 space-y-3">
                      <p className="text-sm font-medium text-blue-900">Reservation Payment</p>
                      <select
                        value={reservationPaymentMethod}
                        onChange={(e) => setReservationPaymentMethod(e.target.value as 'gcash' | 'card' | 'bank_transfer')}
                        className="w-full px-3 py-2 border border-blue-200 rounded-lg text-sm"
                      >
                        <option value="gcash">GCash</option>
                        <option value="card">Debit/Credit Card</option>
                        <option value="bank_transfer">Bank Transfer</option>
                      </select>
                      <input
                        type="text"
                        value={reservationPaymentReference}
                        onChange={(e) => setReservationPaymentReference(e.target.value)}
                        placeholder="Payment reference / transaction ID"
                        className="w-full px-3 py-2 border border-blue-200 rounded-lg text-sm"
                      />
                      <p className="text-xs text-blue-700">
                        After payment, reservation remains active for 6 hours from confirmation time.
                      </p>
                    </div>
                  )}

                  <button type="submit" disabled={isBooking}
                    className="w-full py-3 px-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 disabled:opacity-50">
                    {isBooking ? 'Processing...' : (showReserveForm ? 'Confirm Reservation' : 'Confirm Booking')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowBookingForm(false);
                      setShowReserveForm(false);
                    }}
                    className="w-full py-2 px-4 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  {bookingError && (
                    <p className="text-sm text-red-600">{bookingError}</p>
                  )}
                </form>
              )}

              <p className="text-center text-sm text-gray-500 mt-4">
                You won't be charged until the landlord confirms
              </p>

              <div className="mt-6 pt-4 border-t border-gray-200">
                <h3 className="text-sm font-bold text-gray-900 mb-3">Renter Review Summary</h3>
                <p className="text-xs text-gray-500 mb-3">Category averages from {reviewCountForSummary} renter review(s)</p>

                <div className="space-y-3">
                  {(Object.keys(categoryLabels) as Array<keyof typeof categoryLabels>).map((key) => {
                    const rating = averageCategoryRatings[key];
                    return (
                      <button
                        type="button"
                        key={key}
                        onClick={() => setSelectedSummaryCategory(key)}
                        className="w-full text-left p-2 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-blue-700 font-medium">{categoryLabels[key]}</span>
                          <span className="text-xs font-medium text-gray-700">{rating.toFixed(1)} / 5</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-3.5 h-3.5 ${star <= Math.round(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                            />
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {selectedReview && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4 py-6 overflow-y-auto">
          <div className="bg-white max-w-3xl w-full rounded-2xl shadow-xl p-6 max-h-full overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Review Details</h3>
                <p className="text-sm text-gray-600">Category ratings based on student input.</p>
              </div>
              <button type="button" onClick={() => setSelectedReviewId(null)} className="text-gray-500 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-6">
              <p className="text-sm text-gray-500 mb-2">Overall Rating</p>
              <div className="flex items-center gap-2 mb-2">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-5 h-5 ${i < Math.round(averageOverallRating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                ))}
                <span className="text-sm font-medium text-gray-700">{averageOverallRating.toFixed(1)} / 5</span>
              </div>
              <p className="text-xs text-gray-500 mb-2">Average rating from {reviewCountForSummary} renter review(s)</p>
              <p className="text-sm text-gray-700">{selectedReview.writtenReview}</p>
            </div>

            <div className="space-y-4 mb-6">
              {categorySections.map((section) => {
                const averageSectionRating = getSectionAverageRating(selectedReview, section.keys);
                return (
                  <div key={section.title} className="border border-gray-100 rounded-lg p-4">
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-sm font-semibold text-gray-900">{section.title}</p>
                      <span className="text-sm font-medium text-gray-700">{averageSectionRating.toFixed(1)} / 5</span>
                    </div>
                    <div className="flex items-center gap-1 mb-3">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={`${section.title}-${star}`}
                          className={`w-4 h-4 ${star <= Math.round(averageSectionRating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                        />
                      ))}
                    </div>
                    <div className="space-y-3">
                      {section.keys.map((key) => (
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
                  {selectedReview.photos.map((photo, i) => (
                    <div key={`${photo}-${i}`} className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                      <img src={photo} alt={`Review ${i + 1}`} className="w-full h-full object-cover" />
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

      {selectedSummaryCategory && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4 py-6 overflow-y-auto">
          <div className="bg-white max-w-3xl w-full rounded-2xl shadow-xl p-6 max-h-full overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{selectedSummaryCategoryLabel} Reviews</h3>
                <p className="text-sm text-gray-600">Ratings and comments from renters for this category.</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSummaryCategory(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {displayedReviews.map((review) => {
                const categoryKey = selectedSummaryCategory;
                const categoryRating = review.categoryRatings[categoryKey];
                const categoryComment = getCategoryCommentFromAnyReview(review, categoryKey);

                return (
                  <div key={`summary-${review.id}`} className="border border-gray-100 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {getReviewDisplayName(review.stayMonth, review.stayYear.toString())}
                        </p>
                        <p className="text-xs text-gray-500">Location: {review.stayLocation}</p>
                      </div>
                      <span className="text-xs font-medium text-gray-700">{categoryRating.toFixed(1)} / 5</span>
                    </div>

                    <div className="flex items-center gap-1 mb-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={`${review.id}-${star}`}
                          className={`w-4 h-4 ${star <= Math.round(categoryRating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                        />
                      ))}
                    </div>

                    <p className="text-sm text-gray-700">{categoryComment}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomDetail;
