// Move-In Confirmation Page
import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth, useAppData } from '../../context';
import { CheckCircle, QrCode, Building2, Calendar, MapPin, Camera, AlertCircle } from 'lucide-react';
import { formatDate } from '../../utils/helpers';

const MoveInConfirmation = () => {
  const { bookingId } = useParams();
  const { user } = useAuth();
  const { getBooking, getBoardingHouse, getRoom, confirmMoveIn, getMoveInVerification } = useAppData();

  const booking = getBooking(bookingId || '');
  const boardingHouse = booking ? getBoardingHouse(booking.boardingHouseId) : null;
  const room = booking ? getRoom(booking.roomId) : null;
  const existingVerification = booking ? getMoveInVerification(booking.id) : null;

  const [formData, setFormData] = useState({
    confirmedDate: new Date().toISOString().split('T')[0],
    roomNumber: room?.roomNumber || '',
    boardingHouseName: boardingHouse?.name || '',
    verificationMethod: '' as 'photo' | 'qr_code' | 'landlord_confirmation' | '',
    verificationPhoto: null as string | null,
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!user || user.role !== 'student') {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-4">Only students can confirm move-in.</p>
          <Link to="/login" className="text-gray-900 font-semibold hover:underline">Go to Login</Link>
        </div>
      </div>
    );
  }

  if (!booking || !boardingHouse || !room) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Booking Not Found</h2>
          <Link to="/dashboard/student" className="text-gray-900 font-semibold hover:underline">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  if (existingVerification?.isVerified) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center pt-20 px-4">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Already Confirmed!</h2>
            <p className="text-gray-600 mb-6">
              Your move-in was confirmed on {formatDate(existingVerification.createdAt)}.
            </p>
            <Link to="/dashboard/student"
              className="w-full py-3 px-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 inline-block">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, verificationPhoto: reader.result as string, verificationMethod: 'photo' });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.confirmedDate) {
      setError('Please enter your move-in date');
      return;
    }
    if (!formData.roomNumber) {
      setError('Please enter your room number');
      return;
    }
    if (!formData.boardingHouseName) {
      setError('Please enter the boarding house name');
      return;
    }

    setIsSubmitting(true);

    confirmMoveIn({
      bookingId: booking.id,
      studentId: user.id,
      confirmedDate: formData.confirmedDate,
      roomNumber: formData.roomNumber,
      boardingHouseName: formData.boardingHouseName,
      verificationMethod: formData.verificationMethod || undefined,
      verificationPhoto: formData.verificationPhoto || undefined,
    });

    setSuccess(true);
    setIsSubmitting(false);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center pt-20 px-4">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Move-In Confirmed!</h2>
            <p className="text-gray-600 mb-6">
              Your move-in at {boardingHouse.name} has been verified. Enjoy your stay!
            </p>
            <div className="bg-blue-50 rounded-xl p-4 mb-6 text-left">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> After your stay ends, you'll receive a review invitation 
                to share your experience and earn PHP 30!
              </p>
            </div>
            <Link to="/dashboard/student"
              className="w-full py-3 px-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 inline-block">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pt-20">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Confirm Your Move-In</h1>
            <p className="text-gray-600">Verify that you've arrived at your boarding house</p>
          </div>

          {/* Booking Info */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <div className="flex gap-4">
              <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
                <img src={boardingHouse.photos[0]} alt="" className="w-full h-full object-cover" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{boardingHouse.name}</h2>
                <p className="text-gray-600">Room {room.roomNumber}</p>
                <div className="flex items-center gap-1 text-gray-500 mt-1">
                  <MapPin className="w-4 h-4" /> {boardingHouse.city}
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Booked: {formatDate(booking.moveInDate)} - {formatDate(booking.moveOutDate)}
                </p>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-3 text-red-700">
                <AlertCircle className="w-5 h-5" /><span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Required Fields */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Move-in Date <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type="date" required value={formData.confirmedDate}
                    onChange={(e) => setFormData({ ...formData, confirmedDate: e.target.value })}
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Room Number <span className="text-red-500">*</span>
                </label>
                <input type="text" required value={formData.roomNumber}
                  onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900"
                  placeholder={room.roomNumber} />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Boarding House Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type="text" required value={formData.boardingHouseName}
                    onChange={(e) => setFormData({ ...formData, boardingHouseName: e.target.value })}
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900"
                    placeholder={boardingHouse.name} />
                </div>
              </div>

              {/* Optional Verification */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Verification (Optional)
                </label>
                <p className="text-sm text-gray-500 mb-4">
                  Choose one method for additional verification:
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Photo Upload */}
                  <label className={`p-4 border-2 rounded-xl cursor-pointer transition-all text-center ${
                    formData.verificationMethod === 'photo' ? 'border-gray-900 bg-gray-50' : 'border-gray-200 hover:border-gray-300'
                  }`}>
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                    <Camera className="w-8 h-8 mx-auto mb-2 text-gray-500" />
                    <p className="font-medium text-gray-900">Upload Photo</p>
                    <p className="text-xs text-gray-500">Photo of your room</p>
                    {formData.verificationPhoto && (
                      <div className="mt-2">
                        <CheckCircle className="w-5 h-5 text-green-600 mx-auto" />
                      </div>
                    )}
                  </label>

                  {/* QR Code */}
                  <div
                    onClick={() => setFormData({ ...formData, verificationMethod: 'qr_code' })}
                    className={`p-4 border-2 rounded-xl cursor-pointer transition-all text-center ${
                      formData.verificationMethod === 'qr_code' ? 'border-gray-900 bg-gray-50' : 'border-gray-200 hover:border-gray-300'
                    }`}>
                    <QrCode className="w-8 h-8 mx-auto mb-2 text-gray-500" />
                    <p className="font-medium text-gray-900">Scan QR Code</p>
                    <p className="text-xs text-gray-500">From landlord</p>
                  </div>

                  {/* Landlord Confirm */}
                  <div
                    onClick={() => setFormData({ ...formData, verificationMethod: 'landlord_confirmation' })}
                    className={`p-4 border-2 rounded-xl cursor-pointer transition-all text-center ${
                      formData.verificationMethod === 'landlord_confirmation' ? 'border-gray-900 bg-gray-50' : 'border-gray-200 hover:border-gray-300'
                    }`}>
                    <Building2 className="w-8 h-8 mx-auto mb-2 text-gray-500" />
                    <p className="font-medium text-gray-900">Landlord</p>
                    <p className="text-xs text-gray-500">Ask to confirm</p>
                  </div>
                </div>
              </div>

              <button type="submit" disabled={isSubmitting}
                className="w-full py-3 px-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 disabled:opacity-50 flex items-center justify-center gap-2">
                <CheckCircle className="w-5 h-5" />
                {isSubmitting ? 'Confirming...' : 'Confirm Move-In'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MoveInConfirmation;
