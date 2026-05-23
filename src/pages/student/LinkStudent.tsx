// Link Collaborator Page - For parents to link a collaborator account
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Building2, AlertCircle, CheckCircle, UserPlus, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context';

const LinkStudent = () => {
  const { user, linkStudent } = useAuth();
  const [studentEmail, setStudentEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!user) {
      setError('You must be logged in as a parent');
      setIsLoading(false);
      return;
    }

    const result = await linkStudent(user.id, studentEmail);
    setIsLoading(false);

    if (result.success) {
      setSuccess(true);
    } else {
      setError(result.error || 'Failed to send invitation');
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center py-12 px-4 pt-24">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Invitation Sent!</h2>
            <p className="text-gray-600 mb-6">
              We've sent an invitation to <strong>{studentEmail}</strong>. 
              They will receive instructions to create their collaborator account and link it to yours.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => { setSuccess(false); setStudentEmail(''); }}
                className="w-full py-3 px-4 bg-gray-100 text-gray-900 rounded-xl font-semibold hover:bg-gray-200"
              >
                Link Another Collaborator
              </button>
              <Link to="/dashboard/parent"
                className="w-full py-3 px-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 flex items-center justify-center gap-2">
                Go to Dashboard <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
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
          <h2 className="mt-6 text-2xl font-bold text-gray-900">Link a Collaborator Account</h2>
          <p className="mt-2 text-gray-600">Connect a collaborator account to your parent account</p>
        </div>

        <div className="bg-blue-50 rounded-xl p-4 mb-6">
          <p className="text-sm font-medium text-blue-900 mb-2">Why link accounts?</p>
          <ul className="text-sm text-blue-800 space-y-1">
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Your collaborator can confirm move-ins</li>
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4" /> They can submit verified reviews</li>
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4" /> You book, they stay - seamless process</li>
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Collaborator Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="email" required value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900"
                  placeholder="collaborator@example.com" />
              </div>
              <p className="mt-2 text-sm text-gray-500">
                Enter your collaborator's email. They will receive an invitation to create or link their account.
              </p>
            </div>

            <button type="submit" disabled={isLoading}
              className="w-full py-3 px-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 flex items-center justify-center gap-2 disabled:opacity-50">
              <UserPlus className="w-5 h-5" />
              {isLoading ? 'Sending Invitation...' : 'Send Invitation'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link to="/dashboard/parent" className="text-gray-600 hover:text-gray-900">Skip for now {'->'}</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LinkStudent;

