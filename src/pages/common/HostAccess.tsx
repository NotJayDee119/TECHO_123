import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Building2, Lock, Mail, Phone, ShieldCheck, UserPlus, Upload, FileText, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context';

const HostAccess = () => {
  const navigate = useNavigate();
  const { login, logout, registerLandlord, getAllUsers, isLoading } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [error, setError] = useState('');
  const [loginData, setLoginData] = useState({ identifier: '', password: '' });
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

  const resolveEmailFromIdentifier = async (identifier: string) => {
    if (identifier.includes('@')) return identifier.toLowerCase();
    const normalized = identifier.replace(/\s+/g, '').trim();
    const users = await getAllUsers();
    const match = users.find((u) => (u.phone || '').replace(/\s+/g, '') === normalized);
    return match?.email || '';
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const email = await resolveEmailFromIdentifier(loginData.identifier);
    if (!email) {
      setError('No account found for that email/number.');
      return;
    }

    // Attempt login first
    const result = await login(email, loginData.password);
    if (!result.success) {
      setError(result.error || 'Unable to sign in');
      return;
    }

    // After successful login, check if user is landlord
    const users = await getAllUsers();
    const account = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    
    if (!account) {
      setError('Account not found. Please contact support.');
      await logout();
      return;
    }

    if (account.role !== 'landlord') {
      setError('This login is for landlord accounts only. Please use the regular login page.');
      await logout();
      return;
    }

    // Check verification status and redirect accordingly
    if (!account.isVerified) {
      navigate('/verify-host-id');
      return;
    }

    navigate('/dashboard/landlord');
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (signUpData.password !== signUpData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (signUpData.phone.length !== 11) {
      setError('Phone number must be exactly 11 digits.');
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

    if (!result.success) {
      setError(result.error || 'Unable to create landlord account');
      return;
    }

    // Show email verification popup
    setShowEmailVerification(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12 px-4">
      {/* Email Verification Popup */}
      {showEmailVerification && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-fade-in">
            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <Mail className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Check Your Email!</h3>
              <p className="text-gray-600 mb-6">
                We've sent a verification link to <strong className="text-gray-900">{signUpData.email}</strong>
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 text-left">
                <p className="text-sm text-blue-900 font-medium mb-2">Next Steps:</p>
                <ol className="text-sm text-blue-800 space-y-2 list-decimal list-inside">
                  <li>Check your email inbox</li>
                  <li>Click the verification link</li>
                  <li>Return here to log in</li>
                </ol>
              </div>
              <p className="text-xs text-gray-500 mb-6">
                Didn't receive the email? Check your spam folder or contact support.
              </p>
              <button
                onClick={() => navigate('/login')}
                className="w-full py-3 px-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 transition-colors"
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
          <div className="flex gap-2 mb-6">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                mode === 'login' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700'
              }`}
            >
              <Phone className="w-4 h-4 inline mr-2" />
              Login
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                mode === 'signup' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700'
              }`}
            >
              <UserPlus className="w-4 h-4 inline mr-2" />
              Signup
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email or mobile number</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    required
                    value={loginData.identifier}
                    onChange={(e) => setLoginData({ ...loginData, identifier: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2"
                    placeholder="name@email.com or 09xxxxxxxxx"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="password"
                    required
                    value={loginData.password}
                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2"
                    placeholder="Enter your password"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 rounded-lg bg-gray-900 text-white font-medium hover:bg-gray-800 disabled:opacity-50"
              >
                {isLoading ? 'Signing in...' : 'Login'}
              </button>
            </form>
          ) : (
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
                disabled={isLoading}
                className="w-full py-2.5 rounded-lg bg-gray-900 text-white font-medium hover:bg-gray-800 disabled:opacity-50"
              >
                {isLoading ? 'Creating account...' : 'Create landlord account'}
              </button>
            </form>
          )}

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
