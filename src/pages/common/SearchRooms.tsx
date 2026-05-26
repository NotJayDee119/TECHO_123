import { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAppData } from '../../context';
import { Search, MapPin, DollarSign, Users, Star, Filter, X } from 'lucide-react';

export default function SearchRooms() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { rooms, boardingHouses, getAvailableRooms, getBoardingHouse } = useAppData();

  const [filters, setFilters] = useState({
    location: searchParams.get('location') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    roomType: searchParams.get('roomType') || '',
    capacity: searchParams.get('capacity') || '',
    amenities: [] as string[],
  });

  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');

  const allAmenities = useMemo(() => {
    const amenitiesSet = new Set<string>();
    rooms.forEach(room => {
      room.amenities.forEach(amenity => amenitiesSet.add(amenity));
    });
    boardingHouses.forEach(bh => {
      bh.amenities.forEach(amenity => amenitiesSet.add(amenity));
    });
    return Array.from(amenitiesSet).sort();
  }, [rooms, boardingHouses]);

  const cities = useMemo(() => {
    const citiesSet = new Set(boardingHouses.map(bh => bh.city));
    return Array.from(citiesSet).sort();
  }, [boardingHouses]);

  const filteredRooms = useMemo(() => {
    let result = getAvailableRooms();

    // Search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(room => {
        const bh = getBoardingHouse(room.boardingHouseId);
        return (
          room.roomNumber.toLowerCase().includes(query) ||
          room.description.toLowerCase().includes(query) ||
          bh?.name.toLowerCase().includes(query) ||
          bh?.city.toLowerCase().includes(query) ||
          bh?.address.toLowerCase().includes(query)
        );
      });
    }

    // Location filter
    if (filters.location) {
      result = result.filter(room => {
        const bh = getBoardingHouse(room.boardingHouseId);
        return bh?.city.toLowerCase().includes(filters.location.toLowerCase());
      });
    }

    // Price filter
    if (filters.minPrice) {
      result = result.filter(room => room.pricePerMonth >= parseFloat(filters.minPrice));
    }
    if (filters.maxPrice) {
      result = result.filter(room => room.pricePerMonth <= parseFloat(filters.maxPrice));
    }

    // Room type filter
    if (filters.roomType) {
      result = result.filter(room => room.type === filters.roomType);
    }

    // Capacity filter
    if (filters.capacity) {
      result = result.filter(room => room.capacity >= parseInt(filters.capacity));
    }

    // Amenities filter
    if (filters.amenities.length > 0) {
      result = result.filter(room => {
        const bh = getBoardingHouse(room.boardingHouseId);
        const allRoomAmenities = [...room.amenities, ...(bh?.amenities || [])];
        return filters.amenities.every(amenity => allRoomAmenities.includes(amenity));
      });
    }

    return result;
  }, [rooms, filters, searchQuery, getAvailableRooms, getBoardingHouse]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Trigger re-filter by updating state
    setFilters({ ...filters });
  };

  const handleAmenityToggle = (amenity: string) => {
    setFilters(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const clearFilters = () => {
    setFilters({
      location: '',
      minPrice: '',
      maxPrice: '',
      roomType: '',
      capacity: '',
      amenities: [],
    });
    setSearchQuery('');
  };

  const hasActiveFilters = 
    filters.location || 
    filters.minPrice || 
    filters.maxPrice || 
    filters.roomType || 
    filters.capacity || 
    filters.amenities.length > 0 ||
    searchQuery;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Search Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search by location, property name, or room..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={`px-6 py-3 rounded-lg flex items-center gap-2 ${
                showFilters || hasActiveFilters
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Filter className="w-5 h-5" />
              Filters
              {hasActiveFilters && !showFilters && (
                <span className="ml-1 px-2 py-0.5 bg-white text-blue-500 rounded-full text-xs font-semibold">
                  Active
                </span>
              )}
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Filters</h3>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-blue-500 hover:text-blue-600 flex items-center gap-1"
                >
                  <X className="w-4 h-4" />
                  Clear all
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  Location
                </label>
                <select
                  value={filters.location}
                  onChange={e => setFilters(prev => ({ ...prev, location: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Cities</option>
                  {cities.map(city => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <DollarSign className="w-4 h-4 inline mr-1" />
                  Price Range (PHP)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.minPrice}
                    onChange={e => setFilters(prev => ({ ...prev, minPrice: e.target.value }))}
                    className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.maxPrice}
                    onChange={e => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
                    className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Room Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Room Type
                </label>
                <select
                  value={filters.roomType}
                  onChange={e => setFilters(prev => ({ ...prev, roomType: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Types</option>
                  <option value="single">Single</option>
                  <option value="double">Double</option>
                  <option value="dormitory">Dormitory</option>
                  <option value="studio">Studio</option>
                </select>
              </div>

              {/* Capacity */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Users className="w-4 h-4 inline mr-1" />
                  Min Capacity
                </label>
                <input
                  type="number"
                  min="1"
                  placeholder="Any"
                  value={filters.capacity}
                  onChange={e => setFilters(prev => ({ ...prev, capacity: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Amenities */}
            {allAmenities.length > 0 && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amenities
                </label>
                <div className="flex flex-wrap gap-2">
                  {allAmenities.slice(0, 12).map(amenity => (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => handleAmenityToggle(amenity)}
                      className={`px-3 py-1 rounded-full text-sm ${
                        filters.amenities.includes(amenity)
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {amenity}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold">
            {filteredRooms.length} {filteredRooms.length === 1 ? 'Room' : 'Rooms'} Available
          </h2>
          {hasActiveFilters && (
            <p className="text-gray-600">Showing filtered results</p>
          )}
        </div>

        {filteredRooms.length === 0 ? (
          <div className="text-center py-12">
            <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No rooms found</h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your filters or search query
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms.map(room => {
              const property = getBoardingHouse(room.boardingHouseId);
              if (!property) return null;

              return (
                <div
                  key={room.id}
                  onClick={() => navigate(`/room/${room.id}`)}
                  className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                >
                  <div className="relative h-48">
                    <img
                      src={room.photos[0] || property.photos[0] || 'https://via.placeholder.com/400x300?text=No+Image'}
                      alt={`Room ${room.roomNumber}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 right-2 px-2 py-1 bg-white rounded-full text-sm font-semibold">
                      ₱{room.pricePerMonth.toLocaleString()}/mo
                    </div>
                  </div>

                  <div className="p-4">
                    <h3 className="font-semibold text-lg mb-1">
                      {property.name} - Room {room.roomNumber}
                    </h3>
                    <p className="text-gray-600 text-sm mb-2 flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {property.city}
                    </p>

                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                      <span className="capitalize">{room.type}</span>
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {room.capacity}
                      </span>
                      {property.rating > 0 && (
                        <span className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          {property.rating.toFixed(1)}
                        </span>
                      )}
                    </div>

                    <p className="text-gray-700 text-sm line-clamp-2 mb-3">
                      {room.description}
                    </p>

                    {room.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {room.amenities.slice(0, 3).map(amenity => (
                          <span
                            key={amenity}
                            className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
                          >
                            {amenity}
                          </span>
                        ))}
                        {room.amenities.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                            +{room.amenities.length - 3} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
