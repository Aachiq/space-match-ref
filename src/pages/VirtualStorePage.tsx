import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Star, Eye as Eye360, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';
import PageMeta from '../components/seo/PageMeta';

interface VirtualStore {
  id: string;
  name: string;
  description: string;
  image: string;
  banner_image: string;
  rating: number;
  reviews: number;
  style: string;
  iframe_url: string;
}

const VirtualStorePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [store, setStore] = useState<VirtualStore | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchStore(id);
    }
  }, [id]);

  const fetchStore = async (storeId: string) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/virtual-stores?id=${storeId}`);
      const data = await response.json();
      if (data.success) {
        setStore(data.store);
      }
    } catch (error) {
      console.error('Error fetching store:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container-custom py-20 text-center">Loading...</div>;
  }
  
  if (!store) {
    return (
      <div className="container-custom py-20 text-center">
        <h2 className="font-serif text-3xl mb-4">Store Not Found</h2>
        <p className="mb-8">The virtual store you're looking for doesn't exist.</p>
        <Link to="/virtual-stores" className="btn-primary">
          Browse All Stores
        </Link>
      </div>
    );
  }

  const DESCRIPTION = `Explore the ${store.name} virtual store, featuring a curated selection of furniture and decor in an immersive 3D environment.`;

  return (
    <div className="bg-primary-50">
      <PageMeta title={`${store.name} - Virtual Store`} desc={DESCRIPTION}/>
      
      <div className="bg-white border-b border-gray-200">
        <div className="container-custom py-6">
          <Link 
            to="/virtual-stores" 
            className="inline-flex items-center text-gray-600 hover:text-stone-600 transition-colors"
          >
            <ArrowLeft size={18} className="mr-2" />
            Back to All Stores
          </Link>
        </div>
      </div>

      <div className="relative">
        <div className="absolute inset-0 z-10" />
        <div 
          className="h-[300px] bg-cover bg-center"
          style={{ backgroundImage: `url('${store.banner_image}')`,}}
        ></div>
        <div className="container-custom relative z-20 -mt-24">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-lg shadow-md p-8"
          >
            <h1 className="font-serif text-3xl md:text-4xl mb-2">{store.name}</h1>
            <p className="text-gray-600 mb-4">{store.description}</p>
          </motion.div>
        </div>
      </div>

      <div className="container-custom py-12">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="bg-white rounded-lg overflow-hidden shadow-lg"
        >
          <div className="p-6 border-b border-gray-200">
            <h2 className="font-serif text-2xl mb-2">Virtual Showroom Experience</h2>
            <p className="text-gray-600">
              Navigate through our virtual environment using your mouse or touch.
            </p>
          </div>
          <div className="aspect-[16/9] bg-gray-900 relative">
            <iframe 
              src={store.iframe_url}
              width="100%" 
              height="100%"
              frameBorder="0"
              allowFullScreen
              className="w-full h-full"
              title={`${store.name} - Virtual Store`}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default VirtualStorePage;