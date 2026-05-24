import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Building2, Mail, ShieldCheck, Upload, FileText, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context';

const HostAccess = () => {
  const navigate = useNavigate();
  const { logout, registerLandlord } = useAuth();
  const [error, setError] = useState('');
  const [signUpData, setSignUpData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [businessPermit, setBusinessPermit] = useState<File | null>(null);
  const [propertyDocument, setPropertyDocument] = useState<File | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showEmailVerification, setShowEmailVerification] = useState(false);
  const [isSigningUp, setIsSigningUp] = useState(false);

  const steps = useMemo(() => [
    '1. Create account with email/phone',
    '2. Upload business permit and property documents',
    '3. Get verified to unlock unlimited room postings',
    '4. Unverified hosts can post 1 room only',
  ], []);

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

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSigningUp(true);

    if (signUpData.password !== signUpData.confirmPassword) {
      setError('Passwords do not match.');
      setIsSigningUp(false);
      return;
    }

    if (signUpData.phone.length !== 11) {
      setError('Phone number must be exactly 11 digits.');
      setIsSigningUp(false);
      return;
    }

    const result = await registerLandlord({
      firstName: signUpData.firstName,
      lastName: signUpData.lastName,
      email: signUpData.email,
      phone: signUpData.phone,
      password: signUpData.password,
      businessPermit: businessPermit || undefined,
      propertyDocument: propertyDocument || undefined,
    });

    console.log('Registration result:', result); // Debug log

    if (!result.success) {
      console.error('Registration failed:', result.error); // Debug log
      setError(result.error || 'Unable to create landlord account');
      setIsSigningUp(false);
      return;
    }

    console.log('Registration successful, logging out...'); // Debug log

    // Log out immediately to prevent auto-login before email verification
    await logout();

    console.log('Showing email verification popup...'); // Debug log

    setIsSigningUp(false);
    // Show email verification popup
    setShowEmailVerification(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12 px-4">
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
                <strong className="text-gray-900">{signUpData.email}</strong>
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

      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-gray-900 font-bold text-2xl">
            <Building2 className="w-8 h-8" />
            <span>SharedSpace</span>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mt-6">Become a Host</h1>
          <p className="text-gray-600 mt-2">Complete the host onboarding in the required sequence.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 mb-6">
          <p className="font-semibold text-gray-900 mb-3">Onboarding Process</p>
          <div className="space-y-2 text-sm text-gray-700">
            {steps.map((step) => (
              <p key={step}>{step}</p>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Create landlord account</h2>
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <Link to="/login" className="font-medium text-gray-900 hover:underline">Sign in</Link>
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First name</label>
                  <input
                    type="text"
                    required
                    value={signUpData.firstName}
                    onChange={(e) => setSignUpData({ ...signUpData, firstName: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last name</label>
                  <input
                    type="text"
                    required
                    value={signUpData.lastName}
                    onChange={(e) => setSignUpData({ ...signUpData, lastName: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={signUpData.email}
                  onChange={(e) => setSignUpData({ ...signUpData, email: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mobile number</label>
                <input
                  type="tel"
                  required
                  value={signUpData.phone}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '');
                    if (value.length <= 11) {
                      setSignUpData({ ...signUpData, phone: value });
                    }
                  }}
                  pattern="[0-9]{11}"
                  maxLength={11}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  placeholder="09171234567"
                />
                <p className="text-xs text-gray-500 mt-1">Must be exactly 11 digits</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={signUpData.password}
                      onChange={(e) => setSignUpData({ ...signUpData, password: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-10"
                      placeholder="********"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Confirm password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={signUpData.confirmPassword}
                      onChange={(e) => setSignUpData({ ...signUpData, confirmPassword: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-10"
                      placeholder="********"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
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
              <button
                type="submit"
                disabled={isSigningUp}
                className="w-full py-2.5 rounded-lg bg-gray-900 text-white font-medium hover:bg-gray-800 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {isSigningUp && (
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                )}
                {isSigningUp ? 'Creating account...' : 'Create landlord account'}
              </button>
          </form>

          <div className="mt-6 p-3 rounded-lg bg-blue-50 border border-blue-100 text-sm text-blue-800 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 mt-0.5" />
            <div>
              <p className="font-medium mb-1">Verification Benefits:</p>
              <ul className="text-xs space-y-1">
                <li>✓ Unverified: Post 1 room only</li>
                <li>✓ Verified: Unlimited room postings</li>
                <li>✓ Higher trust from tenants</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HostAccess;
