// Booking Confirmation Page
import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth, useAppData } from '../../context';
import { CheckCircle, Calendar, MapPin, Building2, ArrowRight, Clock } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/helpers';

const BookingConfirmation = () => {
  const { bookingId } = useParams();
  const { getStudents } = useAuth();
  const { getBooking, getBoardingHouse, getRoom } = useAppData();
  const [student, setStudent] = useState<any>(null);

  const booking = getBooking(bookingId || '');
  const boardingHouse = booking ? getBoardingHouse(booking.boardingHouseId) : null;
  const room = booking ? getRoom(booking.roomId) : null;

  useEffect(() => {
    const loadStudent = async () => {
      if (booking) {
        const students = await getStudents();
        const foundStudent = students.find((s: any) => s.id === booking.studentId);
        setStudent(foundStudent);
      }
    };
    loadStudent();
  }, [booking, getStudents]);

  if (!booking || !boardingHouse || !room) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Booking Not Found</h2>
          <Link to="/" className="text-gray-900 font-semibold hover:underline">Back to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pt-20">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          {/* Success Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Booking Submitted!</h1>
            <p className="text-gray-600">
              Your booking request has been sent to the landlord for confirmation.
            </p>
          </div>

          {/* Booking Details Card */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
            <div className="flex items-center justify-between mb-6 pb-6 border-b border-gray-200">
              <div>
                <p className="text-sm text-gray-500">Booking ID</p>
                <p className="text-xl font-mono font-bold text-gray-900">{booking.id}</p>
              </div>
              <span className={`px-4 py-2 rounded-full text-sm font-medium ${
                booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {booking.status === 'pending' ? 'Awaiting Confirmation' : booking.status}
              </span>
            </div>

            {/* Property Info */}
            <div className="flex gap-6 mb-6">
              <div className="w-32 h-24 rounded-xl overflow-hidden flex-shrink-0">
                <img src={boardingHouse.photos[0]} alt="" className="w-full h-full object-cover" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{boardingHouse.name}</h2>
                <p className="text-gray-600">Room {room.roomNumber} • {room.type}</p>
                <div className="flex items-center gap-1 text-gray-500 mt-1">
                  <MapPin className="w-4 h-4" /> {boardingHouse.address}, {boardingHouse.city}
                </div>
              </div>
            </div>

            {/* Dates & Guest */}
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2 text-gray-600 mb-1">
                  <Calendar className="w-4 h-4" /> Move-in Date
                </div>
                <p className="font-semibold text-gray-900">{formatDate(booking.moveInDate)}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2 text-gray-600 mb-1">
                  <Calendar className="w-4 h-4" /> Move-out Date
                </div>
                <p className="font-semibold text-gray-900">{formatDate(booking.moveOutDate)}</p>
              </div>
            </div>

            {/* Student Info */}
            {student && (
              <div className="p-4 bg-blue-50 rounded-xl mb-6">
                <p className="text-sm text-blue-700 mb-1">Occupant (Student)</p>
                <p className="font-semibold text-blue-900">{student.firstName} {student.lastName}</p>
                <p className="text-sm text-blue-700">{student.email}</p>
              </div>
            )}

            {/* Payment Summary */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="font-semibold text-gray-900 mb-4">Payment Summary</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-gray-600">
                  <span>Reservation Fee (1 month advance)</span>
                  <span>{formatCurrency(booking.reservationFee)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Monthly Rent</span>
                  <span>{formatCurrency(booking.monthlyRent)}</span>
                </div>
                <div className="flex justify-between font-semibold text-lg text-gray-900 pt-4 border-t">
                  <span>Total Due</span>
                  <span>{formatCurrency(booking.reservationFee)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h3 className="font-bold text-gray-900 mb-4">What happens next?</h3>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Clock className="w-4 h-4 text-yellow-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Landlord Reviews</p>
                  <p className="text-sm text-gray-600">The landlord will review and confirm your booking within 24-48 hours.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Confirmation Notification</p>
                  <p className="text-sm text-gray-600">You and your child will receive a notification once confirmed.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Move-In Confirmation</p>
                  <p className="text-sm text-gray-600">Your child will confirm their move-in when they arrive at the property.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 mt-8">
            <Link to="/dashboard/parent"
              className="flex-1 py-3 px-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 text-center flex items-center justify-center gap-2">
              View Dashboard <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/"
              className="flex-1 py-3 px-4 bg-gray-100 text-gray-900 rounded-xl font-semibold hover:bg-gray-200 text-center">
              Continue Browsing
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmation;
