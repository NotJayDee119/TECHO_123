import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, useAppData } from '../../context';
import { 
  Users, Building2, DoorOpen, FileText, 
  TrendingUp, DollarSign, Star, CheckCircle,
  ArrowLeft, Calendar, Clock
} from 'lucide-react';

export default function AdminStatistics() {
  const { user, getStudents, getLandlords, getParents } = useAuth();
  const { 
    boardingHouses, 
    rooms, 
    bookings, 
    reviews, 
    rewards,
    payments
  } = useAppData();

  const [students, setStudents] = useState<any[]>([]);
  const [landlords, setLandlords] = useState<any[]>([]);
  const [parents, setParents] = useState<any[]>([]);

  useEffect(() => {
    const loadUsers = async () => {
      const [studentsData, landlordsData, parentsData] = await Promise.all([
        getStudents(),
        getLandlords(),
        getParents()
      ]);
      setStudents(studentsData);
      setLandlords(landlordsData);
      setParents(parentsData);
    };
    loadUsers();
  }, [getStudents, getLandlords, getParents]);

  const stats = useMemo(() => {
    const totalUsers = students.length + landlords.length + parents.length;
    const verifiedStudents = students.filter((s: any) => s.isVerified).length;
    const verifiedLandlords = landlords.filter((l: any) => l.isVerified).length;

    const activeBookings = bookings.filter(b => b.status === 'active').length;
    const completedBookings = bookings.filter(b => b.status === 'completed').length;
    const pendingBookings = bookings.filter(b => b.status === 'pending').length;

    const publishedReviews = reviews.filter(r => r.status === 'published').length;
    const pendingReviews = reviews.filter(r => r.status === 'pending').length;
    const flaggedReviews = reviews.filter(r => r.status === 'flagged').length;

    const totalRevenue = payments
      .filter(p => p.status === 'paid')
      .reduce((sum, p) => sum + p.amount, 0);

    const totalRewards = rewards
      .filter(r => r.status === 'released')
      .reduce((sum, r) => sum + r.amount, 0);

    const availableRooms = rooms.filter(r => r.isAvailable).length;
    const occupiedRooms = rooms.filter(r => !r.isAvailable).length;

    const averageRating = boardingHouses.length > 0
      ? boardingHouses.reduce((sum, bh) => sum + bh.rating, 0) / boardingHouses.length
      : 0;

    return {
      users: {
        total: totalUsers,
        students: students.length,
        landlords: landlords.length,
        parents: parents.length,
        verifiedStudents,
        verifiedLandlords,
      },
      properties: {
        total: boardingHouses.length,
        totalRooms: rooms.length,
        availableRooms,
        occupiedRooms,
        occupancyRate: rooms.length > 0 ? (occupiedRooms / rooms.length) * 100 : 0,
      },
      bookings: {
        total: bookings.length,
        active: activeBookings,
        completed: completedBookings,
        pending: pendingBookings,
      },
      reviews: {
        total: reviews.length,
        published: publishedReviews,
        pending: pendingReviews,
        flagged: flaggedReviews,
        averageRating,
      },
      financial: {
        totalRevenue,
        totalRewards,
        netRevenue: totalRevenue - totalRewards,
      },
    };
  }, [boardingHouses, rooms, bookings, reviews, rewards, payments, students, landlords, parents]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <Link to="/login" className="text-blue-500 hover:text-blue-600 font-semibold">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const StatCard = ({ 
    icon: Icon, 
    title, 
    value, 
    subtitle, 
    color = 'blue',
    trend 
  }: { 
    icon: any; 
    title: string; 
    value: string | number; 
    subtitle?: string; 
    color?: string;
    trend?: string;
  }) => (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg bg-${color}-100`}>
          <Icon className={`w-6 h-6 text-${color}-600`} />
        </div>
        {trend && (
          <span className="text-sm text-green-600 flex items-center gap-1">
            <TrendingUp className="w-4 h-4" />
            {trend}
          </span>
        )}
      </div>
      <h3 className="text-gray-600 text-sm font-medium mb-1">{title}</h3>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
      {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <Link 
            to="/dashboard/admin" 
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Platform Statistics</h1>
              <p className="text-gray-600 mt-1">Overview of platform performance and metrics</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4" />
              Last updated: {new Date().toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* User Statistics */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">User Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              icon={Users}
              title="Total Users"
              value={stats.users.total}
              color="blue"
            />
            <StatCard
              icon={Users}
              title="Students"
              value={stats.users.students}
              subtitle={`${stats.users.verifiedStudents} verified`}
              color="green"
            />
            <StatCard
              icon={Building2}
              title="Landlords"
              value={stats.users.landlords}
              subtitle={`${stats.users.verifiedLandlords} verified`}
              color="purple"
            />
            <StatCard
              icon={Users}
              title="Parents"
              value={stats.users.parents}
              color="indigo"
            />
          </div>
        </div>

        {/* Property Statistics */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Property Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              icon={Building2}
              title="Total Properties"
              value={stats.properties.total}
              color="blue"
            />
            <StatCard
              icon={DoorOpen}
              title="Total Rooms"
              value={stats.properties.totalRooms}
              color="cyan"
            />
            <StatCard
              icon={CheckCircle}
              title="Available Rooms"
              value={stats.properties.availableRooms}
              color="green"
            />
            <StatCard
              icon={TrendingUp}
              title="Occupancy Rate"
              value={`${stats.properties.occupancyRate.toFixed(1)}%`}
              color="orange"
            />
          </div>
        </div>

        {/* Booking Statistics */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Booking Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              icon={FileText}
              title="Total Bookings"
              value={stats.bookings.total}
              color="blue"
            />
            <StatCard
              icon={CheckCircle}
              title="Active Bookings"
              value={stats.bookings.active}
              color="green"
            />
            <StatCard
              icon={Calendar}
              title="Completed"
              value={stats.bookings.completed}
              color="gray"
            />
            <StatCard
              icon={Clock}
              title="Pending"
              value={stats.bookings.pending}
              color="yellow"
            />
          </div>
        </div>

        {/* Review Statistics */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Review Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              icon={Star}
              title="Total Reviews"
              value={stats.reviews.total}
              color="blue"
            />
            <StatCard
              icon={CheckCircle}
              title="Published"
              value={stats.reviews.published}
              color="green"
            />
            <StatCard
              icon={Clock}
              title="Pending"
              value={stats.reviews.pending}
              color="yellow"
            />
            <StatCard
              icon={Star}
              title="Average Rating"
              value={stats.reviews.averageRating.toFixed(1)}
              subtitle="out of 5.0"
              color="orange"
            />
          </div>
        </div>

        {/* Financial Statistics */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Financial Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard
              icon={DollarSign}
              title="Total Revenue"
              value={`₱${stats.financial.totalRevenue.toLocaleString()}`}
              color="green"
            />
            <StatCard
              icon={DollarSign}
              title="Total Rewards Paid"
              value={`₱${stats.financial.totalRewards.toLocaleString()}`}
              color="red"
            />
            <StatCard
              icon={TrendingUp}
              title="Net Revenue"
              value={`₱${stats.financial.netRevenue.toLocaleString()}`}
              color="blue"
            />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/dashboard/admin/documents"
              className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <FileText className="w-5 h-5 text-blue-600" />
              <div>
                <p className="font-medium text-gray-900">Document Verification</p>
                <p className="text-sm text-gray-600">Review pending documents</p>
              </div>
            </Link>
            <Link
              to="/dashboard/admin/students"
              className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Users className="w-5 h-5 text-green-600" />
              <div>
                <p className="font-medium text-gray-900">Manage Students</p>
                <p className="text-sm text-gray-600">View all students</p>
              </div>
            </Link>
            <Link
              to="/dashboard/admin/landlords"
              className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Building2 className="w-5 h-5 text-purple-600" />
              <div>
                <p className="font-medium text-gray-900">Manage Landlords</p>
                <p className="text-sm text-gray-600">View all landlords</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
