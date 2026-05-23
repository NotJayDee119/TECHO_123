import { Heart, Target, Award, Users } from 'lucide-react';

const About = () => {
  const values = [
    {
      icon: Heart,
      title: 'Care & Comfort',
      description: 'We prioritize the comfort and safety of both guests and hosts',
      color: 'from-red-500 to-pink-500',
    },
    {
      icon: Target,
      title: 'Accessibility',
      description: 'Making quality accommodations accessible to everyone',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: Award,
      title: 'Excellence',
      description: 'Committed to providing excellent service and experiences',
      color: 'from-purple-500 to-indigo-500',
    },
    {
      icon: Users,
      title: 'Community',
      description: 'Building a trusted community of hosts and guests',
      color: 'from-green-500 to-emerald-500',
    },
  ];

  return (
    <div className="min-h-screen pt-24 pb-16">
      {/* Hero Section */}
      <section className="bg-gray-50 py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 animate-fade-in">
              About SharedSpace
            </h1>
            <p className="text-xl text-gray-600 leading-relaxed animate-fade-in-delay">
              "Tuluyan" is a beautiful Filipino word that means "a place to stay" or "to settle down." 
              At SharedSpace, we embody this meaning by connecting students and professionals with safe, comfortable, and 
              affordable boarding houses to call home during their studies or work assignments.
            </p>
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-xl shadow-sm p-8 md:p-12 border border-gray-200">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Our Story
              </h2>
              <div className="space-y-4 text-gray-600 text-lg leading-relaxed">
                <p>
                  SharedSpace was born from a simple observation: finding quality, affordable accommodation 
                  shouldn't be complicated. Whether you're a student looking for a boarding house near your 
                  school or a professional seeking long-term housing near your workplace, 
                  everyone deserves a safe and comfortable place to call home.
                </p>
                <p>
                  We created SharedSpace to bridge the gap between property owners who have spaces to offer 
                  and people who need them. Our platform makes it easy for hosts to manage their properties, 
                  bookings, and payments, while giving guests the confidence to find verified, quality 
                  accommodations.
                </p>
                <p>
                  Today, SharedSpace serves hundreds of satisfied guests and hosts across the Philippines, 
                  and we're just getting started. We're building more than just a booking platform - we're 
                  creating a community built on trust, safety, and the Filipino value of hospitality.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Our Values
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              The principles that guide everything we do
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <div
                  key={index}
                  className="bg-gray-50 p-8 rounded-xl hover:bg-gray-100 transition-all duration-300"
                >
                  <div className="w-14 h-14 bg-gray-900 rounded-full flex items-center justify-center mb-6">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{value.title}</h3>
                  <p className="text-gray-600">{value.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 bg-gray-900 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Our Mission</h2>
            <p className="text-xl leading-relaxed text-gray-300">
              To make quality boarding house rentals accessible to students and professionals by connecting them with 
              verified, safe, and affordable properties, while empowering landlords with the tools 
              they need to manage their properties efficiently. We're committed to building a trusted platform that brings 
              people together and creates positive living experiences for all.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;

