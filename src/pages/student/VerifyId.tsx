// Verify ID Page - For students to upload government ID
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, AlertCircle, CheckCircle, Upload, Shield, CreditCard } from 'lucide-react';
import { useAuth } from '../../context';

const VerifyId = () => {
  const { user, verifyStudentId } = useAuth();
  const [idType, setIdType] = useState('');
  const [idPhoto, setIdPhoto] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const idTypes = [
    { value: 'philsys', label: 'PhilSys National ID' },
    { value: 'drivers_license', label: "Driver's License" },
    { value: 'passport', label: 'Passport' },
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setIdPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user) { setError('You must be logged in'); return; }
    if (!idType) { setError('Please select an ID type'); return; }
    if (!idPhoto) { setError('Please upload your ID photo'); return; }

    setIsLoading(true);
    const result = await verifyStudentId(user.id, idType, idPhoto);
    setIsLoading(false);

    if (result.success) { setSuccess(true); }
    else { setError(result.error || 'Verification failed'); }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center py-12 px-4 pt-24">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Identity Verified!</h2>
            <p className="text-gray-600 mb-6">
              Your government ID has been verified. You can now confirm move-ins and submit verified reviews.
            </p>
            <div className="bg-green-50 rounded-xl p-4 mb-6">
              <div className="flex items-center gap-2 text-green-800">
                <Shield className="w-5 h-5" />
                <span className="font-medium">Verified Tenant Status Active</span>
              </div>
            </div>
            <Link to="/dashboard/student"
              className="w-full py-3 px-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 inline-block">
              Go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center py-12 px-4 pt-24">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center space-x-2 group">
            <div className="bg-gray-900 p-3 rounded-xl"><Building2 className="w-8 h-8 text-white" /></div>
            <span className="text-3xl font-bold text-gray-900">SharedSpace</span>
          </Link>
          <h2 className="mt-6 text-2xl font-bold text-gray-900">Verify Your Identity</h2>
          <p className="mt-2 text-gray-600">Upload a government ID to become a verified tenant</p>
        </div>

        <div className="bg-yellow-50 rounded-xl p-4 mb-6">
          <p className="text-sm font-medium text-yellow-900 mb-2">Why verify?</p>
          <ul className="text-sm text-yellow-800 space-y-1">
            <li className="flex items-center gap-2"><Shield className="w-4 h-4" /> Get the "Verified Tenant" badge</li>
            <li className="flex items-center gap-2"><Shield className="w-4 h-4" /> Submit trusted reviews</li>
            <li className="flex items-center gap-2"><Shield className="w-4 h-4" /> Earn review rewards</li>
          </ul>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-3 text-red-700">
              <AlertCircle className="w-5 h-5" /><span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select ID Type</label>
              <div className="space-y-2">
                {idTypes.map((type) => (
                  <label key={type.value}
                    className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-all ${
                      idType === type.value ? 'border-gray-900 bg-gray-50' : 'border-gray-300 hover:border-gray-400'
                    }`}>
                    <input type="radio" name="idType" value={type.value}
                      checked={idType === type.value}
                      onChange={(e) => setIdType(e.target.value)}
                      className="w-4 h-4 text-gray-900" />
                    <CreditCard className="w-5 h-5 text-gray-500" />
                    <span className="font-medium text-gray-900">{type.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Upload ID Photo</label>
              <div className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
                idPhoto ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-gray-400'
              }`}>
                {idPhoto ? (
                  <div>
                    <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-2" />
                    <p className="text-green-700 font-medium">Photo uploaded successfully</p>
                    <button type="button" onClick={() => setIdPhoto(null)}
                      className="mt-2 text-sm text-gray-600 hover:text-gray-900">Change photo</button>
                  </div>
                ) : (
                  <label className="cursor-pointer">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600 font-medium">Click to upload or drag and drop</p>
                    <p className="text-sm text-gray-500">PNG, JPG up to 5MB</p>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                )}
              </div>
            </div>

            <button type="submit" disabled={isLoading || !idType || !idPhoto}
              className="w-full py-3 px-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 disabled:opacity-50 flex items-center justify-center gap-2">
              <Shield className="w-5 h-5" />
              {isLoading ? 'Verifying...' : 'Verify My Identity'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link to="/dashboard/student" className="text-gray-600 hover:text-gray-900">Skip for now &rarr;</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyId;

