import { Link } from 'react-router-dom';
import { Star, ArrowLeft } from 'lucide-react';
import { useAuth, useAppData } from '../../context';
import { formatDate } from '../../utils/helpers';

const LandlordReviewsPage = () => {
  const { user } = useAuth();
  const { getBoardingHousesByLandlord, getReviewsByBoardingHouse } = useAppData();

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

  const properties = getBoardingHousesByLandlord(user.id);
  const reviews = properties.flatMap((property) =>
    getReviewsByBoardingHouse(property.id).map((review) => ({
      ...review,
      propertyName: property.name,
    }))
  );

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link to="/dashboard/landlord" className="inline-flex items-center gap-2 text-gray-700 hover:text-gray-900">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>

        <div className="flex items-center gap-3 mb-8">
          <Star className="w-8 h-8 text-purple-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Reviews</h1>
            <p className="text-gray-600">{reviews.length} total reviews</p>
          </div>
        </div>

        {reviews.length === 0 ? (
          <div className="bg-white rounded-xl p-8 shadow-sm text-center text-gray-600">
            No reviews yet.
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="bg-white rounded-xl p-5 shadow-sm">
                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-3 mb-2">
                  <div>
                    <p className="font-semibold text-gray-900">{review.propertyName}</p>
                    <p className="text-sm text-gray-500">{formatDate(review.createdAt)}</p>
                  </div>
                  <p className="text-sm font-medium text-gray-700">Rating: {review.overallRating}/5</p>
                </div>
                <p className="text-gray-700">{review.writtenReview}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LandlordReviewsPage;
