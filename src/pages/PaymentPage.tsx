import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Package, 
  Heart, 
  CreditCard, 
  MapPin, 
  HelpCircle,
  LogOut,
  Plus,
  Edit,
  Trash2,
  AlertCircle,
  Shield,
  Home,
  User,
  MessageCircle,
  X
} from 'lucide-react';
import { paymentService, PaymentMethod } from '../services/paymentService';
import PageMeta from '../components/seo/PageMeta';
import AddCardModal from '../components/payment/AddCardModal';

const PaymentPage: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddCardModal, setShowAddCardModal] = useState(false);

  // Check if user is authenticated and fetch user data
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('access_token');
      
      if (!token) {
        navigate('/signin', { 
          state: { message: 'Please sign in to access your dashboard.' }
        });
        return;
      }

      try {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/auth/me`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const userData = await response.json();
          setCurrentUser(userData.user);
        } else {
          localStorage.removeItem('access_token');
          navigate('/signin', { 
            state: { message: 'Session expired. Please sign in again.' }
          });
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
        localStorage.removeItem('access_token');
        navigate('/signin', { 
          state: { message: 'An error occurred. Please sign in again.' }
        });
      }
    };

    checkAuth();
  }, [navigate]);

  // Fetch payment methods when user is loaded
  useEffect(() => {
    if (currentUser) {
      fetchPaymentMethods();
    }
  }, [currentUser]);

  const fetchPaymentMethods = async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedPaymentMethods = await paymentService.getUserPaymentMethods();
      setPaymentMethods(fetchedPaymentMethods);
    } catch (err: any) {
      console.error('Error fetching payment methods:', err);
      setError('Failed to load payment methods. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle logout
  const handleLogout = async () => {
    setIsLoggingOut(true);
    
    try {
      const token = localStorage.getItem('access_token');
      
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        localStorage.removeItem('access_token');
        navigate('/signin', { 
          state: { message: 'You have been successfully logged out.' }
        });
      } else {
        console.error('Logout failed');
        localStorage.removeItem('access_token');
        navigate('/signin');
      }
    } catch (error) {
      console.error('Logout error:', error);
      localStorage.removeItem('access_token');
      navigate('/signin');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const getCardBrandColor = (brand: string) => {
    switch (brand?.toLowerCase()) {
      case 'visa': return 'bg-blue-100 text-blue-700';
      case 'mastercard': return 'bg-red-100 text-red-700';
      case 'amex': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const handleSetDefault = async (paymentId: string) => {
    try {
      const updatedPaymentMethod = await paymentService.setDefaultPaymentMethod(paymentId);
      setPaymentMethods(prev => prev.map(pm => ({
        ...pm,
        is_default: pm.id === updatedPaymentMethod.id
      })));
    } catch (err: any) {
      console.error('Error setting default payment method:', err);
      setError(err.message || 'Failed to set default payment method. Please try again.');
    }
  };

  const handleDeletePayment = async (paymentId: string) => {
    if (!window.confirm('Are you sure you want to remove this payment method? This will remove it from your saved cards.')) {
      return;
    }

    try {
      await paymentService.deletePaymentMethod(paymentId);
      setPaymentMethods(prev => prev.filter(pm => pm.id !== paymentId));
      
      // Show success message
      const successDiv = document.createElement('div');
      successDiv.className = 'fixed top-4 right-4 bg-green-50 border border-green-200 rounded-lg p-4 z-50';
      successDiv.innerHTML = '<p class="text-green-700">✅ Payment method removed successfully</p>';
      document.body.appendChild(successDiv);
      setTimeout(() => successDiv.remove(), 3000);
    } catch (err: any) {
      console.error('Error deleting payment method:', err);
      setError(err.message || 'Failed to delete payment method. Please try again.');
    }
  };

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: Home, path: '/dashboard' },
    { id: 'orders', label: 'My Orders', icon: Package, path: '/dashboard/orders' },
    { id: 'wishlist', label: 'Wishlist', icon: Heart, path: '/dashboard/wishlist' },
    { id: 'addresses', label: 'Addresses', icon: MapPin, path: '/dashboard/addresses' },
    { id: 'payment', label: 'Payment Methods', icon: CreditCard, path: '/dashboard/payment' },
    { id: 'profile', label: 'Profile Settings', icon: User, path: '/dashboard/profile' },
    { id: 'support', label: 'Help & Support', icon: HelpCircle, path: '/dashboard/support' },
    { id: 'consultations', label: 'Consultations Chat', icon: MessageCircle, path: '/dashboard/consultations' },
  ];

  const isActiveRoute = (itemPath: string) => {
    if (itemPath === '/dashboard') {
      return pathname === '/dashboard' || pathname === '/dashboard/';
    }
    return pathname.startsWith(itemPath);
  };

  const user = {
    name: currentUser?.user_metadata?.first_name 
      ? `${currentUser.user_metadata.first_name} ${currentUser.user_metadata.last_name || ''}`.trim()
      : currentUser?.email?.split('@')[0] || 'User',
    email: currentUser?.email || 'user@example.com',
    tier: 'Gold'
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-gray-200 border-t-black rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const DESCRIPTION = "Manage your payment methods securely. Add, edit, or remove credit cards for faster checkout. All card details are encrypted and stored securely using Stripe.";

  return (
    <div className="min-h-screen bg-gray-50">
      <PageMeta title="Payment Methods" desc={DESCRIPTION} />
      
      <div className="container-custom py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <nav className="space-y-2">
                {sidebarItems.map((item) => (
                  <Link
                    key={item.id}
                    to={item.path}
                    className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      isActiveRoute(item.path)
                        ? 'bg-black text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <item.icon className="w-4 h-4 mr-3" />
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="space-y-6">
              {/* Error Alert */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                  <p className="text-red-700">{error}</p>
                  <button 
                    onClick={() => setError(null)}
                    className="ml-auto text-red-600 hover:text-red-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className='mb-6'>
                  <h1 className="font-serif text-2xl text-gray-900">Payment Methods</h1>
                  <p className="text-gray-600">Manage your saved payment methods</p>
                </div>
                
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-medium text-gray-900">
                    Saved Cards ({paymentMethods.length})
                  </h3>
                  <button 
                    onClick={() => setShowAddCardModal(true)}
                    className="flex items-center px-4 py-2 bg-black text-white text-sm font-medium hover:bg-gray-900 transition-colors rounded-lg"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add New Card
                  </button>
                </div>

                {loading ? (
                  <div className="text-center py-12">
                    <div className="w-8 h-8 border-4 border-gray-200 border-t-black rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading payment methods...</p>
                  </div>
                ) : paymentMethods.length === 0 ? (
                  <div className="text-center py-12">
                    <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No payment methods</h3>
                    <p className="text-gray-600 mb-4">Add a payment method to make checkout faster</p>
                    <button 
                      onClick={() => setShowAddCardModal(true)}
                      className="inline-flex items-center px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-900 transition-colors"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Payment Method
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {paymentMethods.map((method) => (
                      <div key={method.id} className="border border-gray-200 rounded-lg p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-8 rounded flex items-center justify-center ${getCardBrandColor(method.card_brand || '')}`}>
                              <span className="text-xs font-bold uppercase">{method.card_brand || 'CARD'}</span>
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-medium text-gray-900">
                                  •••• •••• •••• {method.card_last4}
                                </p>
                                {method.is_default && (
                                  <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">Default</span>
                                )}
                              </div>
                              <p className="text-sm text-gray-600">
                                Expires {method.card_exp_month}/{method.card_exp_year}
                              </p>
                              <p className="text-sm text-gray-500">{method.cardholder_name}</p>
                              {method.billing_address && (
                                <p className="text-xs text-gray-400 mt-1">
                                  {method.billing_address.city}, {method.billing_address.emirate}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {!method.is_default && (
                              <button 
                                onClick={() => handleSetDefault(method.id)}
                                className="text-sm text-gray-600 hover:underline"
                              >
                                Set Default
                              </button>
                            )}
                            <button 
                              onClick={() => handleDeletePayment(method.id)}
                              className="text-sm text-red-600 hover:underline ml-2"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Security Info */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-gray-900 mb-1">Your payments are secure</h4>
                    <p className="text-sm text-gray-600">
                      We use industry-standard encryption powered by Stripe to protect your payment information. 
                      Your card details are tokenized and never stored in plain text. When you add a card, 
                      we verify it without charging you.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Card Modal */}
      <AddCardModal
        isOpen={showAddCardModal}
        onClose={() => setShowAddCardModal(false)}
        onSuccess={fetchPaymentMethods}
      />
    </div>
  );
};

export default PaymentPage;