import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect, lazy, Suspense } from 'react';
import type { ReactElement } from 'react';
import { AuthProvider, AppDataProvider, useAuth } from './context';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/common/Home';
import About from './pages/common/About';
import Contact from './pages/common/Contact';

// Lazy load auth pages
const Login = lazy(() => import('./pages/auth/Login'));
const RegisterParent = lazy(() => import('./pages/auth/RegisterParent'));
const RegisterStudent = lazy(() => import('./pages/auth/RegisterStudent'));
const RegisterLandlord = lazy(() => import('./pages/auth/RegisterLandlord'));
const AcceptParentInvitation = lazy(() => import('./pages/auth/AcceptParentInvitation'));
const AcceptStudentInvitation = lazy(() => import('./pages/auth/AcceptStudentInvitation'));

// Lazy load common pages
const HostAccess = lazy(() => import('./pages/common/HostAccess'));
const VerifyHostId = lazy(() => import('./pages/common/VerifyHostId'));
const RoomDetail = lazy(() => import('./pages/common/RoomDetail'));
const BookingConfirmation = lazy(() => import('./pages/common/BookingConfirmation'));
const MoveInConfirmation = lazy(() => import('./pages/common/MoveInConfirmation'));
const SubmitReview = lazy(() => import('./pages/common/SubmitReview'));
const ReviewSuccess = lazy(() => import('./pages/common/ReviewSuccess'));
const Profile = lazy(() => import('./pages/common/Profile'));
const ProfileEdit = lazy(() => import('./pages/common/ProfileEdit'));
const SearchRooms = lazy(() => import('./pages/common/SearchRooms'));

// Lazy load student pages
const LinkStudent = lazy(() => import('./pages/student/LinkStudent'));
const VerifyId = lazy(() => import('./pages/student/VerifyId'));
const StudentDashboard = lazy(() => import('./pages/student/StudentDashboard'));

// Lazy load parent pages
const ParentDashboard = lazy(() => import('./pages/parent/ParentDashboard'));

// Lazy load landlord pages
const LandlordDashboard = lazy(() => import('./pages/landlord/LandlordDashboard'));
const LandlordPropertiesPage = lazy(() => import('./pages/landlord/LandlordPropertiesPage'));
const LandlordPendingPage = lazy(() => import('./pages/landlord/LandlordPendingPage'));
const LandlordActiveTenantsPage = lazy(() => import('./pages/landlord/LandlordActiveTenantsPage'));
const LandlordReviewsPage = lazy(() => import('./pages/landlord/LandlordReviewsPage'));
const AddPropertyPage = lazy(() => import('./pages/landlord/AddPropertyPage'));
const AddRoomPage = lazy(() => import('./pages/landlord/AddRoomPage'));

// Lazy load admin pages
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const DocumentVerification = lazy(() => import('./pages/admin/DocumentVerification'));
const AdminStudentsPage = lazy(() => import('./pages/admin/AdminStudentsPage'));
const AdminLandlordsPage = lazy(() => import('./pages/admin/AdminLandlordsPage'));
const AdminStatistics = lazy(() => import('./pages/admin/AdminStatistics'));

// Loading component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-900 border-t-transparent"></div>
  </div>
);

