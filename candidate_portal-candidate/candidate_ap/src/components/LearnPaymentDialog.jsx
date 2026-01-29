import React, { useEffect, useState } from 'react';
// import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CreditCard, Loader2, X, GraduationCap, Video, Mic, Calendar } from 'lucide-react';
import { apiRequest } from '../utils/api.js';
import { useToast } from '@/hooks/use-toast';

const LearnPaymentDialog = ({ open, onClose, item, itemType, onPaymentSuccess }) => {
    const { toast } = useToast();
    const [isScriptLoaded, setIsScriptLoaded] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [orderData, setOrderData] = useState(null);
    const [razorpayKey, setRazorpayKey] = useState(null);

    const DEFAULT_RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_dAILQsE3i9BA6L';

    useEffect(() => {
        console.log('LearnPaymentDialog mounted', { open, item, itemType });
        if (open && item) {
            console.log('LearnPaymentDialog: Loading Razorpay script...');
            loadRazorpayScript();
        }
    }, [open, item]);

    const loadRazorpayScript = () => {
        if (window.Razorpay) {
            console.log('LearnPaymentDialog: Razorpay script already loaded');
            setIsScriptLoaded(true);
            createOrder();
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = () => {
            setIsScriptLoaded(true);
            createOrder();
        };
        script.onerror = () => {
            toast({
                title: 'Error',
                description: 'Failed to load payment gateway',
                variant: 'destructive'
            });
        };
        document.body.appendChild(script);
    };

    const createOrder = async () => {
        try {
            console.log('LearnPaymentDialog: Creating order...');
            const response = await apiRequest('/enrollments/payment/create-order', {
                method: 'POST',
                body: JSON.stringify({
                    amount: item.price,
                    itemType: itemType,
                    itemId: item.id,
                    itemTitle: item.title
                })
            });

            console.log('LearnPaymentDialog: Order created response:', response);

            if (response.success && response.data) {
                console.log('LearnPaymentDialog: Order data received', response.data);
                if (response.data.razorpayKeyId) {
                    setRazorpayKey(response.data.razorpayKeyId);
                } else {
                    setRazorpayKey(DEFAULT_RAZORPAY_KEY);
                }
                setOrderData(response.data);
            } else {
                console.error('LearnPaymentDialog: Order creation failed', response);
                toast({
                    title: 'Error',
                    description: response.message || 'Failed to create payment order',
                    variant: 'destructive'
                });
            }
        } catch (error) {
            console.error('LearnPaymentDialog: Order creation error', error);
            toast({
                title: 'Error',
                description: error.message || 'Network error. Please try again.',
                variant: 'destructive'
            });
        }
    };

    const handlePayment = () => {
        console.log('LearnPaymentDialog: handlePayment clicked');

        if (!isScriptLoaded || !orderData || !window.Razorpay) {
            console.error('LearnPaymentDialog: Payment gateway not ready', { isScriptLoaded, orderData, razorpay: !!window.Razorpay });
            toast({
                title: 'Error',
                description: 'Payment gateway not ready. Please try again.',
                variant: 'destructive'
            });
            return;
        }

        setIsProcessing(true);
        const finalRazorpayKey = razorpayKey || DEFAULT_RAZORPAY_KEY;

        const options = {
            key: finalRazorpayKey,
            amount: orderData.amount * 100,
            currency: orderData.currency || 'INR',
            name: 'TalentGrid Suite',
            description: `${itemType.charAt(0).toUpperCase() + itemType.slice(1)} - ${item.title}`,
            order_id: orderData.orderId,
            handler: async function (response) {
                try {
                    const verifyData = await apiRequest('/enrollments/payment/verify', {
                        method: 'POST',
                        body: JSON.stringify({
                            razorpayOrderId: response.razorpay_order_id,
                            razorpayPaymentId: response.razorpay_payment_id,
                            razorpaySignature: response.razorpay_signature,
                            amount: orderData.amount,
                            itemType: itemType,
                            itemId: item.id,
                            itemData: item
                        })
                    });

                    if (verifyData.success) {
                        toast({
                            title: 'Payment Successful!',
                            description: `You can now access ${item.title}`,
                        });

                        // Pass full enrollment data to parent to avoid refetching/re-enrolling
                        onPaymentSuccess(verifyData.data);

                        onClose();
                    } else {
                        toast({
                            title: 'Payment Verification Failed',
                            description: verifyData.error || 'Please contact support',
                            variant: 'destructive'
                        });
                    }
                } catch (error) {
                    toast({
                        title: 'Error',
                        description: error.message || 'Payment verification failed',
                        variant: 'destructive'
                    });
                } finally {
                    setIsProcessing(false);
                }
            },
            prefill: {
                name: '',
                email: '',
                contact: '',
            },
            theme: {
                color: '#5d1b99',
            },
            modal: {
                ondismiss: function () {
                    setIsProcessing(false);
                },
            },
        };

        try {
            const razorpay = new window.Razorpay(options);

            razorpay.on('payment.failed', function (response) {
                toast({
                    title: 'Payment Failed',
                    description: response.error?.description || 'Payment failed',
                    variant: 'destructive'
                });
                setIsProcessing(false);
            });

            razorpay.open();
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to initialize payment gateway',
                variant: 'destructive'
            });
            setIsProcessing(false);
        }
    };

    const getIcon = () => {
        const iconMap = {
            course: <GraduationCap className="h-8 w-8 text-primary" />,
            webinar: <Video className="h-8 w-8 text-blue-600" />,
            podcast: <Mic className="h-8 w-8 text-purple-600" />,
            event: <Calendar className="h-8 w-8 text-green-600" />
        };
        return iconMap[itemType] || <CreditCard className="h-8 w-8 text-primary" />;
    };

    const getActionText = () => {
        const actionMap = {
            course: 'Enroll in',
            webinar: 'Register for',
            podcast: 'Listen to',
            event: 'Register for'
        };
        return actionMap[itemType] || 'Access';
    };

    if (!item) return null;

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[50000] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-all duration-100"
                onClick={onClose}
            />

            {/* Dialog Content */}
            <div className="relative z-[50001] w-full max-w-lg grid gap-4 border bg-background p-6 shadow-lg sm:rounded-lg animate-in fade-in-0 zoom-in-95 slide-in-from-left-1/2 slide-in-from-top-[48%] duration-200">
                <div className="flex flex-col space-y-1.5 text-center sm:text-left">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-lg font-semibold leading-none tracking-tight">
                            {getIcon()}
                            <span>Complete Payment</span>
                        </div>
                        <button
                            onClick={onClose}
                            className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground"
                        >
                            <X className="h-4 w-4" />
                            <span className="sr-only">Close</span>
                        </button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                        Pay to {getActionText()} {item.title}
                    </p>
                </div>

                <div className="space-y-4 py-4">
                    {/* Item Details */}
                    <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                        <div className="flex justify-between items-start">
                            <div className="flex-1">
                                <h4 className="font-semibold text-sm">{item.title}</h4>
                                <p className="text-xs text-muted-foreground mt-1">
                                    {item.instructor || item.host || item.organizer}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            {item.duration && <span>{item.duration}h</span>}
                            {item.level && <span>• {item.level}</span>}
                            {item.category && <span>• {item.category}</span>}
                        </div>
                    </div>

                    {/* Payment Details */}
                    <div className="bg-muted/30 rounded-lg p-4 space-y-2">
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">Amount</span>
                            <span className="text-lg font-bold">₹{item.price}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-muted-foreground">Payment Gateway</span>
                            <span className="text-muted-foreground">Razorpay</span>
                        </div>
                    </div>

                    {/* Payment Button */}
                    {!isScriptLoaded || !orderData ? (
                        <div className="flex items-center justify-center p-4">
                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                            <span className="ml-2 text-sm text-muted-foreground">Loading payment gateway...</span>
                        </div>
                    ) : (
                        <Button
                            onClick={handlePayment}
                            disabled={isProcessing}
                            className="w-full"
                            size="lg"
                        >
                            {isProcessing ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <CreditCard className="h-4 w-4 mr-2" />
                                    Pay ₹{item.price}
                                </>
                            )}
                        </Button>
                    )}

                    <p className="text-xs text-center text-muted-foreground">
                        Secure payment powered by Razorpay
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LearnPaymentDialog;
