// Payment service for Razorpay integration
export interface PaymentOptions {
  amount: number;
  orderId: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
}

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
}

export class PaymentService {
  private static instance: PaymentService;
  private razorpayKeyId: string = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';

  private constructor() {}

  static getInstance(): PaymentService {
    if (!PaymentService.instance) {
      PaymentService.instance = new PaymentService();
    }
    return PaymentService.instance;
  }

  // Create Razorpay order
  async createOrder(options: PaymentOptions): Promise<RazorpayOrder> {
    const response = await fetch('/api/payment/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: Math.round(options.amount * 100), // Convert to paise
        orderId: options.orderId,
        customerName: options.customerName,
        customerPhone: options.customerPhone,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to create payment order');
    }

    return response.json();
  }

  // Open Razorpay payment modal
  openPaymentModal(
    order: RazorpayOrder,
    options: PaymentOptions,
    onSuccess: (response: any) => void,
    onFailure: (error: any) => void
  ) {
    if (typeof window === 'undefined' || !(window as any).Razorpay) {
      throw new Error('Razorpay SDK not loaded');
    }

    const razorpayOptions = {
      key: this.razorpayKeyId,
      amount: order.amount,
      currency: order.currency,
      name: 'Restaurant Order',
      description: `Order #${options.orderId}`,
      order_id: order.id,
      prefill: {
        name: options.customerName || '',
        contact: options.customerPhone || '',
        email: options.customerEmail || '',
      },
      theme: {
        color: '#10b981',
      },
      handler: async (response: any) => {
        try {
          // Verify payment on backend
          const verifyResponse = await fetch('/api/payment/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: options.orderId,
            }),
          });

          if (verifyResponse.ok) {
            onSuccess(response);
          } else {
            throw new Error('Payment verification failed');
          }
        } catch (error) {
          onFailure(error);
        }
      },
      modal: {
        ondismiss: () => {
          onFailure(new Error('Payment cancelled by user'));
        },
      },
    };

    const razorpay = new (window as any).Razorpay(razorpayOptions);
    razorpay.open();
  }

  // Generate UPI QR code
  async generateUpiQr(options: PaymentOptions): Promise<string> {
    const response = await fetch('/api/payment/upi-qr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: options.amount,
        orderId: options.orderId,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to generate UPI QR');
    }

    const data = await response.json();
    return data.qrCodeUrl;
  }
}
