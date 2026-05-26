import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth, useAppData } from '../../context';
import { DoorOpen, FileText, Image, Plus, X, DollarSign } from 'lucide-react';

export default function AddRoomPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const boardingHouseId = searchParams.get('propertyId');
  
  const { user } = useAuth();
  const { createRoom, getBoardingHouse, boardingHouses } = useAppData();

  const [formData, setFormData] = useState({
    roomNumber: '',
    type: 'single' as 'single' | 'double' | 'dormitory' | 'studio',
    capacity: 1,
    pricePerMonth: 0,
    description: '',
    amenities: [] as string[],
    photos: [] as string[],
  });

  const [newAmenity, setNewAmenity] = useState('');
  const [newPhoto, setNewPhoto] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [selectedProperty, setSelectedProperty] = useState(boardingHouseId || '');

  const property = selectedProperty ? getBoardingHouse(selectedProperty) : null;
  const landlordProperties = boardingHouses.filter(bh => bh.landlordId === user?.id);

  useEffect(() => {
    if (boardingHouseId) {
      setSelectedProperty(boardingHouseId);
    }
  }, [boardingHouseId]);

  const commonAmenities = [
    'Private Bathroom',
    'Air Conditioning',
    'WiFi',
    'Desk',
    'Closet',
    'Window',
    'Balcony',
    'Mini Fridge',
    'TV',
    'Fan',
  ];

  const roomTypes = [
    { value: 'single', label: 'Single Room', capacity: 1 },
    { value: 'double', label: 'Double Room', capacity: 2 },
    { value: 'dormitory', label: 'Dormitory', capacity: 4 },
    { value: 'studio', label: 'Studio', capacity: 1 },
  ];

  const handleAddAmenity = (amenity: string) => {
    if (amenity && !formData.amenities.includes(amenity)) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, amenity],
      }));
      setNewAmenity('');
    }
  };

  const handleRemoveAmenity = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.filter(a => a !== amenity),
    }));
  };

  const handleAddPhoto = () => {
    if (newPhoto && !formData.photos.includes(newPhoto)) {
      setFormData(prev => ({
        ...prev,
        photos: [...prev.photos, newPhoto],
      }));
      setNewPhoto('');
    }
  };

  const handleRemovePhoto = (photo: string) => {
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter(p => p !== photo),
    }));
  };

  const handleTypeChange = (type: typeof formData.type) => {
    const roomType = roomTypes.find(rt => rt.value === type);
    setFormData(prev => ({
      ...prev,
      type,
      capacity: roomType?.capacity || 1,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user) {
      setError('You must be logged in to add a room');
      return;
    }

    if (!selectedProperty) {
      setError('Please select a property');
      return;
    }

    if (!formData.roomNumber || !formData.description || formData.pricePerMonth <= 0) {
      setError('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);

    try {
      createRoom({
        ...formData,
        boardingHouseId: selectedProperty,
      });

      navigate('/dashboard/landlord/properties');
    } catch (err) {
      setError('Failed to create room. Please try again.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (landlordProperties.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <DoorOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">No Properties Yet</h2>
            <p className="text-gray-600 mb-6">
              You need to add a property before you can add rooms.
            </p>
            <button
              onClick={() => navigate('/dashboard/landlord/properties/add')}
              className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              Add Your First Property
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-6">
          <button
            onClick={() => navigate('/dashboard/landlord/properties')}
            className="text-gray-600 hover:text-gray-900 flex items-center gap-2"
          >
            ← Back to Properties
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold mb-6">Add New Room</h1>

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Property Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Property *
              </label>
              <select
                value={selectedProperty}
                onChange={e => setSelectedProperty(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Choose a property...</option>
                {landlordProperties.map(property => (
                  <option key={property.id} value={property.id}>
                    {property.name} - {property.city}
                  </option>
                ))}
              </select>
              {property && (
                <p className="mt-2 text-sm text-gray-600">
                  {property.address}, {property.city}
                </p>
              )}
            </div>

            {/* Room Details */}
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <DoorOpen className="w-5 h-5" />
                Room Details
              </h2>

              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Room Number *
                    </label>
                    <input
                      type="text"
                      value={formData.roomNumber}
                      onChange={e => setFormData(prev => ({ ...prev, roomNumber: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., 101, A1, Room 5"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Room Type *
                    </label>
                    <select
                      value={formData.type}
                      onChange={e => handleTypeChange(e.target.value as typeof formData.type)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    >
                      {roomTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Capacity *
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={formData.capacity}
                      onChange={e => setFormData(prev => ({ ...prev, capacity: parseInt(e.target.value) || 1 }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      Price per Month (PHP) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="100"
                      value={formData.pricePerMonth}
                      onChange={e => setFormData(prev => ({ ...prev, pricePerMonth: parseFloat(e.target.value) || 0 }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., 5000"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description *
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Describe the room, its features, condition, etc."
                    required
                  />
                </div>
              </div>
            </div>

            {/* Amenities */}
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Room Amenities
              </h2>

              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {commonAmenities.map(amenity => (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => handleAddAmenity(amenity)}
                      className={`px-3 py-1 rounded-full text-sm ${
                        formData.amenities.includes(amenity)
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {amenity}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newAmenity}
                    onChange={e => setNewAmenity(e.target.value)}
                    onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), handleAddAmenity(newAmenity))}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Add custom amenity"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddAmenity(newAmenity)}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add
                  </button>
                </div>

                {formData.amenities.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.amenities.map(amenity => (
                      <span
                        key={amenity}
                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm flex items-center gap-2"
                      >
                        {amenity}
                        <button
                          type="button"
                          onClick={() => handleRemoveAmenity(amenity)}
                          className="hover:text-blue-900"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Photos */}
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Image className="w-5 h-5" />
                Room Photos
              </h2>

              <div className="space-y-4">
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={newPhoto}
                    onChange={e => setNewPhoto(e.target.value)}
                    onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), handleAddPhoto())}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter photo URL"
                  />
                  <button
                    type="button"
                    onClick={handleAddPhoto}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add
                  </button>
                </div>

                {formData.photos.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {formData.photos.map((photo, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={photo}
                          alt={`Room ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(photo)}
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={() => navigate('/dashboard/landlord/properties')}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Creating...' : 'Create Room'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
