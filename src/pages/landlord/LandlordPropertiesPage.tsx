import { Link, useNavigate } from 'react-router-dom';
import { Building2, ArrowLeft, Plus, DoorOpen } from 'lucide-react';
import { useAuth, useAppData } from '../../context';

const LandlordPropertiesPage = () => {
  const { user } = useAuth();
  const { getBoardingHousesByLandlord, getRoomsByBoardingHouse } = useAppData();
  const navigate = useNavigate();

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

        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Building2 className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Properties</h1>
              <p className="text-gray-600">{properties.length} total properties</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/dashboard/landlord/rooms/add')}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <DoorOpen className="w-5 h-5" />
              Add Room
            </button>
            <button
              onClick={() => navigate('/dashboard/landlord/properties/add')}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Add Property
            </button>
          </div>
        </div>

        {properties.length === 0 ? (
          <div className="bg-white rounded-xl p-12 shadow-sm text-center">
            <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No properties yet</h3>
            <p className="text-gray-600 mb-6">Start by adding your first property</p>
            <button
              onClick={() => navigate('/dashboard/landlord/properties/add')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Add Your First Property
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => {
              const rooms = getRoomsByBoardingHouse(property.id);
              return (
                <div key={property.id} className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                  {property.photos.length > 0 && (
                    <img
                      src={property.photos[0]}
                      alt={property.name}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <div className="p-5">
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">{property.name}</h2>
                    <p className="text-gray-600 mb-1">{property.address}</p>
                    <p className="text-gray-500 text-sm mb-3">{property.city}</p>
                    <p className="text-gray-700 text-sm line-clamp-2 mb-4">{property.description}</p>
                    
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <span className="text-sm text-gray-600">
                        {rooms.length} {rooms.length === 1 ? 'room' : 'rooms'}
                      </span>
                      <button
                        onClick={() => navigate(`/dashboard/landlord/rooms/add?propertyId=${property.id}`)}
                        className="text-sm text-blue-500 hover:text-blue-600 font-medium flex items-center gap-1"
                      >
                        <Plus className="w-4 h-4" />
                        Add Room
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default LandlordPropertiesPage;
