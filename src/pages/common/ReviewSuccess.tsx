// Review Success Page
import { Link } from 'react-router-dom';
import { CheckCircle, Gift, Clock, Shield } from 'lucide-react';

const ReviewSuccess = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center pt-20 px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          {/* Success Icon */}
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">Thank You!</h1>
          <p className="text-gray-600 mb-8">
            Your review has been submitted successfully and is now pending verification.
          </p>

          {/* Status Steps */}
          <div className="space-y-4 mb-8 text-left">
            <div className="flex gap-4 p-4 bg-green-50 rounded-xl">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="font-medium text-green-800">Review Submitted</p>
                <p className="text-sm text-green-700">Your review has been received</p>
              </div>
            </div>

            <div className="flex gap-4 p-4 bg-yellow-50 rounded-xl">
              <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="font-medium text-yellow-800">Under Review</p>
                <p className="text-sm text-yellow-700">The landlord has 48 hours to flag (if needed)</p>
              </div>
            </div>

            <div className="flex gap-4 p-4 bg-gray-50 rounded-xl">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                <Shield className="w-5 h-5 text-gray-500" />
              </div>
              <div>
                <p className="font-medium text-gray-700">Published with Verified Badge</p>
                <p className="text-sm text-gray-500">Your review will go live with a "Verified Tenant" badge</p>
              </div>
            </div>

            <div className="flex gap-4 p-4 bg-gray-50 rounded-xl">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                <Gift className="w-5 h-5 text-gray-500" />
              </div>
              <div>
                <p className="font-medium text-gray-700">Receive Your Reward</p>
                <p className="text-sm text-gray-500">A PHP 30 coupon code will be sent after approval</p>
              </div>
            </div>
          </div>

          {/* Reward Info */}
          <div className="bg-gradient-to-r from-orange-50 to-yellow-50 border border-orange-200 rounded-xl p-6 mb-8">
            <Gift className="w-10 h-10 text-orange-500 mx-auto mb-2" />
            <h3 className="font-bold text-orange-800 mb-1">PHP 30 Coupon Reward</h3>
            <p className="text-sm text-orange-700">
              You'll receive your coupon code once your review is approved and published!
            </p>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <Link to="/dashboard/student"
              className="w-full py-3 px-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 inline-block">
              Back to Dashboard
            </Link>
            <Link to="/"
              className="w-full py-3 px-4 bg-gray-100 text-gray-900 rounded-xl font-semibold hover:bg-gray-200 inline-block">
              Browse More Properties
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewSuccess;
