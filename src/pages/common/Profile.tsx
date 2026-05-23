import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  User, Mail, Phone, MapPin, Shield, Camera, 
  Edit2, Save, X, CheckCircle, AlertCircle, Key, Bell, 
  Lock, Globe, Smartphone, Clock, ChevronRight, LogOut, Award
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Profile = () => {
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications'>('profile');
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
  });
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleSave = () => {
    setSaveStatus('saving');
    setTimeout(() => {
      updateUser(user.id, {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
      });
      setSaveStatus('saved');
      setIsEditing(false);
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, 1000);
  };

  const handleCancel = () => {
    setFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone || '',
      address: '',
    });
    setIsEditing(false);
  };

  const getVerificationStatus = () => {
    if (user.role === 'student') {
      return user.isVerified ? 'Verified' : 'Pending Verification';
    }
    return 'Verified';
  };

  const getRoleBadgeColor = () => {
    switch (user.role) {
      case 'parent': return 'bg-blue-100 text-blue-800';
      case 'student': return 'bg-green-100 text-green-800';
      case 'landlord': return 'bg-purple-100 text-purple-800';
      case 'admin': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-200 pt-16">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Account Settings</h1>
              <p className="text-gray-600 mt-1">Manage your profile and preferences</p>
            </div>
            <Link
              to={user?.role === 'parent' ? '/dashboard/parent' : 
                  user?.role === 'student' ? '/dashboard/student' :
                  user?.role === 'landlord' ? '/dashboard/landlord' :
                  '/dashboard/admin'}
              className="text-gray-600 hover:text-gray-900 transition-colors flex items-center gap-2"
            >
              <ChevronRight className="w-5 h-5" />
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden sticky top-24">
              {/* Profile Summary */}
              <div className="p-6 text-center border-b border-gray-100">
                <div className="relative inline-block">
                  <div className="w-24 h-24 bg-gradient-to-br from-gray-900 to-gray-700 rounded-full flex items-center justify-center overflow-hidden mb-3 shadow-lg">
                    <span className="text-3xl font-bold text-white">
                      {user?.firstName.charAt(0)}{user?.lastName.charAt(0)}
                      </span>
                  </div>
                  <button className="absolute bottom-2 right-0 p-2 bg-white rounded-full shadow-lg border border-gray-200 hover:scale-110 transition-transform">
                    <Camera className="w-4 h-4 text-gray-700" />
                  </button>
                </div>
                <h3 className="font-bold text-gray-900 text-lg">{user?.firstName} {user?.lastName}</h3>
                <p className="text-sm text-gray-500 mt-1">{user?.email}</p>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mt-3 capitalize ${getRoleBadgeColor()}`}>
                  {user?.role}
                </span>
              </div>

              {/* Navigation Menu */}
              <nav className="p-3">
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    activeTab === 'profile'
                      ? 'bg-gray-900 text-white shadow-lg'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <User className="w-5 h-5" />
                  <span className="font-medium">Personal Info</span>
                </button>
                <button
                  onClick={() => setActiveTab('security')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all mt-1 ${
                    activeTab === 'security'
                      ? 'bg-gray-900 text-white shadow-lg'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Shield className="w-5 h-5" />
                  <span className="font-medium">Security</span>
                </button>
                <button
                  onClick={() => setActiveTab('notifications')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all mt-1 ${
                    activeTab === 'notifications'
                      ? 'bg-gray-900 text-white shadow-lg'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Bell className="w-5 h-5" />
                  <span className="font-medium">Notifications</span>
                </button>
              </nav>

              {/* Quick Stats */}
              <div className="p-6 border-t border-gray-100 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Member since</span>
                  <span className="font-medium text-gray-900">
                    {new Date(user?.createdAt || '').toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Status</span>
                  <span className="flex items-center gap-1 text-green-600 font-medium">
                    <CheckCircle className="w-4 h-4" />
                    Active
                  </span>
                </div>
              </div>

              {/* Logout Button */}
              <div className="p-3 border-t border-gray-100">
                <button
                  onClick={() => { logout(); navigate('/'); }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-all font-medium"
                >
                  <LogOut className="w-5 h-5" />
                  Log Out
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-9">
            {/* Save Status Toast */}
            {saveStatus === 'saved' && (
              <div className="mb-4 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-xl flex items-center gap-3 animate-fade-in">
                <CheckCircle className="w-5 h-5" />
                <span className="font-medium">Changes saved successfully!</span>
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                {/* Personal Information Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">Personal Information</h2>
                      <p className="text-sm text-gray-600 mt-1">Update your personal details here</p>
                    </div>
                    {!isEditing ? (
                      <button
                        onClick={() => setIsEditing(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-all font-medium"
                      >
                        <Edit2 className="w-4 h-4" />
                        Edit
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={handleCancel}
                          className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
                        >
                          <X className="w-4 h-4" />
                          Cancel
                        </button>
                        <button
                          onClick={handleSave}
                          disabled={saveStatus === 'saving'}
                          className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-all disabled:opacity-50"
                        >
                          <Save className="w-4 h-4" />
                          {saveStatus === 'saving' ? 'Saving...' : 'Save'}
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* First Name */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">
                          First Name
                        </label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={formData.firstName}
                            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all"
                            placeholder="Enter first name"
                          />
                        ) : (
                          <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 font-medium">
                            {user?.firstName}
                          </div>
                        )}
                      </div>

                      {/* Last Name */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">
                          Last Name
                        </label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={formData.lastName}
                            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all"
                            placeholder="Enter last name"
                          />
                        ) : (
                          <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 font-medium">
                            {user?.lastName}
                          </div>
                        )}
                      </div>

                      {/* Email */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">
                          Email Address
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Mail className="w-5 h-5 text-gray-400" />
                          </div>
                          <div className="pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 font-medium flex items-center justify-between">
                            <span>{user?.email}</span>
                            <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded">Verified</span>
                          </div>
                        </div>
                      </div>

                      {/* Phone */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">
                          Phone Number
                        </label>
                        {isEditing ? (
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                              <Phone className="w-5 h-5 text-gray-400" />
                            </div>
                            <input
                              type="tel"
                              value={formData.phone}
                              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                              placeholder="+63 XXX XXX XXXX"
                              className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all"
                            />
                          </div>
                        ) : (
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                              <Phone className="w-5 h-5 text-gray-400" />
                            </div>
                            <div className="pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 font-medium">
                              {user?.phone || 'Not provided'}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Address */}
                      <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-gray-900 mb-2">
                          Address
                        </label>
                        {isEditing ? (
                          <div className="relative">
                            <div className="absolute top-3 left-0 pl-4 flex items-center pointer-events-none">
                              <MapPin className="w-5 h-5 text-gray-400" />
                            </div>
                            <textarea
                              value={formData.address}
                              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                              placeholder="Enter your full address"
                              rows={3}
                              className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all resize-none"
                            />
                          </div>
                        ) : (
                          <div className="relative">
                            <div className="absolute top-3 left-0 pl-4 flex items-center pointer-events-none">
                              <MapPin className="w-5 h-5 text-gray-400" />
                            </div>
                            <div className="pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 font-medium min-h-[60px]">
                              {formData.address || 'Not provided'}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Verification Status Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-5 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900">Verification Status</h2>
                    <p className="text-sm text-gray-600 mt-1">Your account verification details</p>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                          {getVerificationStatus() === 'Verified' ? (
                            <CheckCircle className="w-6 h-6 text-green-600" />
                          ) : (
                            <AlertCircle className="w-6 h-6 text-yellow-600" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{getVerificationStatus()}</p>
                          <p className="text-sm text-gray-600">
                            {getVerificationStatus() === 'Verified' 
                              ? 'Your identity has been verified' 
                              : 'Please complete identity verification'}
                          </p>
                        </div>
                      </div>
                      {getVerificationStatus() !== 'Verified' && (
                        <Link
                          to="/verify-id"
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all font-medium"
                        >
                          Verify Now
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                {/* Password Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-5 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900">Password</h2>
                    <p className="text-sm text-gray-600 mt-1">Manage your password and authentication</p>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between p-5 bg-gray-50 rounded-xl border border-gray-200">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gray-900 rounded-full flex items-center justify-center">
                          <Lock className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">Change Password</p>
                          <p className="text-sm text-gray-600">Last changed 3 months ago</p>
                        </div>
                      </div>
                      <button className="px-5 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-all font-medium">
                        Update
                      </button>
                    </div>
                  </div>
                </div>

                {/* Two-Factor Auth Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-5 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900">Two-Factor Authentication</h2>
                    <p className="text-sm text-gray-600 mt-1">Add an extra layer of security</p>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between p-5 bg-gray-50 rounded-xl border border-gray-200">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <Smartphone className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">SMS Authentication</p>
                          <p className="text-sm text-gray-600">Receive codes via text message</p>
                        </div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" />
                        <div className="w-14 h-7 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-gray-900"></div>
                      </label>
                    </div>
                    <div className="flex items-center justify-between p-5 bg-gray-50 rounded-xl border border-gray-200">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                          <Key className="w-6 h-6 text-purple-600" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">Authenticator App</p>
                          <p className="text-sm text-gray-600">Use an app like Google Authenticator</p>
                        </div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" />
                        <div className="w-14 h-7 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-gray-900"></div>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Active Sessions Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-5 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900">Active Sessions</h2>
                    <p className="text-sm text-gray-600 mt-1">Manage your active login sessions</p>
                  </div>
                  <div className="p-6">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-5 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                            <Globe className="w-6 h-6 text-green-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">Current Session</p>
                            <p className="text-sm text-gray-600">Windows • Chrome • Manila, Philippines</p>
                            <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Active now
                            </p>
                          </div>
                        </div>
                        <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                          Active
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Danger Zone */}
                <div className="bg-white rounded-2xl shadow-sm border border-red-200 overflow-hidden">
                  <div className="px-6 py-5 border-b border-red-100 bg-red-50">
                    <h2 className="text-xl font-bold text-red-900">Danger Zone</h2>
                    <p className="text-sm text-red-700 mt-1">Irreversible actions</p>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-gray-900">Delete Account</p>
                        <p className="text-sm text-gray-600">Permanently delete your account and all data</p>
                      </div>
                      <button className="px-5 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all font-medium">
                        Delete Account
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                {/* Email Notifications Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-5 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900">Email Notifications</h2>
                    <p className="text-sm text-gray-600 mt-1">Choose what updates you want to receive</p>
                  </div>
                  <div className="p-6">
                    <div className="space-y-3">
                      {[
                        { 
                          label: 'Booking Confirmations', 
                          desc: 'Get notified when a booking is confirmed or updated',
                          icon: CheckCircle,
                          color: 'blue',
                          checked: true
                        },
                        { 
                          label: 'Review Invitations', 
                          desc: 'Receive reminders to leave reviews after your stay',
                          icon: Award,
                          color: 'purple',
                          checked: true
                        },
                        { 
                          label: 'Promotional Emails', 
                          desc: 'Special offers, new features, and updates',
                          icon: Mail,
                          color: 'orange',
                          checked: false
                        },
                        { 
                          label: 'Security Alerts', 
                          desc: 'Important account security notifications',
                          icon: Shield,
                          color: 'red',
                          checked: true
                        },
                      ].map((item, idx) => {
                        const Icon = item.icon;
                        return (
                          <div key={idx} className="flex items-center justify-between p-5 bg-gray-50 rounded-xl border border-gray-200 hover:border-gray-300 transition-all">
                            <div className="flex items-center gap-4">
                              <div className={`w-12 h-12 bg-${item.color}-100 rounded-full flex items-center justify-center`}>
                                <Icon className={`w-6 h-6 text-${item.color}-600`} />
                              </div>
                              <div>
                                <p className="font-semibold text-gray-900">{item.label}</p>
                                <p className="text-sm text-gray-600">{item.desc}</p>
                              </div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input type="checkbox" defaultChecked={item.checked} className="sr-only peer" />
                              <div className="w-14 h-7 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-gray-900"></div>
                            </label>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Push Notifications Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-5 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900">Push Notifications</h2>
                    <p className="text-sm text-gray-600 mt-1">Manage notifications on your devices</p>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between p-5 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gray-900 rounded-full flex items-center justify-center">
                          <Bell className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">Enable Push Notifications</p>
                          <p className="text-sm text-gray-600">Receive real-time updates on your device</p>
                        </div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" />
                        <div className="w-14 h-7 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-gray-900"></div>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Notification Frequency Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-5 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900">Notification Frequency</h2>
                    <p className="text-sm text-gray-600 mt-1">Control how often you receive notifications</p>
                  </div>
                  <div className="p-6">
                    <div className="space-y-3">
                      {['Instant', 'Daily Digest', 'Weekly Summary'].map((option, idx) => (
                        <label key={idx} className="flex items-center p-4 bg-gray-50 rounded-xl border border-gray-200 cursor-pointer hover:border-gray-900 transition-all group">
                          <input 
                            type="radio" 
                            name="frequency" 
                            defaultChecked={idx === 0}
                            className="w-5 h-5 text-gray-900 border-gray-300 focus:ring-gray-900"
                          />
                          <span className="ml-3 font-medium text-gray-900 group-hover:text-gray-900">{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
