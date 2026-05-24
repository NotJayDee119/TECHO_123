// Landlord Registration Page
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Building2, AlertCircle, User, Phone, CheckCircle, Upload, FileText, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context';

const RegisterLandlord = () => {
  const navigate = useNavigate();
  const { registerLandlord, logout } = useAuth();
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', phone: '', password: '', confirmPassword: '',
  });
  const [businessPermit, setBusinessPermit] = useState<File | null>(null);
  const [propertyDocument, setPropertyDocument] = useState<File | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [showEmailVerification, setShowEmailVerification] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleBusinessPermitUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBusinessPermit(file);
    }
  };

  const handlePropertyDocumentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPropertyDocument(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    
    if (formData.password !== formData.confirmPassword) { 
      setError('Passwords do not match'); 
      setIsSubmitting(false);
      return; 
    }
    if (formData.phone.length !== 11) { 
      setError('Phone number must be exactly 11 digits'); 
      setIsSubmitting(false);
      return; 
    }

    const result = await registerLandlord({
      firstName: formData.firstName, lastName: formData.lastName,
      email: formData.email, phone: formData.phone, password: formData.password,
      businessPermit: businessPermit || undefined,
      propertyDocument: propertyDocument || undefined,
    });

    if (result.success) { 
      // Log out immediately to prevent auto-login before email verification
      await logout();
      
      setIsSubmitting(false);
      // Show email verification popup
      setShowEmailVerification(true);
    }
    else { 
      setError(result.error || 'Registration failed'); 
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center py-12 px-4 pt-24">
      {/* Email Verification Popup */}
      {showEmailVerification && (
        <div className="fixed inset-0 bg-white/30 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-backdrop-fade">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 animate-slide-up border border-gray-100">
            <div className="text-center">
              <div className="mx-auto w-20 h-20 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mb-6 shadow-lg">
                <Mail className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-3">Check Your Email!</h3>
              <p className="text-gray-600 mb-6 text-lg">
                We've sent a verification link to<br />
                <strong className="text-gray-900">{formData.email}</strong>
              </p>
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-5 mb-6 text-left">
                <p className="text-sm text-blue-900 font-semibold mb-3">Next Steps:</p>
                <ol className="text-sm text-blue-800 space-y-2.5">
                  <li className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">1</span>
                    <span>Check your email inbox</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">2</span>
                    <span>Click the verification link</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">3</span>
                    <span>Return here to log in</span>
                  </li>
                </ol>
              </div>
              <p className="text-xs text-gray-500 mb-6">
                Didn't receive the email? Check your spam folder or contact support.
              </p>
              <button
                onClick={() => navigate('/login')}
                className="w-full py-4 px-6 bg-gradient-to-r from-gray-900 to-gray-700 text-white rounded-xl font-semibold hover:from-gray-800 hover:to-gray-600 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                Go to Login
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center space-x-2 group">
            <div className="bg-gray-900 p-3 rounded-xl"><Building2 className="w-8 h-8 text-white" /></div>
            <span className="text-3xl font-bold text-gray-900">SharedSpace</span>
          </Link>
          <h2 className="mt-6 text-2xl font-bold text-gray-900">Become a Host</h2>
          <p className="mt-2 text-gray-600">List your boarding house and start earning</p>
        </div>

        <div className="bg-purple-50 rounded-xl p-4 mb-6">
          <p className="text-sm font-medium text-purple-900 mb-2">As a host, you can:</p>
          <ul className="text-sm text-purple-800 space-y-1">
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Post 1 room (unverified) or unlimited (verified)</li>
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Manage bookings and tenants</li>
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Respond to tenant reviews</li>
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Receive payments securely</li>
          </ul>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-3 text-red-700">
              <AlertCircle className="w-5 h-5" /><span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type="text" required value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                <input type="text" required value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="email" required value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="tel" required value={formData.phone}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '');
                    if (value.length <= 11) {
                      setFormData({ ...formData, phone: value });
                    }
                  }}
                  pattern="[0-9]{11}"
                  maxLength={11}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900"
                  placeholder="09171234567" />
              </div>
              <p className="text-xs text-gray-500 mt-1">Must be exactly 11 digits</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type={showPassword ? 'text' : 'password'} required value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-12 pr-12 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type={showPassword ? 'text' : 'password'} required value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900"
                  placeholder="********" />
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-start gap-3 mb-3">
                <ShieldCheck className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-blue-900">Document Verification (Optional)</h4>
                  <p className="text-xs text-blue-700 mt-1">
                    Upload your business permit and property documents now, or skip and verify later. Without verification, you can post only 1 room.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business Permit <span className="text-gray-400">(Optional)</span>
                  </label>
                  <div className={`border-2 border-dashed rounded-xl p-4 text-center transition-all ${businessPermit ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-white hover:border-gray-400'}`}>
                    {businessPermit ? (
                      <div className="space-y-2">
                        <FileText className="w-8 h-8 text-green-600 mx-auto" />
                        <p className="text-sm text-green-700 font-medium">✓ {businessPermit.name}</p>
                        <button
                          type="button"
                          onClick={() => setBusinessPermit(null)}
                          className="text-xs text-red-600 hover:text-red-700 underline"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <label className="cursor-pointer">
                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600 font-medium">Click to upload business permit</p>
                        <p className="text-xs text-gray-500 mt-1">PNG, JPG, PDF up to 10MB</p>
                        <input type="file" accept="image/*,.pdf" onChange={handleBusinessPermitUpload} className="hidden" />
                      </label>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Property Document <span className="text-gray-400">(Optional)</span>
                  </label>
                  <div className={`border-2 border-dashed rounded-xl p-4 text-center transition-all ${propertyDocument ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-white hover:border-gray-400'}`}>
                    {propertyDocument ? (
                      <div className="space-y-2">
                        <FileText className="w-8 h-8 text-green-600 mx-auto" />
                        <p className="text-sm text-green-700 font-medium">✓ {propertyDocument.name}</p>
                        <button
                          type="button"
                          onClick={() => setPropertyDocument(null)}
                          className="text-xs text-red-600 hover:text-red-700 underline"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <label className="cursor-pointer">
                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600 font-medium">Click to upload property document</p>
                        <p className="text-xs text-gray-500 mt-1">Land title, lease contract, or tax declaration (PNG, JPG, PDF up to 10MB)</p>
                        <input type="file" accept="image/*,.pdf" onChange={handlePropertyDocumentUpload} className="hidden" />
                      </label>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-xs text-yellow-800">
                  <strong>Note:</strong> Without documents, you can post only 1 room. Upload documents and get verified to unlock unlimited room postings and gain higher trust from tenants.
                </p>
              </div>
            </div>

            <button type="submit" disabled={isSubmitting}
              className="w-full py-3 px-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2">
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Creating Account...
                </>
              ) : (
                'Create Host Account'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">Already have an account? <Link to="/login" className="text-gray-900 font-semibold hover:underline">Sign In</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterLandlord;

