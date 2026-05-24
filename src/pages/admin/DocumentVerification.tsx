// Admin Document Verification Page
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, useAppData } from '../../context';
import type { StudentUser, LandlordUser } from '../../types';
import { Shield, FileText, CheckCircle, XCircle, LogOut, Users, Building2, Clock, Eye, AlertCircle, User } from 'lucide-react';
import { formatDate } from '../../utils/helpers';

interface PendingVerification {
  userId: string;
  userName: string;
  userEmail: string;
  userRole: 'student' | 'landlord';
  documents: {
    type: string;
    url: string;
    submittedAt: string;
  }[];
  submittedAt: string;
}

const DocumentVerification = () => {
  const navigate = useNavigate();
  const { user, logout, getStudents, getLandlords } = useAuth();
  const { approveDocument, rejectDocument } = useAppData();
  const [selectedUser, setSelectedUser] = useState<PendingVerification | null>(null);
  const [viewingDocument, setViewingDocument] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [pendingStudents, setPendingStudents] = useState<PendingVerification[]>([]);
  const [pendingLandlords, setPendingLandlords] = useState<PendingVerification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPendingVerifications = async () => {
      try {
        const students = await getStudents();
        const landlords = await getLandlords();

        // Get pending student verifications
        const studentVerifications: PendingVerification[] = students
          .filter((s: StudentUser) => s.governmentIdPhoto && !s.isVerified)
          .map((s: StudentUser) => ({
            userId: s.id,
            userName: `${s.firstName} ${s.lastName}`,
            userEmail: s.email,
            userRole: 'student' as const,
            documents: [
              {
                type: s.governmentIdType || 'government_id',
                url: s.governmentIdPhoto || '',
                submittedAt: s.createdAt,
              }
            ],
            submittedAt: s.createdAt,
          }));

        // Get pending landlord verifications
        const landlordVerifications: PendingVerification[] = landlords
          .filter((l: LandlordUser) => (l.businessPermitPhoto || l.propertyDocumentPhoto) && !l.isVerified)
          .map((l: LandlordUser) => {
            const docs = [];
            if (l.businessPermitPhoto) {
              docs.push({
                type: 'business_permit',
                url: l.businessPermitPhoto,
                submittedAt: l.createdAt,
              });
            }
            if (l.propertyDocumentPhoto) {
              docs.push({
                type: l.propertyDocumentType || 'property_document',
                url: l.propertyDocumentPhoto,
                submittedAt: l.createdAt,
              });
            }
            return {
              userId: l.id,
              userName: `${l.firstName} ${l.lastName}`,
              userEmail: l.email,
              userRole: 'landlord' as const,
              documents: docs,
              submittedAt: l.createdAt,
            };
          });

        setPendingStudents(studentVerifications);
        setPendingLandlords(landlordVerifications);
      } catch (error) {
        console.error('Error loading pending verifications:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user && user.role === 'admin') {
      loadPendingVerifications();
    }
  }, [user, getStudents, getLandlords]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <Link to="/login" className="text-gray-900 font-semibold hover:underline">Go to Login</Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-gray-300 border-t-gray-900 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading verifications...</p>
        </div>
      </div>
    );
  }

  const allPending = [...pendingStudents, ...pendingLandlords].sort(
    (a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime()
  );

  const handleLogout = () => { logout(); navigate('/'); };

  const handleApprove = async (verification: PendingVerification) => {
    if (approveDocument) {
      await approveDocument(verification.userId, verification.userRole);
      setSelectedUser(null);
      // Refresh page or update state
      window.location.reload();
    }
  };

  const handleReject = async () => {
    if (selectedUser && rejectDocument) {
      await rejectDocument(selectedUser.userId, selectedUser.userRole, rejectionReason);
      setShowRejectionModal(false);
      setSelectedUser(null);
      setRejectionReason('');
      // Refresh page or update state
      window.location.reload();
    }
  };

  const getDocumentTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'philsys': 'PhilSys National ID',
      'drivers_license': "Driver's License",
      'passport': 'Passport',
      'government_id': 'Government ID',
      'business_permit': 'Business Permit',
      'land_title': 'Land Title',
      'lease_contract': 'Lease Contract',
      'barangay_clearance': 'Barangay Clearance',
      'tax_declaration': 'Tax Declaration',
      'property_document': 'Property Document',
    };
    return labels[type] || type;
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Document Verification</h1>
              <p className="text-gray-600">Review and approve user documents</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link
              to="/dashboard/admin"
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-blue-600"
            >
              <Shield className="w-5 h-5" /> Back to Dashboard
            </Link>
            <button onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-red-600">
              <LogOut className="w-5 h-5" /> Logout
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">{allPending.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Students</p>
                <p className="text-2xl font-bold text-gray-900">{pendingStudents.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <Building2 className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Landlords</p>
                <p className="text-2xl font-bold text-gray-900">{pendingLandlords.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Pending Verifications List */}
        <div className="bg-white rounded-xl shadow-sm">
          <div className="p-6 border-b border-gray-100 flex items-center gap-2">
            <Clock className="w-5 h-5 text-yellow-600" />
            <h2 className="text-xl font-bold text-gray-900">Pending Verifications</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {allPending.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-300" />
                <p>No pending document verifications</p>
              </div>
            ) : (
              allPending.map((verification) => (
                <div key={verification.userId} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          verification.userRole === 'student' ? 'bg-blue-100' : 'bg-green-100'
                        }`}>
                          {verification.userRole === 'student' ? (
                            <User className="w-5 h-5 text-blue-600" />
                          ) : (
                            <Building2 className="w-5 h-5 text-green-600" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{verification.userName}</p>
                          <p className="text-sm text-gray-500">{verification.userEmail}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          verification.userRole === 'student' 
                            ? 'bg-blue-100 text-blue-700' 
                            : 'bg-green-100 text-green-700'
                        }`}>
                          {verification.userRole === 'student' ? 'Student' : 'Landlord'}
                        </span>
                      </div>

                      <div className="ml-13 space-y-2">
                        <p className="text-sm text-gray-600">
                          Submitted: {formatDate(verification.submittedAt)}
                        </p>
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-gray-700">Documents:</p>
                          {verification.documents.map((doc, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-sm">
                              <FileText className="w-4 h-4 text-gray-400" />
                              <span className="text-gray-700">{getDocumentTypeLabel(doc.type)}</span>
                              <button
                                onClick={() => setViewingDocument(doc.url)}
                                className="text-blue-600 hover:text-blue-700 flex items-center gap-1"
                              >
                                <Eye className="w-4 h-4" /> View
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleApprove(verification)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" /> Approve
                      </button>
                      <button
                        onClick={() => {
                          setSelectedUser(verification);
                          setShowRejectionModal(true);
                        }}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2"
                      >
                        <XCircle className="w-4 h-4" /> Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Document Viewer Modal */}
      {viewingDocument && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900">Document Preview</h3>
              <button
                onClick={() => setViewingDocument(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6">
              <img
                src={viewingDocument}
                alt="Document"
                className="w-full h-auto rounded-lg"
              />
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {showRejectionModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Reject Documents</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Please provide a reason for rejecting {selectedUser.userName}'s documents:
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 mb-4"
              rows={4}
              placeholder="e.g., Document is blurry, expired, or doesn't match the required type..."
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowRejectionModal(false);
                  setRejectionReason('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={!rejectionReason.trim()}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Reject Documents
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentVerification;
