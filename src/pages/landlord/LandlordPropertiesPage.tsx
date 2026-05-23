import { Link } from 'react-router-dom';
import { Building2, ArrowLeft } from 'lucide-react';
import { useAuth, useAppData } from '../../context';

const LandlordPropertiesPage = () => {
  const { user } = useAuth();
  const { getBoardingHousesByLandlord } = useAppData();

  if (!user || user.role !== 'landlord') {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <Link to="/login" className="text-gray-900 font-semibold hover:underline">Go to Login</Link>
        </div>
      </div>
    );
  }

  const properties = getBoardingHousesByLandlord(user.id);

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link to="/dashboard/landlord" className="inline-flex items-center gap-2 text-gray-700 hover:text-gray-900">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>

        <div className="flex items-center gap-3 mb-8">
          <Building2 className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Properties</h1>
            <p className="text-gray-600">{properties.length} total properties</p>
          </div>
        </div>

        {properties.length === 0 ? (
          <div className="bg-white rounded-xl p-8 shadow-sm text-center text-gray-600">
            No properties yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => (
              <div key={property.id} className="bg-white rounded-xl p-5 shadow-sm">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">{property.name}</h2>
                <p className="text-gray-600 mb-1">{property.address}</p>
                <p className="text-gray-500 text-sm mb-3">{property.city}</p>
                <p className="text-gray-700 text-sm line-clamp-3">{property.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LandlordPropertiesPage;
