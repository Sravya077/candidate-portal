import React, { useEffect, useState } from 'react';
import { CreditCard, Loader2 } from 'lucide-react';
import { apiRequest } from '../utils/api.js';
import { toast } from 'sonner';

const RazorpayPayment = ({ candidateId, amount, verificationId, selectedItems = [], includeCriminal = false, onSuccess, onError }) => {
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderData, setOrderData] = useState(null);
  const [razorpayKey, setRazorpayKey] = useState(null);

  // Default fallback key (will be overridden by backend response)
  const DEFAULT_RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_dAILQsE3i9BA6L';

  useEffect(() => {
    // Load Razorpay script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      setIsScriptLoaded(true);
      createOrder();
    };
    script.onerror = () => {
      console.error('Failed to load Razorpay script');
      onError?.('Failed to load payment gateway');
    };
    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, [candidateId]);

  const createOrder = async () => {
    try {
      const response = await apiRequest('/razorpay/create-order', {
        method: 'POST',
        body: JSON.stringify({
          candidateId,
          amount,
          selectedItems,
          includeCriminal,
          verificationId
        })
      });

      if (response.success && response.data) {
        // Validate order data
        if (!response.data.orderId) {
          console.error('❌ Order created but orderId is missing:', response.data);
          onError?.('Order created but invalid response from server');
          return;
        }
        
        // Use the Razorpay Key ID from backend (must match the key used to create the order)
        if (response.data.razorpayKeyId) {
          setRazorpayKey(response.data.razorpayKeyId);
          console.log('✅ Using Razorpay Key ID from backend:', response.data.razorpayKeyId);
        } else {
          // Fallback to default key if backend doesn't provide it
          setRazorpayKey(DEFAULT_RAZORPAY_KEY);
          console.warn('⚠️ Backend did not provide Razorpay Key ID, using default');
        }
        
        console.log('✅ Order data received:', {
          orderId: response.data.orderId,
          amount: response.data.amount,
          currency: response.data.currency,
          razorpayKeyId: response.data.razorpayKeyId || DEFAULT_RAZORPAY_KEY
        });
        
        setOrderData(response.data);
      } else {
        console.error('❌ Order creation failed:', response);
        onError?.(response.message || response.error || 'Failed to create payment order');
      }
    } catch (error) {
      console.error('❌ Error creating order:', error);
      onError?.(error.response?.data?.error || error.message || 'Network error. Please try again.');
    }
  };

  const handlePayment = () => {
    if (!isScriptLoaded || !orderData || !window.Razorpay) {
      onError?.('Payment gateway not ready. Please refresh and try again.');
      return;
    }

    // Validate order data before proceeding
    if (!orderData.orderId) {
      console.error('❌ Order ID is missing:', orderData);
      onError?.('Invalid order data. Please try again.');
      return;
    }

    console.log('🔄 Opening Razorpay checkout with order:', {
      orderId: orderData.orderId,
      amount: orderData.amount,
      currency: orderData.currency
    });

    setIsProcessing(true);

    // Use the Razorpay Key ID from backend (or fallback to default)
    const finalRazorpayKey = razorpayKey || DEFAULT_RAZORPAY_KEY;

    // Validate Razorpay key
    if (!finalRazorpayKey || finalRazorpayKey === 'your_razorpay_key') {
      console.error('❌ Razorpay key not configured');
      onError?.('Payment gateway configuration error. Please contact support.');
      setIsProcessing(false);
      return;
    }

    const options = {
      key: finalRazorpayKey,
      amount: orderData.amount * 100, // Convert to paise
      currency: orderData.currency || 'INR',
      name: 'TalentGrid Suite',
      description: 'Verification Application Payment',
      order_id: orderData.orderId, // Use the order_id from Razorpay
      handler: async function (response) {
        try {
          // Verify payment with backend
          const verifyData = await apiRequest('/razorpay/verify-payment', {
            method: 'POST',
            body: JSON.stringify({
              candidateId: orderData.candidateId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              amount: orderData.amount,
              selectedItems: orderData.selectedItems,
              includeCriminal: orderData.includeCriminal,
              verificationId: verificationId
            })
          });

          if (verifyData.success) {
            onSuccess?.(verifyData.message || 'Payment successful!', verifyData.data);
          } else {
            onError?.(verifyData.error || 'Payment verification failed');
          }
        } catch (error) {
          console.error('Error verifying payment:', error);
          onError?.(error.response?.data?.error || error.message || 'Payment verification failed. Please contact support.');
        } finally {
          setIsProcessing(false);
        }
      },
      prefill: {
        name: '',
        email: '',
        contact: '',
      },
      notes: {
        candidateId: candidateId,
        verificationId: verificationId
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

    // Verify order ID is valid format (Razorpay order IDs typically start with 'order_')
    if (orderData.orderId && !orderData.orderId.startsWith('order_')) {
      console.warn('⚠️ Order ID format unusual (expected to start with "order_"):', orderData.orderId);
    }

    console.log('🔑 Using Razorpay Key ID:', finalRazorpayKey.substring(0, 12) + '...');

    try {
      const razorpay = new window.Razorpay(options);

      razorpay.on('payment.failed', function (response) {
        console.error('❌ Payment failed:', response.error);
        const errorMsg = response.error?.description || response.error?.reason || 'Payment failed';
        onError?.(errorMsg);
        setIsProcessing(false);
      });

      // Handle checkout initialization errors
      razorpay.on('payment.authorized', function (response) {
        console.log('✅ Payment authorized:', response);
      });

      console.log('🔄 Opening Razorpay checkout with order ID:', orderData.orderId);
      razorpay.open();
    } catch (error) {
      console.error('❌ Error initializing Razorpay checkout:', error);
      onError?.('Failed to initialize payment gateway. Please try again.');
      setIsProcessing(false);
    }
  };

  if (!isScriptLoaded || !orderData) {
    return (
      <div className="flex items-center justify-center p-4">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        <span className="ml-2 text-sm text-muted-foreground">Loading payment gateway...</span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-center mb-4">
        <CreditCard className="h-8 w-8 text-primary" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 text-center mb-2">
        Complete Payment
      </h3>
      <p className="text-sm text-gray-600 text-center mb-4">
        Pay ₹{amount} to complete your verification application
      </p>
      <div className="bg-gray-50 rounded-md p-4 mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-gray-700">Verification Amount:</span>
          <span className="text-sm font-semibold text-gray-900">₹{amount}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-500">Payment Gateway:</span>
          <span className="text-xs text-gray-500">Razorpay</span>
        </div>
      </div>
      <button
        onClick={handlePayment}
        disabled={isProcessing}
        className="w-full bg-primary text-white py-2.5 px-4 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isProcessing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Processing...</span>
          </>
        ) : (
          <>
            <CreditCard className="h-4 w-4" />
            <span>Pay ₹{amount}</span>
          </>
        )}
      </button>
    </div>
  );
};

export default RazorpayPayment;

