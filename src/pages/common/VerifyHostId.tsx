import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Building2, CheckCircle, FileText, MapPin, Shield, Upload, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context';

const VerifyHostId = () => {
  const navigate = useNavigate();
  const { user, verifyLandlordId } = useAuth();
  const [documentType, setDocumentType] = useState('');
  const [validIdPhoto, setValidIdPhoto] = useState<string | null>(null);
  const [businessPermitPhoto, setBusinessPermitPhoto] = useState<string | null>(null);
  const [addressProofPhoto, setAddressProofPhoto] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const readAsDataUrl = (file: File, callback: (value: string) => void) => {
    const reader = new FileReader();
    reader.onloadend = () => callback(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (value: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readAsDataUrl(file, setter);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user || user.role !== 'landlord') {
      setError('Please sign in as a landlord first.');
      return;
    }
    if (!documentType || !validIdPhoto || !businessPermitPhoto || !addressProofPhoto) {
      setError('Please complete all required fields and uploads.');
      return;
    }

    setIsSubmitting(true);
    const result = await verifyLandlordId(
      user.id,
      documentType,
      validIdPhoto,
      businessPermitPhoto,
      addressProofPhoto
    );
    setIsSubmitting(false);

    if (!result.success) {
      setError(result.error || 'Verification failed.');
      return;
    }

    setSuccess(true);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 pt-24 px-4">
        <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-green-100 text-green-700 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Documents Submitted</h1>
          <p className="text-gray-600 mt-2">Your landlord account is verified. You can now complete your listing and publish it live.</p>
          <Link
            to="/dashboard/landlord"
            className="inline-block mt-6 px-5 py-2.5 rounded-lg bg-gray-900 text-white font-medium hover:bg-gray-800"
          >
            Continue to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-gray-900 font-bold text-2xl">
            <Building2 className="w-8 h-8" />
            <span>SharedSpace</span>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mt-6">Submit Valid ID and Property Documents</h1>
          <p className="text-gray-600 mt-2">Required before your landlord listings can go live.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          {error && (
            <div className="mb-5 p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Property document type</label>
              <select
                required
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
              >
                <option value="">Select document type</option>
                <option value="land_title">Land Title</option>
                <option value="lease_contract">Lease Contract</option>
                <option value="barangay_clearance">Barangay Clearance</option>
                <option value="tax_declaration">Tax Declaration</option>
              </select>
            </div>

            <label className="block rounded-lg border border-gray-300 p-4 cursor-pointer hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-gray-700" />
                <div>
                  <p className="font-medium text-gray-900">Upload Valid Government ID</p>
                  <p className="text-xs text-gray-500">Required</p>
                </div>
              </div>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e, setValidIdPhoto)} />
              {validIdPhoto && <p className="text-xs text-green-700 mt-2">Uploaded</p>}
            </label>

            <label className="block rounded-lg border border-gray-300 p-4 cursor-pointer hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-gray-700" />
                <div>
                  <p className="font-medium text-gray-900">Upload Business Permit</p>
                  <p className="text-xs text-gray-500">Required</p>
                </div>
              </div>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e, setBusinessPermitPhoto)} />
              {businessPermitPhoto && <p className="text-xs text-green-700 mt-2">Uploaded</p>}
            </label>

            <label className="block rounded-lg border border-gray-300 p-4 cursor-pointer hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-gray-700" />
                <div>
                  <p className="font-medium text-gray-900">Upload Proof of Address</p>
                  <p className="text-xs text-gray-500">Required</p>
                </div>
              </div>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e, setAddressProofPhoto)} />
              {addressProofPhoto && <p className="text-xs text-green-700 mt-2">Uploaded</p>}
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-lg bg-gray-900 text-white font-medium hover:bg-gray-800 disabled:opacity-50 flex justify-center items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              {isSubmitting ? 'Submitting...' : 'Submit Verification Documents'}
            </button>

            {/* Skip Button */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500">or</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/dashboard/landlord')}
              className="w-full py-2.5 rounded-lg border-2 border-gray-300 text-gray-700 font-medium hover:bg-gray-50 flex justify-center items-center gap-2"
            >
              Skip for Now
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm">
              <p className="text-yellow-900 font-medium mb-1">⚠️ Verification Benefits</p>
              <ul className="text-yellow-800 space-y-1 text-xs">
                <li>• <strong>Unverified:</strong> Can post only 1 room</li>
                <li>• <strong>Verified:</strong> Unlimited room postings</li>
                <li>• <strong>Verified:</strong> Higher trust from tenants</li>
                <li>• You can verify later from your dashboard</li>
              </ul>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default VerifyHostId;
