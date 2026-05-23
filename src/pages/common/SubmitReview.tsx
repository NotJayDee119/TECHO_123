// Submit Review Page
import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useAuth, useAppData } from '../../context';
import { Star, AlertCircle, CheckCircle, Camera, Shield, Lock } from 'lucide-react';
import { getWordCount, hasMinimumWords, sanitizeReviewText } from '../../utils/helpers';

const categoryLabels: Record<string, string> = {
  safety: 'Safety',
  cleanliness: 'Cleanliness',
  noiseLevel: 'Noise Level',
  internetQuality: 'Internet Quality',
  landlordBehavior: 'Landlord Behavior',
  security: 'Security (CCTV, locks)',
  maintenance: 'Maintenance',
  value: 'Value for Money',
};

const SubmitReview = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');
  const { user } = useAuth();
  const { validateReviewToken, getReviewToken, getBooking, getBoardingHouse, getRoom, submitReview } = useAppData();

  const [validationResult, setValidationResult] = useState<{ valid: boolean; error?: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    stayLocation: '',
    overallRating: 0,
    categoryRatings: {
      safety: 0,
      cleanliness: 0,
      noiseLevel: 0,
      internetQuality: 0,
      landlordBehavior: 0,
      security: 0,
      maintenance: 0,
      value: 0,
    },
    writtenReview: '',
    photos: [] as string[],
  });
  const [errors, setErrors] = useState<string[]>([]);

  const reviewToken = token ? getReviewToken(token) : null;
  const booking = reviewToken ? getBooking(reviewToken.bookingId) : null;
  const boardingHouse = booking ? getBoardingHouse(booking.boardingHouseId) : null;
  const room = booking ? getRoom(booking.roomId) : null;

  useEffect(() => {
    if (token) {
      const result = validateReviewToken(token);
      setValidationResult(result);
    } else {
      setValidationResult({ valid: false, error: 'No review token provided' });
    }
  }, [token, validateReviewToken]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFormData((prev) => ({
            ...prev,
            photos: [...prev.photos, reader.result as string],
          }));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removePhoto = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: string[] = [];

    if (!user || user.role !== 'student') {
      newErrors.push('Only verified student accounts can submit reviews');
    }

    if (reviewToken && user && reviewToken.studentId !== user.id) {
      newErrors.push('This review link does not belong to your account');
    }

    if (user && !user.isVerified) {
      newErrors.push('Please verify your account before submitting a review');
    }

    if (!formData.stayLocation.trim()) {
      newErrors.push('Please provide the location of your stay');
    }

    if (formData.overallRating === 0) {
      newErrors.push('Please provide an overall rating');
    }

    const unratedCategories = Object.entries(formData.categoryRatings)
      .filter(([_, value]) => value === 0)
      .map(([key]) => categoryLabels[key]);
    if (unratedCategories.length > 0) {
      newErrors.push(`Please rate all categories: ${unratedCategories.join(', ')}`);
    }

    if (!hasMinimumWords(formData.writtenReview, 30)) {
      newErrors.push(`Your review must be at least 30 words (currently ${getWordCount(formData.writtenReview)} words)`);
    }

    if (formData.photos.length === 0) {
      newErrors.push('Please upload at least one photo from your stay');
    }

    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors([]);
    setIsSubmitting(true);

    const sanitizedReview = sanitizeReviewText(formData.writtenReview);

    submitReview({
      token: token!,
      bookingId: booking!.id,
      studentId: user!.id,
      roomId: room!.id,
      boardingHouseId: boardingHouse!.id,
      stayLocation: formData.stayLocation.trim(),
      overallRating: formData.overallRating,
      categoryRatings: formData.categoryRatings,
      writtenReview: sanitizedReview,
      photos: formData.photos,
    });

    navigate('/review/success');
  };

  // Show error if token invalid
  if (validationResult && !validationResult.valid) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center pt-20 px-4">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Cannot Access Review</h2>
            <p className="text-gray-600 mb-6">{validationResult.error}</p>
            <Link to="/dashboard/student"
              className="w-full py-3 px-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 inline-block">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (!validationResult || !booking || !boardingHouse || !room) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-900 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pt-20">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Share Your Experience</h1>
            <p className="text-gray-600">Help future tenants make informed decisions</p>
          </div>

          {/* Property Info */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 flex gap-4">
            <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
              <img src={boardingHouse.photos[0]} alt="" className="w-full h-full object-cover" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{boardingHouse.name}</h2>
              <p className="text-gray-600">Room {room.roomNumber}</p>
              <div className="flex items-center gap-2 mt-2">
                <Shield className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-700 font-medium">Verified Stay • {booking.id}</span>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            {errors.length > 0 && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                <div className="flex items-center gap-2 text-red-700 mb-2">
                  <AlertCircle className="w-5 h-5" />
                  <span className="font-medium">Please fix the following:</span>
                </div>
                <ul className="list-disc list-inside text-sm text-red-600 space-y-1">
                  {errors.map((error, i) => (
                    <li key={i}>{error}</li>
                  ))}
                </ul>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Overall Rating */}
              <div>
                <label className="block text-lg font-semibold text-gray-900 mb-2">
                  Stay Location <span className="text-red-500">*</span>
                </label>
                <input
                  value={formData.stayLocation}
                  onChange={(e) => setFormData({ ...formData, stayLocation: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900"
                  placeholder="Example: Sampaloc, Manila"
                />
              </div>

              <div>
                <label className="block text-lg font-semibold text-gray-900 mb-4">
                  Overall Rating <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button key={rating} type="button"
                      onClick={() => setFormData({ ...formData, overallRating: rating })}
                      className="p-2 transition-transform hover:scale-110">
                      <Star className={`w-10 h-10 ${
                        rating <= formData.overallRating
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Category Ratings */}
              <div>
                <label className="block text-lg font-semibold text-gray-900 mb-4">
                  Category Ratings <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {Object.entries(categoryLabels).map(([key, label]) => (
                    <div key={key} className="flex items-center justify-between">
                      <span className="text-gray-700">{label}</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <button key={rating} type="button"
                            onClick={() => setFormData({
                              ...formData,
                              categoryRatings: { ...formData.categoryRatings, [key]: rating },
                            })}
                            className="p-1 transition-transform hover:scale-110">
                            <Star className={`w-6 h-6 ${
                              rating <= formData.categoryRatings[key as keyof typeof formData.categoryRatings]
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-gray-300'
                            }`} />
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Written Review */}
              <div>
                <label className="block text-lg font-semibold text-gray-900 mb-2">
                  Your Review <span className="text-red-500">*</span>
                </label>
                <p className="text-sm text-gray-500 mb-4">Minimum 30 words required</p>
                <textarea
                  value={formData.writtenReview}
                  onChange={(e) => setFormData({ ...formData, writtenReview: e.target.value })}
                  rows={6}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900"
                  placeholder="Share your experience living at this boarding house. What did you like? What could be improved? Would you recommend it to other students?"
                />
                <p className={`text-sm mt-2 ${
                  getWordCount(formData.writtenReview) >= 30 ? 'text-green-600' : 'text-gray-500'
                }`}>
                  {getWordCount(formData.writtenReview)} / 30 words minimum
                </p>
              </div>

              {/* Photo Upload */}
              <div>
                <label className="block text-lg font-semibold text-gray-900 mb-2">
                  Photos <span className="text-red-500">*</span>
                </label>
                <p className="text-sm text-gray-500 mb-4">Upload at least one photo from your stay</p>
                
                <div className="flex flex-wrap gap-4">
                  {formData.photos.map((photo, index) => (
                    <div key={index} className="relative w-24 h-24 rounded-xl overflow-hidden">
                      <img src={photo} alt="" className="w-full h-full object-cover" />
                      <button type="button" onClick={() => removePhoto(index)}
                        className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600">
                        ×
                      </button>
                    </div>
                  ))}
                  
                  <label className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-gray-400 transition-colors">
                    <Camera className="w-6 h-6 text-gray-400" />
                    <span className="text-xs text-gray-500 mt-1">Add Photo</span>
                    <input type="file" accept="image/*" multiple onChange={handlePhotoUpload} className="hidden" />
                  </label>
                </div>
                
                {formData.photos.length > 0 && (
                  <p className="text-sm text-green-600 mt-2 flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" />
                    {formData.photos.length} photo(s) uploaded
                  </p>
                )}
              </div>

              {/* Submit */}
              <div className="pt-4 border-t border-gray-200">
                <div className="bg-blue-50 rounded-xl p-4 mb-6">
                  <p className="text-sm text-blue-800">
                    <strong>Earn PHP 30!</strong> Submit your verified review and receive your reward after approval.
                  </p>
                </div>
                
                <button type="submit" disabled={isSubmitting}
                  className="w-full py-4 px-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 disabled:opacity-50 flex items-center justify-center gap-2 text-lg">
                  {isSubmitting ? 'Submitting...' : 'Submit Review'}
                </button>
                
                <p className="text-center text-sm text-gray-500 mt-4">
                  Your review will be published after verification (usually within 48 hours)
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubmitReview;
