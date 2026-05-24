import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock, ArrowLeft } from 'lucide-react';
import { useAuth, useAppData } from '../../context';
import type { StudentUser } from '../../types';
import { formatDate, formatCurrency } from '../../utils/helpers';

const LandlordPendingPage = () => {
  const { user, getStudents } = useAuth();
  const { getBookingsByLandlord, getBoardingHouse, getRoom } = useAppData();
  const [students, setStudents] = useState<StudentUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStudents = async () => {
      const data = await getStudents();
      setStudents(data);
      setLoading(false);
    };
    loadStudents();
  }, [getStudents]);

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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-gray-300 border-t-gray-900 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const pendingBookings = getBookingsByLandlord(user.id).filter((booking) => booking.status === 'pending');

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
          <Clock className="w-8 h-8 text-yellow-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Pending Bookings</h1>
            <p className="text-gray-600">{pendingBookings.length} pending requests</p>
          </div>
        </div>

        {pendingBookings.length === 0 ? (
          <div className="bg-white rounded-xl p-8 shadow-sm text-center text-gray-600">
            No pending bookings.
          </div>
        ) : (
          <div className="space-y-4">
            {pendingBookings.map((booking) => {
              const student = students.find((item) => item.id === booking.studentId);
              const property = getBoardingHouse(booking.boardingHouseId);
              const room = getRoom(booking.roomId);

              return (
                <div key={booking.id} className="bg-white rounded-xl p-5 shadow-sm">
                  <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-3">
                    <div>
                      <p className="text-lg font-semibold text-gray-900">{student ? `${student.firstName} ${student.lastName}` : booking.studentId}</p>
                      <p className="text-gray-700">{property?.name || 'Unknown Property'} • Room {room?.roomNumber || '-'}</p>
                      <p className="text-sm text-gray-500">Move-in: {formatDate(booking.moveInDate)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Monthly Rent</p>
                      <p className="text-lg font-bold text-gray-900">{formatCurrency(booking.monthlyRent)}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default LandlordPendingPage;
