"use client"

import { useState } from 'react';
import { X, Lock, Shield, CreditCard } from 'lucide-react';
import { Elements, CardNumberElement, CardExpiryElement, CardCvcElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { trackEvent } from '@/lib/analytics';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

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

interface AddCardFormProps {
    onSuccess: () => void;
    onCancel: () => void;
}

const AddCardForm: React.FC<AddCardFormProps> = ({ onSuccess, onCancel }) => {
    const stripe = useStripe();
    const elements = useElements();
    
    const [cardholderName, setCardholderName] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [setAsDefault, setSetAsDefault] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!stripe || !elements) {
            return;
        }

        setIsProcessing(true);
        setError(null);

        try {
            const token = localStorage.getItem('access_token');
            
            // Step 1: Create SetupIntent on backend
            const setupResponse = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/create-setup-intent`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!setupResponse.ok) {
                throw new Error('Failed to create setup intent');
            }

            const { clientSecret } = await setupResponse.json();

            // Step 2: Confirm the SetupIntent with card details
            const cardNumberElement = elements.getElement(CardNumberElement);
            
            const { setupIntent, error: confirmError } = await stripe.confirmCardSetup(
                clientSecret,
                {
                    payment_method: {
                        card: cardNumberElement!,
                        billing_details: {
                            name: cardholderName,
                        },
                    },
                }
            );

            if (confirmError) {
                setError(confirmError.message || 'Failed to add card');
                setIsProcessing(false);
                return;
            }

            if (setupIntent.status === 'succeeded') {
                // Step 3: Get payment method details and save to database
                const paymentMethodId = setupIntent.payment_method as string;
                
                // Call backend to retrieve payment method details and save to database
                const saveResponse = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/save-payment-method`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        payment_method_id: paymentMethodId,
                        cardholder_name: cardholderName,
                        is_default: setAsDefault,
                    }),
                });

                if (!saveResponse.ok) {
                    const errorData = await saveResponse.json();
                    throw new Error(errorData.error || 'Failed to save payment method');
                }

                const result = await saveResponse.json();
                trackEvent('payment_method_added');
                onSuccess();
            }
        } catch (err: any) {
            console.error('Error adding card:', err);
            setError(err.message || 'Failed to add card. Please try again.');
            setIsProcessing(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg mb-4">
                <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium text-blue-900">Secure Card Verification</span>
                </div>
                <p className="text-xs text-blue-700">
                    We'll verify your card without charging you. Your card details are encrypted and secure.
                </p>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
                    <span className="text-red-600">❌</span>
                    <p className="text-sm text-red-700 flex-1">{error}</p>
                </div>
            )}

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cardholder Name *
                </label>
                <input
                    type="text"
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                    placeholder="John Doe"
                    required
                    disabled={isProcessing}
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Card Number *
                </label>
                <div className="border border-gray-300 px-4 py-3 rounded-lg focus-within:ring-2 focus-within:ring-black">
                    <CardNumberElement options={CARD_ELEMENT_OPTIONS} />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Expiry Date *
                    </label>
                    <div className="border border-gray-300 px-4 py-3 rounded-lg focus-within:ring-2 focus-within:ring-black">
                        <CardExpiryElement options={CARD_ELEMENT_OPTIONS} />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        CVC *
                    </label>
                    <div className="border border-gray-300 px-4 py-3 rounded-lg focus-within:ring-2 focus-within:ring-black">
                        <CardCvcElement options={CARD_ELEMENT_OPTIONS} />
                    </div>
                </div>
            </div>

            <div className="flex items-center">
                <input
                    type="checkbox"
                    id="setAsDefault"
                    checked={setAsDefault}
                    onChange={(e) => setSetAsDefault(e.target.checked)}
                    className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                    disabled={isProcessing}
                />
                <label htmlFor="setAsDefault" className="ml-2 block text-sm text-gray-700">
                    Set as default payment method
                </label>
            </div>

            <div className="flex gap-3 pt-4">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isProcessing}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 font-medium"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={isProcessing || !stripe || !cardholderName}
                    className="flex-1 px-4 py-3 bg-black text-white rounded-lg hover:bg-gray-900 transition-colors disabled:opacity-50 font-medium flex items-center justify-center"
                >
                    {isProcessing ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Verifying...
                        </>
                    ) : (
                        'Add Card'
                    )}
                </button>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                <Lock className="w-3 h-3" />
                <span>256-bit SSL encryption • PCI DSS compliant</span>
            </div>
        </form>
    );
};

interface AddCardModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const AddCardModal: React.FC<AddCardModalProps> = ({ isOpen, onClose, onSuccess }) => {
    if (!isOpen) return null;

    const handleSuccess = () => {
        onSuccess();
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-xl w-full max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <CreditCard className="w-5 h-5" />
                        <h2 className="text-xl font-semibold">Add New Card</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>
                
                <div className="p-6">
                    <Elements stripe={stripePromise}>
                        <AddCardForm onSuccess={handleSuccess} onCancel={onClose} />
                    </Elements>
                </div>
            </div>
        </div>
    );
};

export default AddCardModal;