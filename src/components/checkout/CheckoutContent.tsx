"use client"

import { CustomCheckoutForm } from "@/components/checkout-form/checkout-form";
import CheckoutOtpModal from "@/components/checkout/CheckoutOtpModal";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { Address, addressService } from "@/services/addressService";
import { parsePriceCart } from "@/utils/helpers";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { ArrowLeft, CheckCircle, ChevronDown, ChevronLeft, ChevronRight, Edit, MapPin, Plus, Shield, Truck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";


export default function CheckoutContent() {
  const { cart, clearCart } = useCart();
  const { isAuthenticated, user, loading } = useAuth();
  const navigate = useRouter();

  const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');
  const [activeStep, setActiveStep] = useState<'shipping' | 'payment'>('shipping');
  const [orderCreationFailed, setOrderCreationFailed] = useState<
    | { type: 'stock'; items: Array<{ productName: string; requestedQty: number; availableStock: number }> }
    | { type: 'error'; message: string }
    | null
  >(null);
  const [shippingMethod, setShippingMethodState] = useState<'standard' | 'express' | 'premium'>('standard');
  const [summaryExpanded, setSummaryExpanded] = useState(true);
  const SHIPPING_PRICES: Record<'standard' | 'express' | 'premium', number> = {
    standard: cart.shipping,
    express: 75,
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

  // Email OTP verification state (for guests continuing to payment)
  const [showOtpModal, setShowOtpModal] = useState(false);
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [carouselIdx, setCarouselIdx] = useState(0);

  // Address management state
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [defaultAddress, setDefaultAddress] = useState<Address | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [shippingConfirmed, setShippingConfirmed] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [stockChecking, setStockChecking] = useState(false);
  const [stockIssues, setStockIssues] = useState<{ name: string; requested: number; available: number }[]>([]);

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

  // Proactive stock check — runs on mount and whenever cart changes
  useEffect(() => {
    const productItems = cart.items.filter(
      item => item.type === 'product' && item.productId
    );
    if (productItems.length === 0) {
      setStockIssues([]);
      return;
    }
    let cancelled = false;
    const check = async () => {
      setStockChecking(true);
      try {
        const results = await Promise.all(
          productItems.map(item =>
            fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/product?id=${item.productId}`)
              .then(r => r.ok ? r.json() : null)
              .catch(() => null)
          )
        );
        if (cancelled) return;
        const issues: { name: string; requested: number; available: number }[] = [];
        results.forEach((data, idx) => {
          const item = productItems[idx];
          const stockQty = data?.product?.stock_quantity ?? data?.stock_quantity;
          if (stockQty !== undefined && stockQty !== null && stockQty < item.quantity) {
            issues.push({ name: item.name, requested: item.quantity, available: stockQty });
          }
        });
        setStockIssues(issues);
      } catch {
        // Fail open — don't block checkout if the check itself errors
        setStockIssues([]);
      } finally {
        if (!cancelled) setStockChecking(false);
      }
    };
    check();
    return () => { cancelled = true; };
  }, [cart.items]);

  const fetchAddresses = async () => {
    try {
      setLoadingAddresses(true);
      const fetchedAddresses = await addressService.getUserAddresses();
      setAddresses(fetchedAddresses);
      
      const shippingAddresses = fetchedAddresses.filter(a => a.address_type !== 'billing');
      if (shippingAddresses.length > 0) {
        const defaultShipping = shippingAddresses.find(
          addr => addr.is_default
        ) || shippingAddresses[0];
        setDefaultAddress(defaultShipping);
        setSelectedAddressId(defaultShipping.id);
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

    if (formErrors[name]) {
      setFormErrors(prev => { const next = { ...prev }; delete next[name]; return next; });
    }

    // Any edit to the shipping form invalidates the confirmation checkbox
    if (name !== 'saveInfo') {
      setShippingConfirmed(false);
    }
  };

  const validateShippingForm = (): boolean => {
    const errors: Record<string, string> = {};
    const NAME_RE = /^[a-zA-Z\s\-']+$/;
    const PHONE_RE = /^[+\d\s\-().]+$/;

    const firstName = formData.firstName.trim();
    const lastName  = formData.lastName.trim();
    const email     = formData.email.trim();
    const phone     = formData.phone.trim();
    const address   = formData.address.trim();
    const city      = formData.city.trim();
    const postalCode = formData.postalCode.trim();

    if (!firstName)                          errors.firstName = 'First name is required.';
    else if (firstName.length < 2)           errors.firstName = 'First name must be at least 2 characters.';
    else if (!NAME_RE.test(firstName))       errors.firstName = 'First name can only contain letters, spaces, hyphens, or apostrophes.';

    if (!lastName)                           errors.lastName = 'Last name is required.';
    else if (lastName.length < 2)            errors.lastName = 'Last name must be at least 2 characters.';
    else if (!NAME_RE.test(lastName))        errors.lastName = 'Last name can only contain letters, spaces, hyphens, or apostrophes.';

    if (!isAuthenticated) {
      if (!email)                            errors.email = 'Email address is required.';
      else if (!EMAIL_RE.test(email))        errors.email = 'Please enter a valid email address.';
    }

    const digits = phone.replace(/\D/g, '');
    if (!phone)                              errors.phone = 'Phone number is required.';
    else if (!PHONE_RE.test(phone))          errors.phone = 'Phone number contains invalid characters.';
    else if (digits.length < 7 || digits.length > 15) errors.phone = 'Please enter a valid phone number (7–15 digits).';

    if (!address)                            errors.address = 'Address is required.';
    else if (address.length < 5)             errors.address = 'Please enter a complete address (at least 5 characters).';

    if (!city)                               errors.city = 'City is required.';
    else if (city.length < 2)               errors.city = 'City must be at least 2 characters.';

    if (postalCode && !/^\d{4,10}$/.test(postalCode))
                                             errors.postalCode = 'Postal code must be 4–10 digits.';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChangeAddress = () => {
    // Show the address picker (all saved tiles) instead of jumping to a blank form
    setShowAddressForm(false);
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

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();

    if (activeStep !== 'shipping') return;
    if (!shippingConfirmed) {
      setFormErrors(prev => ({ ...prev, confirm: 'Please confirm your shipping details are correct before continuing.' }));
      return;
    }
    if (!validateShippingForm()) return;

    // Guests must verify their email (passwordless OTP) before reaching the
    // Payment step — the payment-intent and order endpoints require a real
    // authenticated user. Send a code to the email they entered and open the
    // verification popup instead of advancing.
    if (!isAuthenticated) {
      setShowOtpModal(true);
      return;
    }

    await proceedToPayment();
  };

  const handlePlaceOrder = async () => {
    setIsProcessing(true);
    setOrderCreationFailed(null);

    try {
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
          email: isAuthenticated ? (user?.email ?? formData.email) : formData.email,
          phone: formData.phone,
          address: formData.address,
          apartment: formData.apartment,
          city: formData.city,
          country: formData.country,
          postalCode: formData.postalCode,
        },
        shippingMethod,
        shippingCost: displayedShipping,
        totalAmount: orderTotal,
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
        if (result.code === 'INSUFFICIENT_STOCK') {
          // Payment already succeeded — show inline recovery UI instead of
          // redirecting to cart (which would require a new payment attempt).
          setOrderCreationFailed({
            type: 'stock',
            items: (result.insufficientStock || []).map((i: { productName: string; requestedQuantity: number; availableStock: number }) => ({
              productName: i.productName,
              requestedQty: i.requestedQuantity,
              availableStock: i.availableStock,
            })),
          });
          return;
        }
        throw new Error(result.error || 'Failed to create order');
      }

      // Order successful
      clearCart();
      navigate.push(`/order-confirmation?order=${result.order.reference_number}`);

    } catch (error) {
      console.error('Order creation error:', error);
      setOrderCreationFailed({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to place order. Please try again.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const shippingCost = {
    // Standard is threshold-based (free when subtotal >= 500, else 50 AED),
    // matching the cart modal. Express is a flat 75, Premium a flat 150.
    standard: cart.shipping,
    express: 75,
    premium: 150
  };

  // The Order Summary shows the shipping cost of the SELECTED method.
  const displayedShipping = shippingCost[shippingMethod];

  // cart.total already includes the threshold-based base shipping (cart.shipping);
  // swap it out for the selected method's shipping so the total stays correct.
  const orderTotal = cart.total - cart.shipping + displayedShipping;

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
                activeStep === 'shipping' || activeStep === 'payment'
                  ? 'bg-black text-white'
                  : 'bg-gray-200 text-gray-500'
              }`}>
                1
              </div>
              <span className={`ml-2 text-sm hidden sm:inline ${
                activeStep === 'shipping' || activeStep === 'payment'
                  ? 'text-black font-medium'
                  : 'text-gray-500'
              }`}>
                Shipping
              </span>
              <div className={`w-8 sm:w-24 h-0.5 mx-2 sm:mx-4 ${
                activeStep === 'payment' ? 'bg-black' : 'bg-gray-200'
              }`} />
            </div>

            <div className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                activeStep === 'payment'
                  ? 'bg-black text-white'
                  : 'bg-gray-200 text-gray-500'
              }`}>
                2
              </div>
              <span className={`ml-2 text-sm hidden sm:inline ${
                activeStep === 'payment'
                  ? 'text-black font-medium'
                  : 'text-gray-500'
              }`}>
                Payment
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
                      activeStep === 'shipping' || activeStep === 'payment'
                        ? 'bg-black text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}>
                      1
                    </div>
                    <h2 className="font-medium text-lg text-gray-900">Shipping Information</h2>
                  </div>
                  {activeStep === 'payment' && (
                    <CheckCircle className="w-5 h-5 text-green-500" />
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
                  ) : !showAddressForm && addresses.filter(a => a.address_type !== 'billing').length > 0 ? (
                    // Show address picker — all saved tiles + "Use a new address"
                    <div>
                      <h3 className="font-medium text-gray-900 mb-4">Delivery Address</h3>

                      <div className="space-y-3 mb-6">
                        {addresses
                          .filter(a => a.address_type !== 'billing')
                          .map(addr => (
                            <div
                              key={addr.id}
                              onClick={() => {
                                setSelectedAddressId(addr.id);
                                setFormData(prev => ({
                                  ...prev,
                                  firstName: addr.full_name.split(' ')[0] || '',
                                  lastName: addr.full_name.split(' ').slice(1).join(' ') || '',
                                  address: addr.address_line_1,
                                  apartment: addr.address_line_2 || '',
                                  city: addr.city,
                                  country: addr.country,
                                  postalCode: addr.postal_code,
                                  phone: addr.phone || prev.phone,
                                }));
                              }}
                              className={`border px-4 py-3 rounded-lg cursor-pointer transition-colors ${
                                selectedAddressId === addr.id
                                  ? 'border-black bg-gray-50'
                                  : 'border-gray-200 hover:border-gray-400'
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <input
                                  type="radio"
                                  name="savedAddress"
                                  readOnly
                                  checked={selectedAddressId === addr.id}
                                  className="mt-1 h-4 w-4 text-black focus:ring-black border-gray-300 flex-shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <p className="font-medium text-sm text-gray-900">{addr.full_name}</p>
                                    {addr.is_default && (
                                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">Default</span>
                                    )}
                                  </div>
                                  <p className="text-sm text-gray-600 mt-0.5">
                                    {addr.address_line_1}{addr.address_line_2 ? `, ${addr.address_line_2}` : ''}
                                  </p>
                                  <p className="text-sm text-gray-600">
                                    {addr.city}{addr.state ? `, ${addr.state}` : ''}{addr.postal_code ? ` ${addr.postal_code}` : ''}, {addr.country}
                                  </p>
                                  {addr.phone && <p className="text-sm text-gray-600">{addr.phone}</p>}
                                </div>
                              </div>
                            </div>
                          ))}

                        {/* Use a new address tile */}
                        <div
                          onClick={() => {
                            setShowAddressForm(true);
                            setSelectedAddressId(null);
                            setShippingConfirmed(false);
                            setFormData(prev => ({
                              ...prev,
                              firstName: '',
                              lastName: '',
                              address: '',
                              apartment: '',
                              city: '',
                              country: 'UAE',
                              postalCode: '',
                              saveInfo: false,
                            }));
                          }}
                          className="border px-4 py-3 rounded-lg cursor-pointer transition-colors border-gray-200 hover:border-gray-400"
                        >
                          <div className="flex items-center gap-3">
                            <Plus className="w-4 h-4 text-gray-500 flex-shrink-0" />
                            <span className="text-sm font-medium text-gray-700">Use a new address</span>
                          </div>
                        </div>
                      </div>

                      {/* Order Items Carousel */}
                      <div className="mb-6">
                        <h3 className="font-medium text-gray-900 mb-3">Your Items ({cart.items.length})</h3>
                        <div className="relative">
                          {cart.items.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setCarouselIdx(i => (i - 1 + cart.items.length) % cart.items.length)}
                              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-7 h-7 bg-white border border-gray-300 rounded-full flex items-center justify-center shadow-sm hover:bg-gray-50"
                            >
                              <ChevronLeft className="w-4 h-4 text-gray-600" />
                            </button>
                          )}
                          {cart.items[carouselIdx] && (() => { const item = cart.items[carouselIdx]; return (
                            <div className="flex gap-4 p-4 bg-gray-50 rounded-lg border border-gray-100">
                              <div className="w-16 h-16 bg-white rounded-md overflow-hidden flex-shrink-0">
                                <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between gap-2">
                                  <div className="min-w-0">
                                    <h4 className="font-medium text-gray-900 text-sm truncate">{item.name}</h4>
                                    <p className="text-xs text-gray-600">{item.designer}</p>
                                    {item.selectedColor && (
                                      <div className="flex items-center mt-1">
                                        <div className="w-3 h-3 rounded-full border border-gray-300 mr-1" style={{ backgroundColor: item.selectedColor.hex }} />
                                        <span className="text-xs text-gray-600">{item.selectedColor.name}</span>
                                      </div>
                                    )}
                                  </div>
                                  <div className="text-right flex-shrink-0">
                                    <p className="font-medium text-gray-900 text-sm flex items-center gap-1 justify-end">
                                      <img src="/ed.png" className="w-[16px] inline-block" alt="" />
                                      {(parsePriceCart(item.price) * item.quantity).toLocaleString()}
                                    </p>
                                    <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ); })()}
                          {cart.items.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setCarouselIdx(i => (i + 1) % cart.items.length)}
                              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-7 h-7 bg-white border border-gray-300 rounded-full flex items-center justify-center shadow-sm hover:bg-gray-50"
                            >
                              <ChevronRight className="w-4 h-4 text-gray-600" />
                            </button>
                          )}
                          {cart.items.length > 1 && (
                            <div className="flex justify-center gap-1.5 mt-3">
                              {cart.items.map((_, i) => (
                                <button key={i} type="button" onClick={() => setCarouselIdx(i)} className={`w-1.5 h-1.5 rounded-full transition-colors ${i === carouselIdx ? 'bg-gray-900' : 'bg-gray-300'}`} />
                              ))}
                            </div>
                          )}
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

                      {stockIssues.length > 0 && (
                        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                          <p className="text-sm font-medium text-red-700 mb-2">Some items are unavailable or have limited stock:</p>
                          <ul className="space-y-1">
                            {stockIssues.map((issue, i) => (
                              <li key={i} className="text-xs text-red-600">
                                <span className="font-medium">{issue.name}</span>
                                {issue.available === 0
                                  ? ' — out of stock'
                                  : ` — requested ${issue.requested}, only ${issue.available} available`}
                              </li>
                            ))}
                          </ul>
                          <p className="text-xs text-red-500 mt-2">Please update your cart before continuing.</p>
                        </div>
                      )}

                      <div className="mb-4">
                        <div className="flex items-start">
                          <input
                            id="shippingConfirmedPicker"
                            type="checkbox"
                            checked={shippingConfirmed}
                            onChange={e => {
                              setShippingConfirmed(e.target.checked);
                              if (formErrors.confirm) {
                                setFormErrors(prev => { const next = { ...prev }; delete next.confirm; return next; });
                              }
                            }}
                            className="h-4 w-4 mt-0.5 text-black focus:ring-black bg-white border-gray-300 rounded flex-shrink-0"
                          />
                          <label htmlFor="shippingConfirmedPicker" className="ml-2 text-sm text-gray-700">
                            I confirm my shipping address and contact details are correct
                          </label>
                        </div>
                        {formErrors.confirm && (
                          <p className="mt-1 text-xs text-red-600 ml-6">{formErrors.confirm}</p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSubmit()}
                        disabled={!shippingConfirmed || stockChecking || stockIssues.length > 0}
                        className="w-full bg-black text-white py-4 px-6 font-medium hover:bg-gray-900 transition-all duration-300 uppercase tracking-wide flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {stockChecking ? 'CHECKING STOCK…' : 'CONTINUE TO PAYMENT'}
                      </button>
                    </div>
                  ) : (
                    // Show address input form
                    <form onSubmit={handleSubmit}>
                      {addresses.filter(a => a.address_type !== 'billing').length > 0 && (
                        <button
                          type="button"
                          onClick={() => setShowAddressForm(false)}
                          className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-black mb-5"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          Back to saved addresses
                        </button>
                      )}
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
                            className={`w-full px-4 py-3 bg-white border rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900 ${formErrors.firstName ? 'border-red-500' : 'border-gray-300'}`}
                          />
                          {formErrors.firstName && <p className="mt-1 text-xs text-red-600">{formErrors.firstName}</p>}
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
                            className={`w-full px-4 py-3 bg-white border rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900 ${formErrors.lastName ? 'border-red-500' : 'border-gray-300'}`}
                          />
                          {formErrors.lastName && <p className="mt-1 text-xs text-red-600">{formErrors.lastName}</p>}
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
                            disabled={isAuthenticated}
                            className={`w-full px-4 py-3 border rounded-lg focus:outline-none text-gray-900 ${
                              isAuthenticated
                                ? 'bg-gray-100 border-gray-200 text-gray-500 cursor-not-allowed'
                                : `bg-white focus:ring-1 focus:ring-black focus:border-black ${formErrors.email ? 'border-red-500' : 'border-gray-300'}`
                            }`}
                          />
                          {isAuthenticated && (
                            <p className="mt-1 text-xs text-gray-500">Email is linked to your account and cannot be changed here.</p>
                          )}
                          {!isAuthenticated && formErrors.email && <p className="mt-1 text-xs text-red-600">{formErrors.email}</p>}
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
                            placeholder="+971 5x xxx xxxx"
                            className={`w-full px-4 py-3 bg-white border rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900 ${formErrors.phone ? 'border-red-500' : 'border-gray-300'}`}
                          />
                          {formErrors.phone && <p className="mt-1 text-xs text-red-600">{formErrors.phone}</p>}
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
                          className={`w-full px-4 py-3 bg-white border rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900 ${formErrors.address ? 'border-red-500' : 'border-gray-300'}`}
                        />
                        {formErrors.address && <p className="mt-1 text-xs text-red-600">{formErrors.address}</p>}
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
                            className={`w-full px-4 py-3 bg-white border rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900 ${formErrors.city ? 'border-red-500' : 'border-gray-300'}`}
                          />
                          {formErrors.city && <p className="mt-1 text-xs text-red-600">{formErrors.city}</p>}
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
                            className={`w-full px-4 py-3 bg-white border rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-black text-gray-900 ${formErrors.postalCode ? 'border-red-500' : 'border-gray-300'}`}
                          />
                          {formErrors.postalCode && <p className="mt-1 text-xs text-red-600">{formErrors.postalCode}</p>}
                        </div>
                      </div>

                      {isAuthenticated && (
                        <div className="mb-4">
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

                      {/* Order Items Carousel */}
                      <div className="mb-6">
                        <h3 className="font-medium text-gray-900 mb-3">Your Items ({cart.items.length})</h3>
                        <div className="relative">
                          {cart.items.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setCarouselIdx(i => (i - 1 + cart.items.length) % cart.items.length)}
                              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-7 h-7 bg-white border border-gray-300 rounded-full flex items-center justify-center shadow-sm hover:bg-gray-50"
                            >
                              <ChevronLeft className="w-4 h-4 text-gray-600" />
                            </button>
                          )}
                          {cart.items[carouselIdx] && (() => { const item = cart.items[carouselIdx]; return (
                            <div className="flex gap-4 p-4 bg-gray-50 rounded-lg border border-gray-100">
                              <div className="w-16 h-16 bg-white rounded-md overflow-hidden flex-shrink-0">
                                <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between gap-2">
                                  <div className="min-w-0">
                                    <h4 className="font-medium text-gray-900 text-sm truncate">{item.name}</h4>
                                    <p className="text-xs text-gray-600">{item.designer}</p>
                                    {item.selectedColor && (
                                      <div className="flex items-center mt-1">
                                        <div className="w-3 h-3 rounded-full border border-gray-300 mr-1" style={{ backgroundColor: item.selectedColor.hex }} />
                                        <span className="text-xs text-gray-600">{item.selectedColor.name}</span>
                                      </div>
                                    )}
                                  </div>
                                  <div className="text-right flex-shrink-0">
                                    <p className="font-medium text-gray-900 text-sm flex items-center gap-1 justify-end">
                                      <img src="/ed.png" className="w-[16px] inline-block" alt="" />
                                      {(parsePriceCart(item.price) * item.quantity).toLocaleString()}
                                    </p>
                                    <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ); })()}
                          {cart.items.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setCarouselIdx(i => (i + 1) % cart.items.length)}
                              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-7 h-7 bg-white border border-gray-300 rounded-full flex items-center justify-center shadow-sm hover:bg-gray-50"
                            >
                              <ChevronRight className="w-4 h-4 text-gray-600" />
                            </button>
                          )}
                          {cart.items.length > 1 && (
                            <div className="flex justify-center gap-1.5 mt-3">
                              {cart.items.map((_, i) => (
                                <button key={i} type="button" onClick={() => setCarouselIdx(i)} className={`w-1.5 h-1.5 rounded-full transition-colors ${i === carouselIdx ? 'bg-gray-900' : 'bg-gray-300'}`} />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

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

                      {stockIssues.length > 0 && (
                        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                          <p className="text-sm font-medium text-red-700 mb-2">Some items are unavailable or have limited stock:</p>
                          <ul className="space-y-1">
                            {stockIssues.map((issue, i) => (
                              <li key={i} className="text-xs text-red-600">
                                <span className="font-medium">{issue.name}</span>
                                {issue.available === 0
                                  ? ' — out of stock'
                                  : ` — requested ${issue.requested}, only ${issue.available} available`}
                              </li>
                            ))}
                          </ul>
                          <p className="text-xs text-red-500 mt-2">Please update your cart before continuing.</p>
                        </div>
                      )}

                      <div className="mb-4">
                        <div className="flex items-start">
                          <input
                            id="shippingConfirmedForm"
                            type="checkbox"
                            checked={shippingConfirmed}
                            onChange={e => {
                              setShippingConfirmed(e.target.checked);
                              if (formErrors.confirm) {
                                setFormErrors(prev => { const next = { ...prev }; delete next.confirm; return next; });
                              }
                            }}
                            className="h-4 w-4 mt-0.5 text-black focus:ring-black bg-white border-gray-300 rounded flex-shrink-0"
                          />
                          <label htmlFor="shippingConfirmedForm" className="ml-2 text-sm text-gray-700">
                            I confirm my shipping address and contact details are correct
                          </label>
                        </div>
                        {formErrors.confirm && (
                          <p className="mt-1 text-xs text-red-600 ml-6">{formErrors.confirm}</p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={!shippingConfirmed || stockChecking || stockIssues.length > 0}
                        className="w-full bg-black text-white py-4 px-6 font-medium hover:bg-gray-900 transition-all duration-300 uppercase tracking-wide flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {stockChecking ? 'CHECKING STOCK…' : 'CONTINUE TO PAYMENT'}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>

            {/* Payment Information */}
            <div className="bg-gray-50 rounded-lg overflow-hidden">
              <div className="p-6">
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium mr-3 bg-black text-white">
                    2
                  </div>
                  <h2 className="font-medium text-lg text-gray-900">Payment Method</h2>
                </div>
              </div>

              {activeStep === 'payment' && (
                <>
                  <Elements stripe={stripePromise}>
                    <CustomCheckoutForm
                      amount={orderTotal}
                      onPaySubmit={handlePlaceOrder}
                    />
                  </Elements>

                  {/* Order-creation failed after payment — inline recovery UI.
                      Payment has already been captured; do NOT redirect to cart. */}
                  {orderCreationFailed && (
                    <div className="mx-4 mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                      {orderCreationFailed.type === 'stock' ? (
                        <>
                          <p className="text-sm font-medium text-red-800 mb-2">
                            Some items are no longer available
                          </p>
                          <ul className="text-sm text-red-700 mb-3 space-y-1 list-disc list-inside">
                            {orderCreationFailed.items.map((item, i) => (
                              <li key={i}>
                                <span className="font-medium">{item.productName}</span>
                                {' '}— requested {item.requestedQty}, only {item.availableStock} in stock
                              </li>
                            ))}
                          </ul>
                          <p className="text-xs text-red-600 mb-3">
                            Your payment was processed successfully. You can retry to place the order with
                            current stock levels, or{' '}
                            <Link href="/contact" className="underline font-medium">contact our support team</Link>
                            {' '}for a refund if items remain unavailable.
                          </p>
                          <button
                            type="button"
                            onClick={handlePlaceOrder}
                            disabled={isProcessing}
                            className="w-full bg-black text-white py-2 px-4 text-sm font-medium rounded-md hover:bg-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                          >
                            {isProcessing ? (
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                              'Retry Order'
                            )}
                          </button>
                        </>
                      ) : (
                        <>
                          <p className="text-sm font-medium text-red-800 mb-1">Order creation failed</p>
                          <p className="text-sm text-red-700 mb-3">{orderCreationFailed.message}</p>
                          <p className="text-xs text-red-600 mb-3">
                            Your payment was processed. Click &quot;Retry&quot; to create your order without being charged again.
                          </p>
                          <button
                            type="button"
                            onClick={handlePlaceOrder}
                            disabled={isProcessing}
                            className="w-full bg-black text-white py-2 px-4 text-sm font-medium rounded-md hover:bg-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                          >
                            {isProcessing ? (
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                              'Retry Order'
                            )}
                          </button>
                        </>
                      )}
                    </div>
                  )}

                  <div className="px-4 pb-4 text-center text-xs text-gray-500">
                    By placing your order, you agree to our{' '}
                    <Link href="/terms-of-service" className="text-gray-900 hover:underline">
                      Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link href="/privacy-policy" className="text-gray-900 hover:underline">
                      Privacy Policy
                    </Link>
                  </div>
                </>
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
                    {displayedShipping === 0 ? 'Free' : (
                      <span className="flex items-center gap-1">
                        <img src="/ed.png" className="w-[20px] inline-block" alt="" />
                        {displayedShipping.toLocaleString()}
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
                    {orderTotal.toLocaleString()}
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
                    <Link href="/terms-of-service" className="text-gray-700 hover:underline">
                      Terms of Service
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
