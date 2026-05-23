// Parent Dashboard
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, useAppData } from '../../context';
import { Building2, Calendar, CreditCard, Users, Bell, Plus, MapPin, Eye } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/helpers';

type ParentDashboardTab = 'dashboard' | 'paymentHistory';

const getNextDueDate = (moveInDate: string): Date => {
  const today = new Date();
  const moveIn = new Date(moveInDate);
  const dueDay = moveIn.getDate();

  const thisMonthDue = new Date(today.getFullYear(), today.getMonth(), dueDay);
  if (thisMonthDue >= new Date(today.getFullYear(), today.getMonth(), today.getDate())) {
    return thisMonthDue;
  }

  return new Date(today.getFullYear(), today.getMonth() + 1, dueDay);
};

const getDueStatus = (dueDate: Date): { label: string; className: string } => {
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const startOfDue = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate());
  const msDiff = startOfDue.getTime() - startOfToday.getTime();
  const daysDiff = Math.ceil(msDiff / (1000 * 60 * 60 * 24));

  if (daysDiff < 0) {
    return {
      label: `Overdue by ${Math.abs(daysDiff)} day${Math.abs(daysDiff) > 1 ? 's' : ''}`,
      className: 'bg-red-100 text-red-700',
    };
  }

  if (daysDiff <= 3) {
    return {
      label: `Due in ${daysDiff} day${daysDiff !== 1 ? 's' : ''}`,
      className: 'bg-yellow-100 text-yellow-700',
    };
  }

  return {
    label: `Due in ${daysDiff} days`,
    className: 'bg-green-100 text-green-700',
  };
};

