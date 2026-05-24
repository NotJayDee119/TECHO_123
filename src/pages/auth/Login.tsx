// Login Page
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Building2, AlertCircle, ArrowRight, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context';
import { supabase } from '../../lib/supabase';

const Login = () => {
  const navigate = useNavigate();
  const { login, isLoading, user, getAllUsers } = useAuth();
  const [formData, setFormData] = useState({
    identifier: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isEmailNotVerified, setIsEmailNotVerified] = useState(false);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [emailResent, setEmailResent] = useState(false);
  const [resolvedEmail, setResolvedEmail] = useState('');

  // Redirect to dashboard if user is already logged in
  useEffect(() => {
    if (user && !isLoading) {
      if (user.role === 'landlord' && !user.isVerified) {
        navigate('/verify-host-id');
        return;
      }
      navigate(getDashboardPath(user.role));
    }
  }, [user, isLoading, navigate]);

  const getDashboardPath = (role: 'parent' | 'student' | 'landlord' | 'admin') => {
    switch (role) {
      case 'parent':
        return '/dashboard/parent';
      case 'student':
        return '/dashboard/student';
      case 'landlord':
        return '/dashboard/landlord';
      case 'admin':
        return '/dashboard/admin';
      default:
        return '/';
    }
  };

  const resolveEmailFromIdentifier = async (identifier: string) => {
    const trimmed = identifier.trim();
    if (!trimmed) return '';
    if (trimmed.includes('@')) return trimmed.toLowerCase();
    const normalized = trimmed.replace(/\D/g, '');
    const users = await getAllUsers();
    const match = users.find((u) => (u.phone || '').replace(/\D/g, '') === normalized);
    return match?.email || '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsEmailNotVerified(false);
    setEmailResent(false);

    const email = await resolveEmailFromIdentifier(formData.identifier);
    if (!email) {
      setError('No account found for that email/number.');
      return;
    }

    setResolvedEmail(email);
    const result = await login(email, formData.password);
    
    if (!result.success) {
      setError(result.error || 'Invalid email or password');
      // Check if error is about email verification
      if (result.error?.toLowerCase().includes('verify') || result.error?.toLowerCase().includes('email')) {
        setIsEmailNotVerified(true);
      }
    }
    // If successful, the useEffect will handle navigation when user state updates
  };

  const handleResendVerification = async () => {
    setResendingEmail(true);
    setEmailResent(false);
    
    try {
      const email = await resolveEmailFromIdentifier(formData.identifier);
      if (!email) {
        setError('Enter the email address used to sign up so we can resend the verification link.');
        setResendingEmail(false);
        return;
      }

      setResolvedEmail(email);
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
      });

      if (error) {
        setError('Failed to resend verification email. Please try again.');
      } else {
        setEmailResent(true);
        setError('');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setResendingEmail(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl w-full grid md:grid-cols-2 gap-8 items-center">
        {/* Left Side - Branding */}
        <div className="hidden md:block">
          <div className="space-y-6">
            <Link to="/" className="inline-flex items-center space-x-3 group">
              <div className="bg-gradient-to-br from-gray-900 to-gray-700 p-4 rounded-2xl transform group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <Building2 className="w-10 h-10 text-white" />
              </div>
              <span className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                SharedSpace
              </span>
            </Link>
            
            <div className="space-y-4 mt-8">
              <h1 className="text-4xl font-bold text-gray-900 leading-tight">
                Welcome back to your trusted accommodation platform
              </h1>
              <p className="text-lg text-gray-600">
                Connect with verified boarding houses and make informed decisions with authentic student reviews.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="w-full">
          {/* Mobile Logo */}
          <div className="md:hidden text-center mb-8">
            <Link to="/" className="inline-flex items-center space-x-2 group">
              <div className="bg-gradient-to-br from-gray-900 to-gray-700 p-3 rounded-xl">
                <Building2 className="w-8 h-8 text-white" />
              </div>
              <span className="text-3xl font-bold text-gray-900">SharedSpace</span>
            </Link>
          </div>

          <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-10 border border-gray-100">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Sign In</h2>
              <p className="mt-2 text-gray-600">Enter your credentials to access your account</p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 animate-shake">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-medium">Login Failed</p>
                    <p className="text-sm mt-1">{error}</p>
                    
                    {isEmailNotVerified && (
                      <div className="mt-3 pt-3 border-t border-red-200">
                        <p className="text-sm font-medium mb-2">Need a new verification link?</p>
                        <button
                          onClick={handleResendVerification}
                          disabled={resendingEmail || emailResent}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {resendingEmail ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              Sending...
                            </>
                          ) : emailResent ? (
                            <>
                              <Mail className="w-4 h-4" />
                              Email Sent!
                            </>
                          ) : (
                            <>
                              <RefreshCw className="w-4 h-4" />
                              Resend Verification Email
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {emailResent && !error && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-start space-x-3 text-green-700">
                <Mail className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Verification Email Sent!</p>
                  <p className="text-sm mt-1">Check your inbox at <strong>{resolvedEmail || formData.identifier}</strong> and click the verification link.</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email */}
              <div>
                <label htmlFor="identifier" className="block text-sm font-semibold text-gray-700 mb-2">
                  Email or mobile number
                </label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-gray-900 transition-colors" />
                  <input
                    id="identifier"
                    type="text"
                    required
                    value={formData.identifier}
                    onChange={(e) => setFormData({ ...formData, identifier: e.target.value })}
                    className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                    placeholder="you@example.com or 09xxxxxxxxx"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="password" className="block text-sm font-semibold text-gray-700">
                    Password
                  </label>
                  <Link to="/forgot-password" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-gray-900 transition-colors" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pl-12 pr-12 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-900 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 px-6 bg-gradient-to-r from-gray-900 to-gray-700 text-white rounded-xl font-semibold hover:from-gray-800 hover:to-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center gap-2 group"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500 font-medium">New to SharedSpace?</span>
              </div>
            </div>

            {/* Register Links */}
            <div className="flex gap-3">
              <Link
                to="/register/student"
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border-2 border-gray-200 rounded-lg hover:border-gray-900 hover:text-gray-900 transition-all text-center"
              >
                Register
              </Link>
              
              <Link
                to="/host/access"
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border-2 border-gray-200 rounded-lg hover:border-gray-900 hover:text-gray-900 transition-all text-center"
              >
                Become a Host
              </Link>
            </div>
          </div>

          {/* Footer Links */}
          <div className="mt-6 text-center text-sm text-gray-600">
            <Link to="/" className="hover:text-gray-900 transition-colors">Back to Home</Link>
            <span className="mx-2">•</span>
            <Link to="/about" className="hover:text-gray-900 transition-colors">About Us</Link>
            <span className="mx-2">•</span>
            <Link to="/contact" className="hover:text-gray-900 transition-colors">Contact</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

