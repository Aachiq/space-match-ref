import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageMeta from '../components/seo/PageMeta';

interface VirtualStore {
  id: string;
  name: string;
  description: string;
  image: string;
  rating: number;
  reviews: number;
  style: string;
  iframe_url: string;
}

const VirtualStoresListPage: React.FC = () => {
  const [stores, setStores] = useState<VirtualStore[]>([]);
  const [loading, setLoading] = useState(true);
  const DESCRIPTION = "Explore virtual stores at Marahb, featuring immersive 3D environments where you can browse and visualize our luxury furniture collections.";

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/virtual-stores`);
      const data = await response.json();
      if (data.success) {
        setStores(data.stores);
      }
    } catch (error) {
      console.error('Error fetching stores:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 relative">
      <PageMeta title="Virtual Stores List" desc={DESCRIPTION}/>
      
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h1 className="font-serif text-4xl md:text-5xl mb-4 text-gray-900">
              Virtual Showrooms
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Experience our furniture collections in immersive virtual environments. Browse different 
              styles and visualize how our pieces work together in realistic settings.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {stores.map((store, index) => (
              <motion.div
                key={store.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-300"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-white-100 flex items-center justify-center p-8">
                  <img 
                    src={store.image} 
                    alt={store.name} 
                    className="w-full h-full object-contain transition-transform duration-300 hover:scale-105"
                  />
                  <div className="absolute top-4 left-4 bg-stone-600/90 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center">
                    <Eye className="w-3 h-3 mr-1" />
                    Virtual Tour
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-medium text-xl mb-2 text-gray-900">{store.name}</h3>
                  <p className="text-gray-600 mb-4">{store.description}</p>
                  <Link
                    to={`/virtual-stores/${store.id}`}
                    className="w-full bg-gradient-to-r from-stone-700 to-stone-800 hover:from-stone-800 hover:to-stone-900 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center shadow-md hover:shadow-lg transform hover:scale-[1.02]"
                  >
                    <span>Explore Store</span>
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const features = [
    { icon: Eye, title: '360° Tours', desc: 'Immersive virtual experiences' },
    { icon: Sparkles, title: 'Interactive Design', desc: 'Touch and explore furniture' },
    { icon: Bell, title: 'Real-time Updates', desc: 'Latest collections first' }
  ];

  return (
    <>
      <PageMeta title="Virtual Stores List" desc={DESCRIPTION}/>
      <ComingSoonOverlay
        title="Virtual Stores"
        subtitle="Coming Soon"
        description="Experience luxury furniture in immersive 3D environments. Walk through virtual showrooms and visualize pieces in your space."
        icon={Sparkles}  
        features={features}
        backgroundContent={backgroundContent}
        notificationMessage="Be the first to explore our virtual showrooms"
        emailService={handleEmailSubmit}
        showForm={false}
      />
    </>
  );
};

export default VirtualStoresListPage;