const ParentDashboard = () => {
  const { user, getStudents } = useAuth();
  const { getBookingsByParent, getBoardingHouse, getRoom, completeBooking } = useAppData();
  const [activeTab, setActiveTab] = useState<ParentDashboardTab>('dashboard');
  const [linkedStudents, setLinkedStudents] = useState<any[]>([]);

  // Load linked students data
  useEffect(() => {
    const loadStudentsData = async () => {
      if (user && user.role === 'parent') {
        const parentUser = user as any;
        if (parentUser.linkedStudentIds && parentUser.linkedStudentIds.length > 0) {
          const students = await getStudents();
          const linked = students.filter(s => parentUser.linkedStudentIds?.includes(s.id));
          setLinkedStudents(linked);
        }
      }
    };
    loadStudentsData();
  }, [user, getStudents]);

  if (!user || user.role !== 'parent') {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-4">Please login as a parent to access this page.</p>
          <Link to="/login" className="text-gray-900 font-semibold hover:underline">Go to Login</Link>
        </div>
      </div>
    );
  }

  const parentUser = user as any;
  const bookings = getBookingsByParent(user.id);
  const activeBookings = bookings.filter((booking) => booking.status === 'active');
  // linkedStudents is now loaded via useEffect
  const paymentTrackedBookings = bookings.filter(b => b.status === 'active' || b.status === 'confirmed');
  const hasActiveBooking = bookings.some((b) => ['pending', 'confirmed', 'active'].includes(b.status));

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
        id: 'sample-payment-parent-1',
        source: 'Greenfield Residences',
        type: 'Reservation Payment',
        amount: 7000,
        status: 'Paid',
        paidAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        reference: 'TX-PARENT-SAMPLE-201',
        reservationExpiresAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'sample-payment-parent-2',
        source: 'Northview Boarding House',
        type: 'Booking Payment',
        amount: 8500,
        status: 'Paid',
        paidAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        reference: 'TX-PARENT-SAMPLE-202',
        reservationExpiresAt: undefined,
      },
    ];

    return [...realEntries, ...sampleEntries].sort(
      (a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime()
    );
  }, [bookings, getBoardingHouse]);

  const handleLeaveBooking = (bookingId: string) => {
    if (window.confirm('Confirm move-out and leave this booking?')) {
      completeBooking(bookingId);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Welcome, {user.firstName}!</h1>
            <p className="text-gray-600">Track linked students, stays, and payments</p>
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
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-600" />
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
                <Building2 className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Stays</p>
                <p className="text-2xl font-bold text-gray-900">{bookings.filter(b => b.status === 'active').length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Linked Students</p>
                <p className="text-2xl font-bold text-gray-900">{linkedStudents.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Spent</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(bookings.reduce((sum, b) => sum + b.reservationFee, 0))}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Bookings List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-bold text-gray-900">Currently Staying</h2>
              </div>
              {activeBookings.length === 0 ? (
                <div className="p-6 space-y-4">
                  <p className="text-sm text-gray-500">No active stay right now for your linked students.</p>
                  <div className="border border-dashed border-gray-300 rounded-xl p-4 bg-gray-50">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 bg-blue-100 px-2 py-1 rounded-full inline-block mb-2">Sample Stay</p>
                        <h3 className="font-semibold text-gray-900">Greenfield Residences</h3>
                        <p className="text-sm text-gray-600">Room 106 • Cebu City</p>
                        <p className="text-sm text-gray-500 mt-1">June 5, 2026 - May 30, 2027</p>
                      </div>
                      <button
                        type="button"
                        className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg text-sm cursor-not-allowed"
                        disabled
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
                            onClick={() => handleLeaveBooking(booking.id)}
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

            <div className="bg-white rounded-xl shadow-sm">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900">Your Stays</h2>
                {hasActiveBooking ? (
                  <button
                    type="button"
                    disabled
                    className="flex items-center gap-2 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg cursor-not-allowed"
                    title="You already have an active/pending booking"
                  >
                    <Plus className="w-4 h-4" /> New Booking
                  </button>
                ) : (
                  <Link to="/" className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800">
                    <Plus className="w-4 h-4" /> New Booking
                  </Link>
                )}
              </div>
              {hasActiveBooking && (
                <div className="px-6 pt-4 text-sm text-yellow-700">
                  You already have an active, pending, or confirmed booking. Complete your current stay before booking another room.
                </div>
              )}
              <div className="divide-y divide-gray-100">
                {bookings.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <Building2 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No bookings yet. Start searching for a boarding house!</p>
                  </div>
                ) : (
                  bookings.map((booking) => {
                    const bh = getBoardingHouse(booking.boardingHouseId);
                    const room = getRoom(booking.roomId);
                    return (
                      <div key={booking.id} className="p-6">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-sm font-mono text-gray-500">{booking.id}</span>
                              <span className={`px-2 py-1 text-xs rounded-full ${
                                booking.status === 'active' ? 'bg-green-100 text-green-700' :
                                booking.status === 'completed' ? 'bg-gray-100 text-gray-700' :
                                booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                'bg-blue-100 text-blue-700'
                              }`}>
                                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                              </span>
                            </div>
                            <h3 className="font-semibold text-gray-900">{bh?.name || 'Boarding House'}</h3>
                            <p className="text-sm text-gray-600">Room {room?.roomNumber}</p>
                            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" /> {bh?.city}
                              </span>
                              <span>{formatDate(booking.moveInDate)} - {formatDate(booking.moveOutDate)}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-gray-900">{formatCurrency(booking.monthlyRent)}/mo</p>
                            <Link to={`/room/${booking.roomId}`} className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1 justify-end mt-2">
                              <Eye className="w-4 h-4" /> View
                            </Link>
                            {booking.status === 'active' && (
                              <button
                                type="button"
                                onClick={() => handleLeaveBooking(booking.id)}
                                className="text-sm text-red-600 hover:text-red-700 font-medium mt-2"
                              >
                                Move Out
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-bold text-gray-900">Linked Students</h2>
              </div>
              {linkedStudents.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No linked students yet. Link a student to get started.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {linkedStudents.map((student) => (
                    <div key={student.id} className="p-6">
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                          <span className="font-semibold text-gray-600">
                            {student.firstName.charAt(0)}{student.lastName.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                          <p className="text-sm text-gray-600">{student.email}</p>
                        </div>
                        {student.identityVerificationStatus === 'verified' && (
                          <span className="ml-auto text-green-600 text-xs font-medium">Verified</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Collaborators */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-gray-900">Collaborators</h2>
                <Link to="/link-student" className="text-sm text-gray-600 hover:text-gray-900">+ Add</Link>
              </div>
              {linkedStudents.length === 0 ? (
                <div className="text-center py-4">
                  <Users className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm text-gray-500">No collaborators yet</p>
                  <Link to="/link-student" className="text-sm text-gray-900 font-semibold hover:underline">Link a student</Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {linkedStudents.map((student) => (
                    <div key={student.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                        <span className="font-semibold text-gray-600">
                          {student.firstName.charAt(0)}{student.lastName.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                        <p className="text-xs text-gray-500">{student.email}</p>
                      </div>
                      {student.identityVerificationStatus === 'verified' && (
                        <span className="ml-auto text-green-600 text-xs font-medium">Verified</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-2">
                <Link to="/" className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                  <Building2 className="w-5 h-5 text-gray-500" />
                  <span className="text-gray-700">Browse Boarding Houses</span>
                </Link>
                <Link to="/link-student" className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                  <Users className="w-5 h-5 text-gray-500" />
                  <span className="text-gray-700">Link Collaborator Account</span>
                </Link>
              </div>
            </div>

            {/* Payment Monitoring */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Payment Monitoring</h2>
                <Bell className="w-5 h-5 text-gray-400" />
              </div>

              {paymentTrackedBookings.length === 0 ? (
                <p className="text-sm text-gray-500">No active payment schedules yet.</p>
              ) : (
                <div className="space-y-3">
                  {paymentTrackedBookings.map((booking) => {
                    const bh = getBoardingHouse(booking.boardingHouseId);
                    const nextDueDate = getNextDueDate(booking.moveInDate);
                    const dueStatus = getDueStatus(nextDueDate);

                    return (
                      <div key={booking.id} className="p-3 bg-gray-50 rounded-lg">
                        <p className="font-medium text-gray-900 text-sm">{bh?.name || 'Boarding House'}</p>
                        <p className="text-xs text-gray-600">Due Date: {formatDate(nextDueDate.toISOString())}</p>
                        <p className="text-xs text-gray-600 mb-2">Amount Due: {formatCurrency(booking.monthlyRent)}</p>
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${dueStatus.className}`}>
                          {dueStatus.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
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
    </div>
  );
};

export default ParentDashboard;
