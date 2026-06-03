"use client"

import { CustomCheckoutForm } from "@/components/checkout-form/checkout-form";
import StockErrorModal from "@/components/checkout/StockErrorModal";
import CheckoutOtpModal from "@/components/checkout/CheckoutOtpModal";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { Address, addressService } from "@/services/addressService";
import { parsePriceCart } from "@/utils/helpers";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { ArrowLeft, CheckCircle, ChevronDown, Edit, MapPin, Shield, Truck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";


export default function CheckoutContent() {
  const { cart, clearCart } = useCart();
  const { isAuthenticated, user, loading } = useAuth();
  const navigate = useRouter();

  const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');
  const [activeStep, setActiveStep] = useState<'shipping' | 'payment' | 'review'>('shipping');
  const [shippingMethod, setShippingMethodState] = useState<'standard' | 'express' | 'premium'>('standard');
  const [summaryExpanded, setSummaryExpanded] = useState(true);
  const SHIPPING_PRICES: Record<'standard' | 'express' | 'premium', number> = {
    standard: 0,
    express: 50,
    premium: 150,
  };
  const lastTrackedShippingMethod = useRef(shippingMethod);
  const setShippingMethod = (method: 'standard' | 'express' | 'premium') => {
    if (method !== lastTrackedShippingMethod.current) {
      lastTrackedShippingMethod.current = method;
      trackEvent('shipping_method_selected', {
        method,
        price: SHIPPING_PRICES[method],
        cart_value: cart.total,
      });
    }
    setShippingMethodState(method);
  };
  const [promoCode, setPromoCode] = useState("");
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);
  const handleApplyPromo = () => {
    if (!promoCode.trim()) return;
    setIsApplyingPromo(true);
    setTimeout(() => {
      setIsApplyingPromo(false);
      const success = promoCode.trim().toLowerCase() === "welcome10";
      const discountAmount = success ? Math.round(cart.total * 0.1) : 0;
      trackEvent('coupon_applied', {
        code: promoCode,
        success,
        discount_amount: discountAmount,
        cart_value: cart.total,
        ...(success ? {} : { error: 'invalid_code' }),
      });
    }, 600);
  };
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'bank' | 'cod'>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [stockError, setStockError] = useState<{
    show: boolean;
    insufficientStock: Array<{
      productId: string;
      productName: string;
      requestedQuantity: number;
      availableStock: number;
    }>;
    allStockInfo?: Array<{
      productId: string;
      productName: string;
      requestedQuantity: number;
      availableStock: number;
      sufficient: boolean;
    }>;
  }>({
    show: false,
    insufficientStock: [],
    allStockInfo: []
  });

  // Email OTP verification state (for guests continuing to payment)
  const [showOtpModal, setShowOtpModal] = useState(false);
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Address management state
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [defaultAddress, setDefaultAddress] = useState<Address | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [loadingAddresses, setLoadingAddresses] = useState(true);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    apartment: '',
    city: '',
    country: 'UAE',
    postalCode: '',
    saveInfo: false,
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
    billingAddressSame: true
  });

  useEffect(() => {
    if (isAuthenticated && cart.items.length > 0) {
      trackEvent('checkout_started', { item_count: cart.items.length, cart_total: cart.total });
    }
  }, []);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        firstName: user.user_metadata?.first_name || '',
        lastName: user.user_metadata?.last_name || '',
        email: user.email || '',
        phone: user.user_metadata?.phone || '',
      }));
    }
  }, [user]);

  // Fetch addresses when user is authenticated, skip for guests
  useEffect(() => {
    if (isAuthenticated && user) {
      fetchAddresses();
    } else if (!loading) {
      setLoadingAddresses(false);
      setShowAddressForm(true);
    }
  }, [isAuthenticated, user, loading]);

  const fetchAddresses = async () => {
    try {
      setLoadingAddresses(true);
      const fetchedAddresses = await addressService.getUserAddresses();
      setAddresses(fetchedAddresses);
      
      // Find default shipping address
      const defaultShipping = fetchedAddresses.find(
        addr => addr.is_default && addr.address_type === 'shipping'
      );
      
      if (defaultShipping) {
        setDefaultAddress(defaultShipping);
        setShowAddressForm(false);
        // Pre-fill form data with default address for submission
        setFormData(prev => ({
          ...prev,
          firstName: defaultShipping.full_name.split(' ')[0] || '',
          lastName: defaultShipping.full_name.split(' ').slice(1).join(' ') || '',
          address: defaultShipping.address_line_1,
          apartment: defaultShipping.address_line_2 || '',
          city: defaultShipping.city,
          country: defaultShipping.country,
          postalCode: defaultShipping.postal_code,
          phone: defaultShipping.phone || prev.phone,
        }));
      } else {
        setShowAddressForm(true);
      }
    } catch (error) {
      console.error('Error fetching addresses:', error);
      setShowAddressForm(true);
    } finally {
      setLoadingAddresses(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleChangeAddress = () => {
    setShowAddressForm(true);
    // Clear form data to start fresh
    setFormData(prev => ({
      ...prev,
      address: '',
      apartment: '',
      city: '',
      country: 'UAE',
      postalCode: '',
      saveInfo: false
    }));
  };

  // Advance from Shipping → Payment. Only runs once the user is authenticated
  // (either they already were, or they just verified via the OTP modal). The
  // address-save side effect is gated on auth so it only runs for real users.
  const proceedToPayment = async () => {
    if (isAuthenticated && showAddressForm && formData.saveInfo) {
      try {
        await addressService.createAddress({
          address_type: 'shipping',
          is_default: false, // Don't set as default
          full_name: `${formData.firstName} ${formData.lastName}`,
          company: '',
          address_line_1: formData.address,
          address_line_2: formData.apartment,
          city: formData.city,
          state: formData.city, // Using city as state for now
          postal_code: formData.postalCode,
          country: formData.country,
          phone: formData.phone
        });
      } catch (error) {
        console.error('Error saving address:', error);
      }
    }

    setActiveStep('payment');
    window.scrollTo(0, 0);
  };

  // Called by the OTP modal after a successful verification. At this point the
  // auth context has stored the token + user, so the user is signed in.
  const handleOtpVerified = () => {
    setShowOtpModal(false);
    proceedToPayment();
  };

  // here API 2
  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();

    if (activeStep === 'shipping') {
      // Guests must verify their email (passwordless OTP) before reaching the
      // Payment step — the payment-intent and order endpoints require a real
      // authenticated user. Send a code to the email they entered and open the
      // verification popup instead of advancing.
      if (!isAuthenticated) {
        const email = formData.email.trim();
        if (!EMAIL_RE.test(email)) {
          alert('Please enter a valid email address to continue.');
          return;
        }
        setShowOtpModal(true);
        return;
      }

      await proceedToPayment();
    } else if (activeStep === 'payment') {
      setActiveStep('review');
      window.scrollTo(0, 0);
    } else {
      handlePlaceOrder();
    }
  };

  const handlePlaceOrder = async () => {
    setIsProcessing(true);
    setStockError({ show: false, insufficientStock: [], allStockInfo: [] }); // Reset stock error

    try {
      // here API 3 fetch orders
      const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
      const token = localStorage.getItem('access_token');

      const orderData = {
        items: cart.items.map(item => ({
          productId: item.id,
          name: item.name,
          designer: item.designer,
          type: item.type,
          quantity: item.quantity,
          price: parsePriceCart(item.price),
          selectedColor: item.selectedColor,
          image: item.image,
        })),
        shippingInfo: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          apartment: formData.apartment,
          city: formData.city,
          country: formData.country,
          postalCode: formData.postalCode,
        },
        shippingMethod,
        paymentMethod,
        paymentInfo: paymentMethod === 'card' ? {
          cardNumber: formData.cardNumber,
          cardName: formData.cardName,
          expiryDate: formData.expiryDate,
          cvv: formData.cvv,
        } : null,
        discount: cart.discount,
        notes: '',
      };

      const response = await fetch(`${API_BASE_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      const result = await response.json();

      if (!response.ok) {
        // Handle insufficient stock error
        if (result.code === 'INSUFFICIENT_STOCK') {
          setStockError({
            show: true,
            insufficientStock: result.insufficientStock || [],
            allStockInfo: result.allStockInfo || []
          });
          return; // Don't show generic error alert
        }
        
        // Handle other errors
        throw new Error(result.error || 'Failed to create order');
      }

      // Order successful
      clearCart();
      navigate.push(`/order-confirmation?order=${result.order.reference_number}`);

    } catch (error) {
      console.error('Order creation error:', error);
      alert(error instanceof Error ? error.message : 'Failed to place order. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const shippingCost = {
    standard: 0,
    express: 50,
    premium: 150
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
     <div className="min-h-screen bg-white text-black">
      <div className="container-custom py-8">
        <div className="flex items-center justify-between mb-8">
          <Link href="/cart" className="inline-flex items-center text-gray-600 hover:text-black transition-colors shrink-0">
            <ArrowLeft className="w-4 h-4 mr-1 sm:mr-2" />
            <span className="text-sm hidden xs:inline sm:inline">Back to Cart</span>
          </Link>
          <div className="text-center">
            <h1 className="font-serif text-xl sm:text-2xl md:text-3xl text-gray-900">CHECKOUT</h1>
          </div>
          <div className="w-8 sm:w-24"></div>
        </div>

        {/* Progress Steps */}
        <div className="mb-12">
          <div className="flex items-center justify-center">
            <div className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                activeStep === 'shipping' || activeStep === 'payment' || activeStep === 'review'
                  ? 'bg-black text-white'
                  : 'bg-gray-200 text-gray-500'
              }`}>
                1
              </div>
              <span className={`ml-2 text-sm hidden sm:inline ${
                activeStep === 'shipping' || activeStep === 'payment' || activeStep === 'review'
                  ? 'text-black font-medium'
                  : 'text-gray-500'
              }`}>
                Shipping
              </span>
              <div className={`w-8 sm:w-24 h-0.5 mx-2 sm:mx-4 ${
                activeStep === 'payment' || activeStep === 'review'
                  ? 'bg-black'
                  : 'bg-gray-200'
              }`} />
            </div>

            <div className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                activeStep === 'payment' || activeStep === 'review'
                  ? 'bg-black text-white'
                  : 'bg-gray-200 text-gray-500'
              }`}>
                2
              </div>
              <span className={`ml-2 text-sm hidden sm:inline ${
                activeStep === 'payment' || activeStep === 'review'
                  ? 'text-black font-medium'
                  : 'text-gray-500'
              }`}>
                Payment
              </span>
              <div className={`w-8 sm:w-24 h-0.5 mx-2 sm:mx-4 ${
                activeStep === 'review'
                  ? 'bg-black'
                  : 'bg-gray-200'
              }`} />
            </div>

            <div className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                activeStep === 'review'
                  ? 'bg-black text-white'
                  : 'bg-gray-200 text-gray-500'
              }`}>
                3
              </div>
              <span className={`ml-2 text-sm hidden sm:inline ${
                activeStep === 'review'
                  ? 'text-black font-medium'
                  : 'text-gray-500'
              }`}>
                Review
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-8">
            {/* Shipping Information */}
            <div className={`bg-gray-50 rounded-lg overflow-hidden ${
              activeStep !== 'shipping' ? 'border border-gray-200' : ''
            }`}>
              <div
                className={`p-6 ${
                  activeStep !== 'shipping' ? 'cursor-pointer' : ''
                } ${activeStep !== 'shipping' ? 'border-b border-gray-200' : ''}`}
                onClick={() => activeStep !== 'shipping' && setActiveStep('shipping')}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium mr-3 ${
                      activeStep === 'shipping' || activeStep === 'payment' || activeStep === 'review'
                        ? 'bg-black text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}>
                      1
                    </div>
                    <h2 className="font-medium text-lg text-gray-900">Shipping Information</h2>
                  </div>
                  {activeStep !== 'shipping' && (
                    activeStep === 'payment' || activeStep === 'review' ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-500" />
                    )
                  )}
                </div>
              </div>

              {activeStep === 'shipping' && (
                <div className="p-6 border-t border-gray-200">
                  {loadingAddresses ? (
                    <div className="text-center py-8">
                      <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                      <p className="text-sm text-gray-600">Loading addresses...</p>
                    </div>
                  ) : !showAddressForm && defaultAddress ? (
                    // Show saved default address as card
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-medium text-gray-900">Delivery Address</h3>
                        <button
                          type="button"
                          onClick={handleChangeAddress}
                          className="text-sm text-gray-700 hover:text-black hover:underline flex items-center gap-1"
                        >
                          <Edit className="w-3 h-3" />
                          Change
                        </button>
                      </div>
                      
                      <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 mt-1">
                            <MapPin className="w-5 h-5 text-gray-500" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <p className="font-medium text-gray-900">{defaultAddress.full_name}</p>
                              {defaultAddress.company && (
                                <span className="text-sm text-gray-600">({defaultAddress.company})</span>
                              )}
                            </div>
                            <div className="text-sm text-gray-600 space-y-1">
                              <p>{defaultAddress.address_line_1}</p>
                              {defaultAddress.address_line_2 && <p>{defaultAddress.address_line_2}</p>}
                              <p>{defaultAddress.city}, {defaultAddress.state} {defaultAddress.postal_code}</p>
                              <p>{defaultAddress.country}</p>
                              {defaultAddress.phone && <p>Phone: {defaultAddress.phone}</p>}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Shipping Method Selection */}
                      <div className="mb-6">
                        <h3 className="font-medium text-gray-900 mb-4">Shipping Method</h3>
                        <div className="space-y-4">
                          <div
                            className={`border rounded-lg p-4 cursor-pointer ${
                              shippingMethod === 'standard' ? 'border-black' : 'border-gray-200'
                            }`}
                            onClick={() => setShippingMethod('standard')}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <input
                                  type="radio"
                                  id="standard"
                                  name="shippingMethod"
                                  checked={shippingMethod === 'standard'}
                                  onChange={() => setShippingMethod('standard')}
                                  className="h-4 w-4 text-black focus:ring-black bg-white border-gray-300"
                                />
                                <div className="ml-3">
                                  <p className="font-medium text-gray-900">Standard Shipping</p>
                                  <p className="text-sm text-gray-600">3-5 business days</p>
                                </div>
                              </div>
                              <div className="font-medium text-gray-900">
                                {shippingCost.standard === 0 ? 'Free' : (
                                  <span className="flex items-center gap-1">
                                    <img src="/ed.png" className="w-[20px] inline-block" alt="" />
                                    {shippingCost.standard}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div
                            className={`border rounded-lg p-4 cursor-pointer ${
                              shippingMethod === 'express' ? 'border-black' : 'border-gray-200'
                            }`}
                            onClick={() => setShippingMethod('express')}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <input
                                  type="radio"
                                  id="express"
                                  name="shippingMethod"
                                  checked={shippingMethod === 'express'}
                                  onChange={() => setShippingMethod('express')}
                                  className="h-4 w-4 text-black focus:ring-black bg-white border-gray-300"
                                />
                                <div className="ml-3">
                                  <p className="font-medium text-gray-900">Express Shipping</p>
                                  <p className="text-sm text-gray-600">1-2 business days</p>
                                </div>
                              </div>
                              <div className="font-medium text-gray-900 flex items-center gap-1">
                                <img src="/ed.png" className="w-[20px] inline-block" alt="" />
                                {shippingCost.express}
                              </div>
                            </div>
                          </div>

                          <div
                            className={`border rounded-lg p-4 cursor-pointer ${
                              shippingMethod === 'premium' ? 'border-black' : 'border-gray-200'
                            }`}
                            onClick={() => setShippingMethod('premium')}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <input
                                  type="radio"
                                  id="premium"
                                  name="shippingMethod"
                                  checked={shippingMethod === 'premium'}
                                  onChange={() => setShippingMethod('premium')}
                                  className="h-4 w-4 text-black focus:ring-black bg-white border-gray-300"
                                />
                                <div className="ml-3">
                                  <p className="font-medium text-gray-900">Premium Delivery</p>
                                  <p className="text-sm text-gray-600">White glove service with assembly</p>
                                </div>
                              </div>
                              <div className="font-medium text-gray-900 flex items-center gap-1">
                                <img src="/ed.png" className="w-[20px] inline-block" alt="" />
                                {shippingCost.premium}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSubmit()}
                        className="w-full bg-black text-white py-4 px-6 font-medium hover:bg-gray-900 transition-all duration-300 uppercase tracking-wide flex items-center justify-center"
                      >
                        CONTINUE TO PAYMENT
                      </button>
                    </div>
                  ) : (
                    // Show address input form
                    <form onSubmit={handleSubmit}>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                          <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
                            First Name *
                          </label>
                          <input
                            type="text"
                            id="firstName"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleInputChange}
                            required
                            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900"
                          />
                        </div>
                        <div>
                          <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
                            Last Name *
                          </label>
                          <input
                            type="text"
                            id="lastName"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleInputChange}
                            required
                            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                            Email Address *
                          </label>
                          <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            required
                            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900"
                          />
                        </div>
                        <div>
                          <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                            Phone Number *
                          </label>
                          <input
                            type="tel"
                            id="phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            required
                            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900"
                          />
                        </div>
                      </div>

                      <div className="mb-6">
                        <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
                          Address *
                        </label>
                        <input
                          type="text"
                          id="address"
                          name="address"
                          value={formData.address}
                          onChange={handleInputChange}
                          required
                          className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900"
                        />
                      </div>

                      <div className="mb-6">
                        <label htmlFor="apartment" className="block text-sm font-medium text-gray-700 mb-2">
                          Apartment, Suite, etc. (optional)
                        </label>
                        <input
                          type="text"
                          id="apartment"
                          name="apartment"
                          value={formData.apartment}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        <div>
                          <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-2">
                            City *
                          </label>
                          <input
                            type="text"
                            id="city"
                            name="city"
                            value={formData.city}
                            onChange={handleInputChange}
                            required
                            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900"
                          />
                        </div>
                        <div>
                          <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-2">
                            Country *
                          </label>
                          <select
                            id="country"
                            name="country"
                            value={formData.country}
                            onChange={handleInputChange}
                            required
                            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900"
                          >
                            <option value="UAE">United Arab Emirates</option>
                            <option value="KSA">Saudi Arabia</option>
                            <option value="QAT">Qatar</option>
                            <option value="KWT">Kuwait</option>
                            <option value="BHR">Bahrain</option>
                            <option value="OMN">Oman</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700 mb-2">
                            Postal Code
                          </label>
                          <input
                            type="text"
                            id="postalCode"
                            name="postalCode"
                            value={formData.postalCode}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900"
                          />
                        </div>
                      </div>

                      {isAuthenticated && (
                        <div className="mb-6">
                          <div className="flex items-center">
                            <input
                              id="saveInfo"
                              name="saveInfo"
                              type="checkbox"
                              checked={formData.saveInfo}
                              onChange={handleInputChange}
                              className="h-4 w-4 text-black focus:ring-black bg-white border-gray-300 rounded"
                            />
                            <label htmlFor="saveInfo" className="ml-2 block text-sm text-gray-700">
                              Save this information for next time
                            </label>
                          </div>
                        </div>
                      )}

                      <div className="mb-6">
                        <h3 className="font-medium text-gray-900 mb-4">Shipping Method</h3>
                        <div className="space-y-4">
                          <div
                            className={`border rounded-lg p-4 cursor-pointer ${
                              shippingMethod === 'standard' ? 'border-black' : 'border-gray-200'
                            }`}
                            onClick={() => setShippingMethod('standard')}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <input
                                  type="radio"
                                  id="standard"
                                  name="shippingMethod"
                                  checked={shippingMethod === 'standard'}
                                  onChange={() => setShippingMethod('standard')}
                                  className="h-4 w-4 text-black focus:ring-black bg-white border-gray-300"
                                />
                                <div className="ml-3">
                                  <p className="font-medium text-gray-900">Standard Shipping</p>
                                  <p className="text-sm text-gray-600">3-5 business days</p>
                                </div>
                              </div>
                              <div className="font-medium text-gray-900">
                                {shippingCost.standard === 0 ? 'Free' : (
                                  <span className="flex items-center gap-1">
                                    <img src="/ed.png" className="w-[20px] inline-block" alt="" />
                                    {shippingCost.standard}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div
                            className={`border rounded-lg p-4 cursor-pointer ${
                              shippingMethod === 'express' ? 'border-black' : 'border-gray-200'
                            }`}
                            onClick={() => setShippingMethod('express')}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <input
                                  type="radio"
                                  id="express"
                                  name="shippingMethod"
                                  checked={shippingMethod === 'express'}
                                  onChange={() => setShippingMethod('express')}
                                  className="h-4 w-4 text-black focus:ring-black bg-white border-gray-300"
                                />
                                <div className="ml-3">
                                  <p className="font-medium text-gray-900">Express Shipping</p>
                                  <p className="text-sm text-gray-600">1-2 business days</p>
                                </div>
                              </div>
                              <div className="font-medium text-gray-900 flex items-center gap-1">
                                <img src="/ed.png" className="w-[20px] inline-block" alt="" />
                                {shippingCost.express}
                              </div>
                            </div>
                          </div>

                          <div
                            className={`border rounded-lg p-4 cursor-pointer ${
                              shippingMethod === 'premium' ? 'border-black' : 'border-gray-200'
                            }`}
                            onClick={() => setShippingMethod('premium')}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <input
                                  type="radio"
                                  id="premium"
                                  name="shippingMethod"
                                  checked={shippingMethod === 'premium'}
                                  onChange={() => setShippingMethod('premium')}
                                  className="h-4 w-4 text-black focus:ring-black bg-white border-gray-300"
                                />
                                <div className="ml-3">
                                  <p className="font-medium text-gray-900">Premium Delivery</p>
                                  <p className="text-sm text-gray-600">White glove service with assembly</p>
                                </div>
                              </div>
                              <div className="font-medium text-gray-900 flex items-center gap-1">
                                <img src="/ed.png" className="w-[20px] inline-block" alt="" />
                                {shippingCost.premium}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-black text-white py-4 px-6 font-medium hover:bg-gray-900 transition-all duration-300 uppercase tracking-wide flex items-center justify-center"
                      >
                        CONTINUE TO PAYMENT
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>

            {/* Payment Information */}
            <div className={`bg-gray-50 rounded-lg overflow-hidden ${
              activeStep !== 'payment' ? 'border border-gray-200' : ''
            }`}>
              <div
                className={`p-6 ${
                  activeStep !== 'payment' ? 'cursor-pointer' : ''
                } ${activeStep !== 'payment' ? 'border-b border-gray-200' : ''}`}
                onClick={() => activeStep === 'review' && setActiveStep('payment')}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium mr-3 ${
                      activeStep === 'payment' || activeStep === 'review'
                        ? 'bg-black text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}>
                      2
                    </div>
                    <h2 className="font-medium text-lg text-gray-900">Payment Method</h2>
                  </div>
                  {activeStep !== 'payment' && (
                    activeStep === 'review' ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-500" />
                    )
                  )}
                </div>
              </div>

              {
                activeStep === 'payment' && (
                  "Payment Step"
                )
              }
              {activeStep === 'payment' && (
                <Elements stripe={stripePromise}>
                  <CustomCheckoutForm 
                    amount={(cart.total + shippingCost[shippingMethod])} 
                    onPaySubmit={handleSubmit} 
                  />
                </Elements>
              )}
            </div>

            {/* Order Review */}
            <div className={`bg-gray-50 rounded-lg overflow-hidden ${
              activeStep !== 'review' ? 'border border-gray-200' : ''
            }`}>
              <div
                className={`p-6 ${
                  activeStep !== 'review' ? 'cursor-pointer' : ''
                }`}
                onClick={() => activeStep === 'review' && setActiveStep('review')}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium mr-3 ${
                      activeStep === 'review'
                        ? 'bg-black text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}>
                      3
                    </div>
                    <h2 className="font-medium text-lg text-gray-900">Review Order</h2>
                  </div>
                  {activeStep !== 'review' && (
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                  )}
                </div>
              </div>

              {activeStep === 'review' && (
                <div className="p-6 border-t border-gray-200">
                  <div className="space-y-6">
                    {/* Shipping Information Summary */}
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-medium text-gray-900">Shipping Information</h3>
                        <button
                          type="button"
                          onClick={() => setActiveStep('shipping')}
                          className="text-sm text-gray-700 hover:underline"
                        >
                          Edit
                        </button>
                      </div>
                      <div className="bg-gray-100 p-4 rounded-lg">
                        <p className="font-medium text-gray-900">{formData.firstName} {formData.lastName}</p>
                        <p className="text-gray-700">{formData.address}</p>
                        {formData.apartment && <p className="text-gray-700">{formData.apartment}</p>}
                        <p className="text-gray-700">{formData.city}, {formData.country} {formData.postalCode}</p>
                        <p className="text-gray-700">{formData.phone}</p>
                        <p className="text-gray-700">{formData.email}</p>
                        <div className="mt-2 pt-2 border-t border-gray-200">
                          <p className="text-gray-900 font-medium">
                            {shippingMethod === 'standard' && 'Standard Shipping (3-5 business days)'}
                            {shippingMethod === 'express' && 'Express Shipping (1-2 business days)'}
                            {shippingMethod === 'premium' && 'Premium Delivery (White glove service)'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Order Items */}
                    <div>
                      <h3 className="font-medium text-gray-900 mb-4">Order Items</h3>
                      <div className="space-y-4">
                        {cart.items.map((item) => (
                          <div key={item.id} className="flex gap-4 p-4 bg-gray-100 rounded-lg">
                            <div className="w-16 h-16 bg-white rounded-md overflow-hidden flex-shrink-0">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between">
                                <div>
                                  <h4 className="font-medium text-gray-900 text-sm">{item.name}</h4>
                                  <p className="text-xs text-gray-600">{item.designer}</p>
                                  {item.selectedColor && (
                                    <div className="flex items-center mt-1">
                                      <div
                                        className="w-3 h-3 rounded-full border border-gray-300 mr-1"
                                        style={{ backgroundColor: item.selectedColor.hex }}
                                      />
                                      <span className="text-xs text-gray-600">{item.selectedColor.name}</span>
                                    </div>
                                  )}
                                </div>
                                <div className="text-right">
                                  <p className="font-medium text-gray-900 flex items-center gap-1">
                                    <img src="/ed.png" className="w-[20px] inline-block" alt="" />
                                    {(parsePriceCart(item.price) * item.quantity).toLocaleString()}
                                  </p>
                                  <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Place Order Button */}
                    <button
                      type="button"
                      onClick={handlePlaceOrder}
                      disabled={isProcessing}
                      className="w-full bg-black text-white py-4 px-6 font-medium hover:bg-gray-900 transition-all duration-300 uppercase tracking-wide flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isProcessing ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        'PLACE ORDER'
                      )}
                    </button>

                    <div className="flex items-center justify-center text-sm text-gray-600">
                      <p>
                        By placing your order, you agree to our{' '}
                        <Link href="/terms-and-conditions" className="text-gray-900 hover:underline">
                          Terms and Conditions
                        </Link>{' '}
                        and{' '}
                        <Link href="/privacy-policy" className="text-gray-900 hover:underline">
                          Privacy Policy
                        </Link>
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div>
            <div className="bg-gray-50 rounded-lg p-6 sticky top-24 border border-gray-200">
              <button
                type="button"
                onClick={() => {
                  const willExpand = !summaryExpanded;
                  trackEvent('checkout_order_summary_toggled', {
                    expanded: willExpand,
                    cart_value: cart.total,
                    item_count: cart.itemCount,
                  });
                  setSummaryExpanded(willExpand);
                }}
                className="font-medium text-lg text-gray-900 mb-6 flex items-center justify-between w-full"
              >
                <span>Order Summary</span>
                <span className="text-sm text-gray-500">{summaryExpanded ? '−' : '+'}</span>
              </button>

              {summaryExpanded && (<>
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal ({cart.itemCount} items)</span>
                  <span className="font-medium text-gray-900 flex items-center gap-1">
                    <img src="/ed.png" className="w-[20px] inline-block" alt="" />
                    {cart.subtotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium text-gray-900">
                    {shippingCost[shippingMethod] === 0 ? 'Free' : (
                      <span className="flex items-center gap-1">
                        <img src="/ed.png" className="w-[20px] inline-block" alt="" />
                        {shippingCost[shippingMethod]}
                      </span>
                    )}
                  </span>
                </div>
                {cart.discount > 0 && (
                  <div className="flex justify-between text-sm text-green-500">
                    <span>Discount</span>
                    <span className="font-medium flex items-center gap-1">
                      -<img src="/ed.png" className="w-[20px] inline-block" alt="" />
                      {cart.discount.toLocaleString()}
                    </span>
                  </div>
                )}
                <div className="border-t border-gray-200 pt-4 flex justify-between">
                  <span className="font-medium text-gray-900">Total (incl. VAT)</span>
                  <span className="font-bold text-xl text-gray-900 flex items-center gap-1">
                    <img src="/ed.png" className="w-[20px] inline-block" alt="" />
                    {(cart.total + shippingCost[shippingMethod]).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center text-sm text-gray-600">
                  <Truck className="w-4 h-4 mr-2 text-gray-500" />
                  <span className="flex items-center gap-1">
                    Free shipping on orders over{' '}
                    <img src="/ed.png" className="w-[16px] inline-block" alt="" />
                    500
                  </span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Shield className="w-4 h-4 mr-2 text-gray-500" />
                  <span>Secure checkout with 256-bit SSL encryption</span>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="font-medium text-gray-900 mb-4">Have a promo code?</h3>
                <div className="flex">
                  <input
                    type="text"
                    placeholder="Enter code"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="flex-1 px-4 py-2 bg-white border border-gray-300 rounded-l-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    disabled={isApplyingPromo}
                    className="bg-black text-white px-4 py-2 rounded-r-lg hover:bg-gray-900 transition-colors disabled:opacity-60"
                  >
                    {isApplyingPromo ? "..." : "Apply"}
                  </button>
                </div>
              </div>

              </>)}

              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="font-medium text-gray-900 mb-4">Need Help?</h3>
                <div className="space-y-2 text-sm">
                  <p>
                    <Link href="/shipping-delivery" className="text-gray-700 hover:underline">
                      Shipping & Delivery
                    </Link>
                  </p>
                  <p>
                    <Link href="/returns-exchanges" className="text-gray-700 hover:underline">
                      Returns & Exchanges
                    </Link>
                  </p>
                  <p>
                    <Link href="/contact" className="text-gray-700 hover:underline">
                      Contact Customer Service
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <StockErrorModal
        isOpen={stockError.show}
        onClose={() => {
          setStockError({ show: false, insufficientStock: [], allStockInfo: [] });
          navigate.push('/cart'); // Redirect to cart to update quantities
        }}
        insufficientStock={stockError.insufficientStock}
        allStockInfo={stockError.allStockInfo}
      />

      {showOtpModal && (
        <CheckoutOtpModal
          email={formData.email.trim()}
          fullName={`${formData.firstName} ${formData.lastName}`.trim()}
          phone={formData.phone}
          onVerified={handleOtpVerified}
          onClose={() => setShowOtpModal(false)}
        />
      )}

    </div>
  )
}
