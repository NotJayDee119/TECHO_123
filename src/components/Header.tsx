import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Info, Building2, Mail, Menu, X, Search, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationDropdown from './NotificationDropdown';

interface HeaderProps {
  isScrolled?: boolean;
  searchData?: {
    location: string;
    startDate: string;
    endDate: string;
    guests: string;
  };
  setSearchData?: (data: any) => void;
  formatDateRange?: (start: string, end: string) => string;
  showDatePicker?: boolean;
  setShowDatePicker?: (show: boolean) => void;
  onSearch?: (e: React.FormEvent) => void;
}

const Header = ({ 
  isScrolled = false, 
  searchData, 
  setSearchData, 
  formatDateRange,
  showDatePicker,
  setShowDatePicker,
  onSearch 
}: HeaderProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/about', label: 'About', icon: Info },
    { path: '/contact', label: 'Contact', icon: Mail },
  ];

  const getNavItems = () => {
    return navItems;
  };

  const becomeHostItem = { path: '/host/access', label: 'Become a Host', icon: Building2 };

  const isActive = (path: string) => location.pathname === path;

  const getDashboardPath = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'parent': return '/dashboard/parent';
      case 'student': return '/dashboard/student';
      case 'landlord': return '/dashboard/landlord';
      case 'admin': return '/dashboard/admin';
      default: return '/login';
    }
  };

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="fixed w-full top-0 z-50 bg-white/80 backdrop-blur-md shadow-sm">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16">
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center space-x-2 group flex-shrink-0"
          >
            <div className="bg-gray-900 p-2 rounded-lg transform group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 ease-out shadow-md group-hover:shadow-xl">
              <Building2 className="w-6 h-6 text-white group-hover:rotate-[-12deg] transition-transform duration-500" />
            </div>
            <span className="text-2xl font-bold text-gray-900 group-hover:text-gray-700 transition-colors duration-300">
              SharedSpace
            </span>
          </Link>

          {/* Desktop Navigation - Centered (or Search Bar when scrolled on home page) */}
          <div className="hidden md:flex items-center flex-1 justify-center px-4 transition-all duration-500 ease-in-out">
            {isScrolled && location.pathname === '/' && searchData ? (
              /* Compact Search Bar */
              <form onSubmit={onSearch} className="w-full max-w-2xl animate-fade-in">
                <div className="flex items-center bg-white border border-gray-300 rounded-full shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden">
                  {/* Where */}
                  <div className="flex-1 px-4 py-2 border-r border-gray-300">
                    <input
                      type="text"
                      placeholder="Where"
                      value={searchData.location}
                      onChange={(e) => setSearchData?.({ ...searchData, location: e.target.value })}
                      className="w-full text-sm text-gray-700 placeholder-gray-500 focus:outline-none bg-transparent font-medium"
                    />
                  </div>

                  {/* When */}
                  <div className="flex-1 px-4 py-2 border-r border-gray-300 relative">
                    <div 
                      className="text-sm text-gray-700 cursor-pointer font-medium"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowDatePicker?.(!showDatePicker);
                      }}
                    >
                      {formatDateRange?.(searchData.startDate, searchData.endDate) || 'When'}
                    </div>
                    {showDatePicker && (
                      <div 
                        className="absolute top-full left-0 mt-2 bg-white border border-gray-300 rounded-xl shadow-xl p-4 min-w-[250px]"
                        style={{ zIndex: 9999 }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="space-y-3">
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Start Date
                            </label>
                            <input
                              type="date"
                              value={searchData.startDate}
                              onChange={(e) => setSearchData?.({ ...searchData, startDate: e.target.value })}
                              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-gray-900"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              End Date
                            </label>
                            <input
                              type="date"
                              value={searchData.endDate}
                              onChange={(e) => setSearchData?.({ ...searchData, endDate: e.target.value })}
                              min={searchData.startDate}
                              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-gray-900"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowDatePicker?.(false);
                            }}
                            className="w-full px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
                          >
                            Done
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Who */}
                  <div className="flex-1 px-4 py-2">
                    <input
                      type="number"
                      placeholder="Guests"
                      value={searchData.guests}
                      onChange={(e) => setSearchData?.({ ...searchData, guests: e.target.value })}
                      className="w-full text-sm text-gray-700 placeholder-gray-500 focus:outline-none bg-transparent font-medium"
                      min="1"
                    />
                  </div>

                  {/* Search Button */}
                  <button
                    type="submit"
                    className="m-1 p-3 bg-red-500 hover:bg-red-600 text-white rounded-full transition-colors duration-200 flex-shrink-0"
                    aria-label="Search"
                  >
                    <Search className="w-4 h-4" />
                  </button>
                </div>
              </form>
            ) : (
              /* Regular Navigation */
              <div className="flex items-center space-x-8 animate-fade-in">
                {getNavItems().map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`group flex items-center space-x-2 font-medium transition-all duration-300 transform hover:scale-110 ${
                        isActive(item.path)
                          ? 'text-gray-900'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <Icon className={`w-5 h-5 transition-all duration-300 group-hover:rotate-12 group-hover:scale-125 ${
                        isActive(item.path) ? 'text-gray-900' : 'text-gray-500 group-hover:text-gray-900'
                      }`} />
                      <span className="relative">
                        {item.label}
                        <span className={`absolute -bottom-1 left-0 h-0.5 bg-gray-900 transition-all duration-300 ${
                          isActive(item.path) ? 'w-full' : 'w-0 group-hover:w-full'
                        }`}></span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Side - User Menu or Become a Host */}
          <div className="hidden md:flex items-center flex-shrink-0 space-x-4">
            {isAuthenticated && user ? (
              <>
                {/* Search Button */}
                <button
                  onClick={() => navigate('/search')}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
                  aria-label="Search rooms"
                >
                  <Search className="w-6 h-6" />
                </button>

                {/* Notifications */}
                <NotificationDropdown />

                {/* User Menu */}
                <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center space-x-2 px-3 py-2 rounded-full border border-gray-300 hover:shadow-md transition-all duration-200"
                >
                  <Menu className="w-4 h-4 text-gray-600" />
                  <div className="w-8 h-8 bg-gray-900 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-medium">
                      {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                    </span>
                  </div>
                </button>
                
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="font-medium text-gray-900">{user.firstName} {user.lastName}</p>
                      <p className="text-sm text-gray-500 capitalize">{user.role}</p>
                      <p className={`text-xs mt-1 ${user.isVerified ? 'text-green-600' : 'text-yellow-600'}`}>
                        {user.isVerified ? 'Verified account' : 'Verification pending'}
                      </p>
                    </div>
                    <Link
                      to={getDashboardPath()}
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Dashboard</span>
                    </Link>
                    <Link
                      to="/profile"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors"
                    >
                      <User className="w-4 h-4" />
                      <span>Profile</span>
                    </Link>
                    <hr className="my-2 border-gray-100" />
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 transition-colors w-full"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Log out</span>
                    </button>
                  </div>
                )}
              </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-gray-700 hover:text-gray-900 font-medium transition-colors"
                >
                  Log in
                </Link>
                <Link
                  to={becomeHostItem.path}
                  className="group flex items-center space-x-2 px-4 py-2 rounded-full bg-gray-900 text-white hover:bg-gray-800 transition-all duration-300 font-medium transform hover:scale-105 hover:shadow-lg"
                >
                  <Building2 className="w-4 h-4 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
                  <span>{becomeHostItem.label}</span>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ${
            isMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="py-4 space-y-2">
            {getNavItems().map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                    isActive(item.path)
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
            
            {/* Mobile Auth Section */}
            <div className="border-t border-gray-200 pt-2 mt-2">
              {isAuthenticated && user ? (
                <>
                  <div className="px-4 py-2 mb-2">
                    <p className="font-medium text-gray-900">{user.firstName} {user.lastName}</p>
                    <p className="text-sm text-gray-500 capitalize">{user.role}</p>
                  </div>
                  <Link
                    to={getDashboardPath()}
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 transition-all duration-300"
                  >
                    <LayoutDashboard className="w-5 h-5" />
                    <span className="font-medium">Dashboard</span>
                  </Link>
                  <button
                    onClick={() => { handleLogout(); setIsMenuOpen(false); }}
                    className="flex items-center space-x-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-all duration-300 w-full"
                  >
                    <LogOut className="w-5 h-5" />
                    <span className="font-medium">Log out</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 transition-all duration-300"
                  >
                    <User className="w-5 h-5" />
                    <span className="font-medium">Log in</span>
                  </Link>
                  <Link
                    to="/register/parent"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 transition-all duration-300"
                  >
                    <Building2 className="w-5 h-5" />
                    <span className="font-medium">Sign up</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
