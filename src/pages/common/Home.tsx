import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, Heart, ArrowRight } from 'lucide-react';
import { useAppData } from '../../context';
import { formatCurrency } from '../../utils/helpers';

const Home = () => {
  const { rooms, boardingHouses } = useAppData();
  const [searchData, setSearchData] = useState({
    location: '',
    startDate: '',
    endDate: '',
    guests: '',
  });
  const [filters, setFilters] = useState({
    roomType: 'all',
    minPrice: '',
    maxPrice: '',
    availability: 'all',
    accreditation: 'all',
  });
  const [filteredRooms, setFilteredRooms] = useState(rooms);

  const accreditationMap = new Map(
    rooms.map((room, index) => [
      room.id,
      index < 4 ? ['UP', 'DLSU', 'UST', 'PUP'][index % 4] : null,
    ])
  );

  useEffect(() => {
    let filtered = rooms;

    if (searchData.location) {
      const locationLower = searchData.location.toLowerCase();
      filtered = filtered.filter(room => {
        const bh = boardingHouses.find(b => b.id === room.boardingHouseId);
        return bh?.city.toLowerCase().includes(locationLower) || 
               bh?.name.toLowerCase().includes(locationLower);
      });
    }

    if (filters.roomType !== 'all') {
      filtered = filtered.filter(room => room.type === filters.roomType);
    }

    if (filters.availability !== 'all') {
      filtered = filtered.filter(room =>
        filters.availability === 'available' ? room.isAvailable : !room.isAvailable
      );
    }

    if (filters.accreditation !== 'all') {
      filtered = filtered.filter((room) => {
        const isAccredited = Boolean(accreditationMap.get(room.id));
        return filters.accreditation === 'accredited' ? isAccredited : !isAccredited;
      });
    }

    if (filters.minPrice) {
      filtered = filtered.filter(room => room.pricePerMonth >= Number(filters.minPrice));
    }

    if (filters.maxPrice) {
      filtered = filtered.filter(room => room.pricePerMonth <= Number(filters.maxPrice));
    }

    setFilteredRooms(filtered);
  }, [searchData.location, rooms, boardingHouses, filters]);

  const formatDateRange = (start: string, end: string) => {
    if (!start && !end) return 'Add dates';
    if (!end) {
      const date = new Date(start);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    
    const startDate = new Date(start);
    const endDate = new Date(end);
    const startMonth = startDate.toLocaleDateString('en-US', { month: 'short' });
    const endMonth = endDate.toLocaleDateString('en-US', { month: 'short' });
    const startDay = startDate.getDate();
    const endDay = endDate.getDate();
    
    if (startMonth === endMonth) {
      return `${startMonth} ${startDay}-${endDay}`;
    }
    return `${startMonth} ${startDay} - ${endMonth} ${endDay}`;
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Searching with:', searchData);
  };

  // Get room with boarding house info
  const getRoomWithBH = (room: typeof rooms[0]) => {
    const bh = boardingHouses.find(b => b.id === room.boardingHouseId);
    return { ...room, boardingHouse: bh };
  };

  const getSampleAccreditationAbbreviation = (roomId: string) => accreditationMap.get(roomId) || null;

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section with Background Image - Full Height */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1920&q=80"
            alt="Modern Boarding House"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40"></div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 h-full">
          {/* Search Bar at Top Center */}
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-full max-w-4xl px-4">
            <div className="bg-white/20 backdrop-blur-2xl rounded-full shadow-2xl border border-white/30">
              <form onSubmit={handleSearch}>
                <div className="flex flex-col md:flex-row items-center overflow-hidden">
                  {/* Where */}
                  <div className="flex-1 w-full md:w-auto px-6 py-3 border-b md:border-b-0 md:border-r border-white/30">
                    <label className="block text-xs font-semibold text-white mb-1">
                      Where
                    </label>
                    <input
                      type="text"
                      placeholder="Search destinations"
                      value={searchData.location}
                      onChange={(e) => { setSearchData({ ...searchData, location: e.target.value }); }}
                      className="w-full text-sm text-white placeholder-white/70 focus:outline-none bg-transparent"
                    />
                  </div>

                  {/* When (Combined Date Range) */}
                  <div className="flex-1 w-full md:w-auto px-6 py-3 border-b md:border-b-0 md:border-r border-white/30">
                    <label className="block text-xs font-semibold text-white mb-1">
                      When
                    </label>
                    <div className="text-sm text-white">
                      {formatDateRange(searchData.startDate, searchData.endDate)}
                    </div>
                  </div>

                  {/* Who */}
                  <div className="flex-1 w-full md:w-auto px-6 py-3">
                    <label className="block text-xs font-semibold text-white mb-1">
                      Who
                    </label>
                    <input
                      type="number"
                      placeholder="Add guests"
                      value={searchData.guests}
                      onChange={(e) => { setSearchData({ ...searchData, guests: e.target.value }); }}
                      className="w-full text-sm text-white placeholder-white/70 focus:outline-none bg-transparent"
                      min="1"
                    />
                  </div>

                  {/* Search Button */}
                  <button
                    type="submit"
                    className="m-2 p-4 bg-white/90 hover:bg-white text-gray-900 rounded-full transition-colors duration-200 flex-shrink-0"
                    aria-label="Search"
                  >
                    <Search className="w-5 h-5" />
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Left Side - Main Content Card at Bottom Left */}
          <div className="absolute bottom-8 left-4 sm:left-8 max-w-2xl">
            <div className="bg-white/20 backdrop-blur-2xl rounded-3xl p-5 md:p-6 shadow-2xl border border-white/30">
              <div className="mb-3">
                <p className="text-xs font-medium text-white/90 mb-1 tracking-wide uppercase">
                  Boarding House Rentals
                </p>
                <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold text-white leading-tight mb-3">
                  Your Perfect Space Awaits.
                </h1>
                <p className="text-sm md:text-base text-white/90 leading-relaxed mb-4">
                  Discover Premium Boarding Houses: Your Ultimate Long-Term Living Destination, 
                  Where Comfort Meets Affordability.
                </p>
              </div>
              
              <button
                onClick={() => { window.scrollTo({ top: window.innerHeight, behavior: 'smooth' }); }}
                className="group px-6 py-3 bg-white/90 text-gray-900 rounded-full font-semibold text-sm hover:bg-white transition-all duration-300 flex items-center space-x-2 shadow-xl hover:shadow-2xl transform hover:scale-105"
              >
                <span>Find a House</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform duration-300" />
              </button>
            </div>
          </div>
          
          {/* Right Side - Preview Card at Bottom Right */}
          <div className="absolute bottom-8 right-4 sm:right-8 hidden lg:block">
            <div className="bg-white/20 backdrop-blur-2xl rounded-2xl overflow-hidden shadow-2xl w-80 transform hover:scale-105 transition-transform duration-300 border border-white/30">
              <div className="relative h-48">
                <img
                  src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80"
                  alt="Featured Property"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute top-4 right-4 w-12 h-12 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
                  <svg className="w-5 h-5 text-gray-900" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"/>
                  </svg>
                </div>
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-white font-bold text-lg">Featured Living Space</h3>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-white text-base">Premium Accommodation</h4>
                  <button className="text-white/80 hover:text-white transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </button>
                </div>
                <p className="text-white/90 text-sm leading-relaxed">
                  Experience comfort in our carefully selected boarding houses. 
                  Perfect for your long-term stay needs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Boarding Houses Grid */}
      <section className="pt-20 pb-12 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Explore Available Rooms
              </h2>
              <p className="text-gray-600">Hand-picked accommodations for your comfort</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-4 mb-8 grid grid-cols-1 md:grid-cols-5 gap-3">
            <select
              value={filters.roomType}
              onChange={(e) => setFilters({ ...filters, roomType: e.target.value })}
              className="px-3 py-2 rounded-lg border border-gray-300 text-sm"
            >
              <option value="all">All room types</option>
              <option value="single">Single</option>
              <option value="double">Double</option>
              <option value="dormitory">Dormitory</option>
              <option value="studio">Studio</option>
              <option value="bedspacer">Bedspacer</option>
            </select>

            <input
              type="number"
              min="0"
              value={filters.minPrice}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              placeholder="Min price"
              className="px-3 py-2 rounded-lg border border-gray-300 text-sm"
            />

            <input
              type="number"
              min="0"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              placeholder="Max price"
              className="px-3 py-2 rounded-lg border border-gray-300 text-sm"
            />

            <select
              value={filters.availability}
              onChange={(e) => setFilters({ ...filters, availability: e.target.value })}
              className="px-3 py-2 rounded-lg border border-gray-300 text-sm"
            >
              <option value="all">All availability</option>
              <option value="available">Available only</option>
              <option value="unavailable">Unavailable only</option>
            </select>

            <select
              value={filters.accreditation}
              onChange={(e) => setFilters({ ...filters, accreditation: e.target.value })}
              className="px-3 py-2 rounded-lg border border-gray-300 text-sm"
            >
              <option value="all">All accreditation</option>
              <option value="accredited">Accredited only</option>
              <option value="non-accredited">Non-accredited only</option>
            </select>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            {filteredRooms.map((room) => {
              const roomData = getRoomWithBH(room);
              const schoolAbbreviation = getSampleAccreditationAbbreviation(room.id);
              return (
                <Link
                  to={`/room/${room.id}`}
                  key={room.id}
                  className="group cursor-pointer"
                >
                  {/* Image Container */}
                  <div className="relative aspect-[4/3] rounded-xl overflow-hidden mb-2">
                    <img
                      src={room.photos[0] || roomData.boardingHouse?.photos[0]}
                      alt={`Room ${room.roomNumber}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    <button 
                      className="absolute top-3 right-3 p-2 hover:scale-110 transition-transform"
                      aria-label="Add to favorites"
                      onClick={(e) => e.preventDefault()}
                    >
                      <Heart className="w-5 h-5 text-white fill-black/20 hover:fill-red-500 stroke-white hover:stroke-red-500 transition-colors" />
                    </button>
                    {schoolAbbreviation && (
                      <span className="absolute top-3 left-3 px-2 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-semibold">
                        Accredited • {schoolAbbreviation}
                      </span>
                    )}
                    {!room.isAvailable && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="text-white font-semibold">Not Available</span>
                      </div>
                    )}
                  </div>

                  {/* Property Details */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900 truncate text-sm">
                        {roomData.boardingHouse?.city}
                      </h3>
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 fill-current text-gray-900" />
                        <span className="text-xs font-medium text-gray-900">
                          {room.rating}
                        </span>
                      </div>
                    </div>
                    <p className="text-gray-600 text-xs truncate">
                      {roomData.boardingHouse?.name} - Room {room.roomNumber}
                    </p>
                    <p className="text-gray-600 text-xs">
                      {room.totalReviews} reviews • {room.type}
                    </p>
                    <p className="font-semibold text-gray-900 text-sm">
                      {formatCurrency(room.pricePerMonth)} <span className="font-normal text-gray-600">/ month</span>
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