const ProtectedRoute = ({
  children,
  allowedRoles,
}: {
  children: ReactElement;
  allowedRoles?: Array<'parent' | 'student' | 'landlord' | 'admin'>;
}) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <PageLoader />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchData, setSearchData] = useState({
    location: '',
    startDate: '',
    endDate: '',
    guests: '',
  });
  const [showDatePicker, setShowDatePicker] = useState(false);

  const formatDateRange = (start: string, end: string) => {
    if (!start && !end) return 'Add dates';
    if (!end) {
      const date = new Date(start);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    
    const startDate = new Date(start);
    const endDate = new Date(end);
    const startMonth = startDate.toLocaleDateString('en-US', { month: 'short' });
    const endMonth = endDate.toLocaleDateString('en-US', { month: 'short' });
    const startDay = startDate.getDate();
    const endDay = endDate.getDate();
    
    if (startMonth === endMonth) {
      return `${startMonth} ${startDay}-${endDay}`;
    }
    return `${startMonth} ${startDay} - ${endMonth} ${endDay}`;
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Searching with:', searchData);
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <AuthProvider>
      <AppDataProvider>
        <Router>
          <div className="flex flex-col min-h-screen">
            <Header 
              isScrolled={isScrolled}
              searchData={searchData}
              setSearchData={setSearchData}
              formatDateRange={formatDateRange}
              showDatePicker={showDatePicker}
              setShowDatePicker={setShowDatePicker}
              onSearch={handleSearch}
            />
            <main className="flex-grow">
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/search" element={<SearchRooms />} />
                  
                  {/* Auth Routes */}
                  <Route path="/login" element={<Login />} />
                  <Route path="/register/parent" element={<RegisterParent />} />
                  <Route path="/register/student" element={<RegisterStudent />} />
                  <Route path="/register/landlord" element={<RegisterLandlord />} />
                  <Route path="/parent/accept-invitation" element={<AcceptParentInvitation />} />
                  <Route path="/student/accept-invitation" element={<AcceptStudentInvitation />} />
                  <Route path="/host/access" element={<HostAccess />} />
                  <Route path="/verify-host-id" element={<VerifyHostId />} />
                  <Route path="/link-student" element={<LinkStudent />} />
                  <Route path="/verify-id" element={<VerifyId />} />
                  
                  {/* Dashboard Routes */}
                  <Route
                    path="/dashboard/parent"
                    element={
                      <ProtectedRoute allowedRoles={['parent']}>
                        <ParentDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/student"
                    element={
                      <ProtectedRoute allowedRoles={['student']}>
                        <StudentDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/landlord"
                    element={
                      <ProtectedRoute allowedRoles={['landlord']}>
                        <LandlordDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/landlord/properties"
                    element={
                      <ProtectedRoute allowedRoles={['landlord']}>
                        <LandlordPropertiesPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/landlord/pending"
                    element={
                      <ProtectedRoute allowedRoles={['landlord']}>
                        <LandlordPendingPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/landlord/tenants"
                    element={
                      <ProtectedRoute allowedRoles={['landlord']}>
                        <LandlordActiveTenantsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/landlord/reviews"
                    element={
                      <ProtectedRoute allowedRoles={['landlord']}>
                        <LandlordReviewsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/landlord/properties/add"
                    element={
                      <ProtectedRoute allowedRoles={['landlord']}>
                        <AddPropertyPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/landlord/rooms/add"
                    element={
                      <ProtectedRoute allowedRoles={['landlord']}>
                        <AddRoomPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/admin"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <AdminDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/admin/documents"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <DocumentVerification />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/admin/students"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <AdminStudentsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/admin/landlords"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <AdminLandlordsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard/admin/statistics"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <AdminStatistics />
                      </ProtectedRoute>
                    }
                  />
                  
                  {/* Profile Route */}
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/profile/edit" element={<ProfileEdit />} />
                  
                  {/* Booking Routes */}
                  <Route path="/room/:roomId" element={<RoomDetail />} />
                  <Route path="/booking/confirmation/:bookingId" element={<BookingConfirmation />} />
                  
                  {/* Move-In Routes */}
                  <Route path="/move-in/:bookingId" element={<MoveInConfirmation />} />
                  
                  {/* Review Routes */}
                  <Route path="/review" element={<SubmitReview />} />
                  <Route path="/review/success" element={<ReviewSuccess />} />
                </Routes>
              </Suspense>
            </main>
            <Footer />
          </div>
        </Router>
      </AppDataProvider>
    </AuthProvider>
  );
}

export default App;
