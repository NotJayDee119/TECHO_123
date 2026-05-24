// Link Student Page - For parents to invite/link a student account
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Building2, AlertCircle, CheckCircle, UserPlus, ArrowRight, Copy } from 'lucide-react';
import { useAuth } from '../../context';
import { sendStudentInvitation } from '../../lib/supabase';

type LinkResult =
  | { kind: 'idle' }
  | { kind: 'already_linked' }
  | { kind: 'linked' }
  | { kind: 'invited'; link?: string };

const LinkStudent = () => {
  const { user } = useAuth();
  const [studentEmail, setStudentEmail] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<LinkResult>({ kind: 'idle' });
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult({ kind: 'idle' });

    if (!user || user.role !== 'parent') {
      setError('You must be logged in as a parent.');
      return;
    }

    setIsLoading(true);
    const parentName = `${user.firstName} ${user.lastName}`.trim() || user.email;
    const res = await sendStudentInvitation(user.id, user.email, parentName, studentEmail);
    setIsLoading(false);

    if (!res.success) {
      setError(res.error || 'Failed to send invitation.');
      return;
    }

    if (res.alreadyLinked) {
      setResult({ kind: 'already_linked' });
    } else if (res.linkedStudentId) {
      setResult({ kind: 'linked' });
    } else {
      setResult({ kind: 'invited', link: res.invitationLink });
    }
  };

  const copyLink = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (result.kind !== 'idle') {
    const title =
      result.kind === 'already_linked'
        ? 'Already Linked'
        : result.kind === 'linked'
        ? 'Student Linked!'
        : 'Invitation Sent!';

    const message =
      result.kind === 'already_linked'
        ? `${studentEmail} is already linked to your parent account.`
        : result.kind === 'linked'
        ? `${studentEmail} already had a student account on SharedSpace and is now linked to you. You can monitor their bookings, payments, and reviews from your dashboard.`
        : `We sent an invitation to ${studentEmail}. They have 7 days to accept the invitation and create their student account.`;

    const link = result.kind === 'invited' ? result.link : undefined;

    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center py-12 px-4 pt-24">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
            <p className="text-gray-600 mb-6">{message}</p>

            {link && (
              <div className="mb-6 text-left">
                <p className="text-xs font-medium text-gray-500 mb-2">Direct invitation link:</p>
                <div className="flex items-center gap-2 p-3 bg-gray-50 border border-gray-200 rounded-xl">
                  <code className="flex-1 text-xs text-gray-700 truncate">{link}</code>
                  <button
                    onClick={() => copyLink(link)}
                    className="px-3 py-1.5 bg-gray-900 text-white text-xs rounded-lg hover:bg-gray-800 flex items-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <button
                onClick={() => { setResult({ kind: 'idle' }); setStudentEmail(''); }}
                className="w-full py-3 px-4 bg-gray-100 text-gray-900 rounded-xl font-semibold hover:bg-gray-200"
              >
                Link Another Student
              </button>
              <Link
                to="/dashboard/parent"
                className="w-full py-3 px-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 flex items-center justify-center gap-2"
              >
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
          <h2 className="mt-6 text-2xl font-bold text-gray-900">Link a Student Account</h2>
          <p className="mt-2 text-gray-600">Invite or connect a student to your parent account</p>
        </div>

        <div className="bg-blue-50 rounded-xl p-4 mb-6">
          <p className="text-sm font-medium text-blue-900 mb-2">Why link accounts?</p>
          <ul className="text-sm text-blue-800 space-y-1">
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Your student can confirm move-ins</li>
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4" /> They can submit verified reviews and earn rewards</li>
            <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4" /> You book + monitor, they stay — payments stay shared</li>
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Student Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  required
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900"
                  placeholder="student@example.com"
                />
              </div>
              <p className="mt-2 text-sm text-gray-500">
                If they already have a SharedSpace student account, we'll link directly. Otherwise we'll email them an invitation.
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <UserPlus className="w-5 h-5" />
              {isLoading ? 'Sending Invitation...' : 'Send Invitation'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link to="/dashboard/parent" className="text-gray-600 hover:text-gray-900">Skip for now →</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LinkStudent;
