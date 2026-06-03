"use client"

import { useAuth } from '@/contexts/AuthContext';
import { paymentService } from '@/services/paymentService';
import {
    CardNumberElement,
    CardExpiryElement,
    CardCvcElement,
    useStripe,
    useElements,
} from '@stripe/react-stripe-js';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { trackEvent } from '@/lib/analytics';

const CARD_ELEMENT_OPTIONS = {
    style: {
        base: {
            fontSize: '16px',
            fontFamily: 'Arial, sans-serif',
            color: '#1a1a1a',
            '::placeholder': { color: '#a3a3a3' },
        },
        invalid: { color: '#e5424d' },
    },
};

interface SavedPaymentMethod {
    id: string;
    card_brand: string;
    card_last4: string;
    card_exp_month: string;
    card_exp_year: string;
    stripe_payment_method_id: string;
    is_default: boolean;
}

export const CustomCheckoutForm: React.FC<{ amount: number; onPaySubmit: any }> = ({ onPaySubmit, amount }) => {
    const navigate = useRouter();
    const stripe = useStripe();
    const elements = useElements();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    
    // NEW: Save card functionality
    const [saveCard, setSaveCard] = useState(false);
    const [savedCards, setSavedCards] = useState<SavedPaymentMethod[]>([]);
    const [selectedSavedCard, setSelectedSavedCard] = useState<string | null>(null);
    const [useNewCard, setUseNewCard] = useState(true);
    const [loadingCards, setLoadingCards] = useState(true);

    const { user, isAuthenticated, loading: authLoading } = useAuth();

    useEffect(() => {
        if (user) {
            setEmail(user.email);
            fetchSavedCards();
        } else if (!authLoading) {
            // Guest user no saved cards to fetch
            setLoadingCards(false);
        }
    }, [user, authLoading]);

    // NEW: Fetch saved cards
    const fetchSavedCards = async () => {
        try {
            setLoadingCards(true);
            const cards = await paymentService.getUserPaymentMethods();
            const validCards = cards.filter(card => 
                card.stripe_payment_method_id && 
                card.payment_type === 'card'
            );
            setSavedCards(validCards as SavedPaymentMethod[]);
            
            // Auto-select default card if exists
            const defaultCard = validCards.find(card => card.is_default);
            if (defaultCard && validCards.length > 0) {
                setSelectedSavedCard(defaultCard.id);
                setUseNewCard(false);
            }
        } catch (error) {
            console.error('Error fetching saved cards:', error);
        } finally {
            setLoadingCards(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();        

        if (!stripe || !elements || isProcessing) return;

        trackEvent('checkout_form_submitted', { payment_method: selectedSavedCard ? 'saved_card' : 'new_card', amount });
        setIsProcessing(true);
        setStatus('');

        try {
            let paymentMethodId: string;

            // NEW: Check if using saved card or new card
            if (!useNewCard && selectedSavedCard) {
                const savedCard = savedCards.find(card => card.id === selectedSavedCard);
                if (!savedCard || !savedCard.stripe_payment_method_id) {
                    setStatus(' Invalid saved card selected');
                    setIsProcessing(false);
                    return;
                }
                paymentMethodId = savedCard.stripe_payment_method_id;
                console.log('💳 Using saved payment method:', paymentMethodId);
            } else {
                // Create new payment method
                const cardNumberElement = elements.getElement(CardNumberElement);
                const result = await stripe.createPaymentMethod({
                    type: 'card',
                    card: cardNumberElement!,
                    billing_details: { name, email },
                });

                if (result.error) {
                    setStatus(` ${result.error.message}`);
                    setIsProcessing(false);
                    return;
                }
                paymentMethodId = result.paymentMethod.id;
            }

            // NEW: Send saveCard flag to backend
            const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/create-payment-intent`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                    paymentMethodId,
                    email,
                    amount,
                    userID: user?.id,
                    saveCard: useNewCard ? saveCard : false, // Only save if using new card
                }),
            });

            const data = await response.json();

            if (data.requiresAction) {
                const confirmResult = await stripe.confirmCardPayment(data.clientSecret);
                if (confirmResult.error) {
                    setStatus(` ${confirmResult.error.message}`);
                    setIsProcessing(false);
                } else if (confirmResult.paymentIntent.status === 'succeeded') {
                    trackEvent('payment_succeeded', { amount });
                    setStatus('Payment succeeded!');
                    
                    if (useNewCard && saveCard && data.paymentMethod) {
                        await savePaymentMethodToDatabase(data.paymentMethod);
                    }
                    
                    setTimeout(() => {
                        onPaySubmit();
                    }, 500);
                } else {
                    trackEvent('payment_failed', { error_message: confirmResult.error?.message });
                }
            } else if (data.success) {
                trackEvent('payment_succeeded', { amount });
                setStatus(' Payment succeeded!');
                
                if (useNewCard && saveCard && data.paymentMethod) {
                    await savePaymentMethodToDatabase(data.paymentMethod);
                }
                
                setTimeout(() => {
                    onPaySubmit();
                }, 500);
            } else {
                trackEvent('payment_failed', { error_message: data.error });
                setStatus(` ${data.error}`);
                setIsProcessing(false);
            }
        } catch (error: any) {
            trackEvent('payment_failed', { error_message: error.message || 'Payment failed' });
            console.error('Payment error:', error);
            setStatus(` ${error.message || 'Payment failed'}`);
            setIsProcessing(false);
        }
    };

    // NEW: Save payment method to database
    const savePaymentMethodToDatabase = async (paymentMethod: any) => {
        try {
            await paymentService.createPaymentMethod({
                stripe_payment_method_id: paymentMethod.id,
                payment_type: 'card',
                card_brand: paymentMethod.card.brand,
                card_last4: paymentMethod.card.last4,
                card_exp_month: paymentMethod.card.exp_month.toString().padStart(2, '0'),
                card_exp_year: paymentMethod.card.exp_year.toString(),
                cardholder_name: name,
                is_default: savedCards.length === 0,
            });
            trackEvent('payment_method_added');
        } catch (error) {
            console.error('Failed to save payment method to database:', error);
        }
    };

    if (loadingCards) {
        return (
            <div className="p-4 text-center">
                <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                <p className="text-sm text-gray-600">Loading payment methods...</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="p-4 space-y-4 border rounded-md">
            {/* NEW: Saved Cards Section */}
            {savedCards.length > 0 && (
                <div className="space-y-3 pb-4 border-b">
                    <label className="block text-sm font-medium">Saved Payment Methods</label>
                    {savedCards.map((card) => (
                        <div
                            key={card.id}
                            onClick={() => {
                                setSelectedSavedCard(card.id);
                                setUseNewCard(false);
                            }}
                            className={`border px-3 py-2 rounded-md cursor-pointer transition-colors ${
                                !useNewCard && selectedSavedCard === card.id
                                    ? 'border-black bg-gray-50'
                                    : 'border-gray-300 hover:border-gray-400'
                            }`}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        checked={!useNewCard && selectedSavedCard === card.id}
                                        onChange={() => {
                                            setSelectedSavedCard(card.id);
                                            setUseNewCard(false);
                                        }}
                                        className="mr-2"
                                    />
                                    <span className="text-sm font-medium uppercase">{card.card_brand}</span>
                                    <span className="text-sm ml-2">•••• {card.card_last4}</span>
                                </div>
                                <span className="text-xs text-gray-500">
                                    Exp: {card.card_exp_month}/{card.card_exp_year}
                                </span>
                            </div>
                        </div>
                    ))}
                    <div
                        onClick={() => setUseNewCard(true)}
                        className={`border px-3 py-2 rounded-md cursor-pointer transition-colors ${
                            useNewCard
                                ? 'border-black bg-gray-50'
                                : 'border-gray-300 hover:border-gray-400'
                        }`}
                    >
                        <div className="flex items-center">
                            <input
                                type="radio"
                                name="paymentMethod"
                                checked={useNewCard}
                                onChange={() => setUseNewCard(true)}
                                className="mr-2"
                            />
                            <span className="text-sm font-medium">Use a new card</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Original form - only show if using new card */}
            {useNewCard && (
                <>
                    <div>
                        <label className="block text-sm font-medium">Name on Card *</label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            disabled={isProcessing}
                            className="w-full border px-3 py-2 rounded-md"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Card Number *</label>
                        <div className="border px-3 py-2 rounded-md">
                            <CardNumberElement options={CARD_ELEMENT_OPTIONS} />
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <div className="w-1/2">
                            <label className="block text-sm font-medium">Expiry *</label>
                            <div className="border px-3 py-2 rounded-md">
                                <CardExpiryElement options={CARD_ELEMENT_OPTIONS} />
                            </div>
                        </div>
                        <div className="w-1/2">
                            <label className="block text-sm font-medium">CVC *</label>
                            <div className="border px-3 py-2 rounded-md">
                                <CardCvcElement options={CARD_ELEMENT_OPTIONS} />
                            </div>
                        </div>
                    </div>
                    {/* Save card checkbox only for authenticated users */}
                    {isAuthenticated && (
                        <div className="flex items-center">
                            <input
                                id="saveCard"
                                type="checkbox"
                                checked={saveCard}
                                onChange={(e) => setSaveCard(e.target.checked)}
                                className="h-4 w-4 mr-2"
                            />
                            <label htmlFor="saveCard" className="text-sm">
                                Save this card for future payments
                            </label>
                        </div>
                    )}
                </>
            )}

            <div className="text-xs text-gray-500 mt-1">
                🔒 Secure checkout with 256-bit SSL encryption
            </div>
            <button
                type="submit"
                disabled={!stripe || isProcessing || (!useNewCard && !selectedSavedCard)}
                className="w-full bg-black text-white py-2 rounded-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
                {isProcessing ? (
                    <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        PROCESSING...
                    </>
                ) : (
                    'CONTINUE TO REVIEW'
                )}
            </button>
            {status && <p className="text-center text-sm mt-2">{status}</p>}
        </form>
    );
};