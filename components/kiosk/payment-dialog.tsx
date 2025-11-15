"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Loader2, CreditCard, Smartphone, CheckCircle2, XCircle } from 'lucide-react';
import { PaymentService } from "@/lib/services/payment-service";
import { PrinterService } from "@/lib/services/printer-service";
import Image from "next/image";

interface PaymentDialogProps {
  open: boolean;
  onClose: () => void;
  orderId: string;
  orderNumber: number;
  amount: number;
  customerName?: string;
  customerPhone?: string;
  onPaymentSuccess: () => void;
  receiptData: any;
}

type PaymentMethod = 'card' | 'upi';
type PaymentStatus = 'selecting' | 'processing' | 'success' | 'failed';

export function PaymentDialog({
  open,
  onClose,
  orderId,
  orderNumber,
  amount,
  customerName,
  customerPhone,
  onPaymentSuccess,
  receiptData,
}: PaymentDialogProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [status, setStatus] = useState<PaymentStatus>('selecting');
  const [upiQrCode, setUpiQrCode] = useState<string>('');
  const [error, setError] = useState<string>('');

  const paymentService = PaymentService.getInstance();
  const printerService = PrinterService.getInstance();

  useEffect(() => {
    if (open) {
      // Load Razorpay SDK
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);

      return () => {
        document.body.removeChild(script);
      };
    }
  }, [open]);

  const handleCardPayment = async () => {
    setStatus('processing');
    setError('');

    try {
      const order = await paymentService.createOrder({
        amount,
        orderId,
        customerName,
        customerPhone,
      });

      paymentService.openPaymentModal(
        order,
        { amount, orderId, customerName, customerPhone },
        async (response) => {
          console.log('[v0] Payment successful:', response);
          setStatus('success');
          
          // Print receipt
          await printerService.printReceipt(receiptData);
          
          setTimeout(() => {
            onPaymentSuccess();
            onClose();
          }, 2000);
        },
        (error) => {
          console.error('[v0] Payment failed:', error);
          setStatus('failed');
          setError(error.message || 'Payment failed. Please try again.');
        }
      );
    } catch (error: any) {
      console.error('[v0] Payment error:', error);
      setStatus('failed');
      setError(error.message || 'Failed to initiate payment');
    }
  };

  const handleUpiPayment = async () => {
    setStatus('processing');
    setError('');

    try {
      const qrCodeUrl = await paymentService.generateUpiQr({
        amount,
        orderId,
        customerName,
        customerPhone,
      });

      setUpiQrCode(qrCodeUrl);
      
      // Poll for payment status (simulate)
      pollPaymentStatus();
    } catch (error: any) {
      console.error('[v0] UPI QR error:', error);
      setStatus('failed');
      setError(error.message || 'Failed to generate UPI QR code');
    }
  };

  const pollPaymentStatus = () => {
    // In production, implement actual payment status polling
    // For demo, simulate successful payment after 5 seconds
    setTimeout(async () => {
      setStatus('success');
      
      // Print receipt
      await printerService.printReceipt(receiptData);
      
      setTimeout(() => {
        onPaymentSuccess();
        onClose();
      }, 2000);
    }, 5000);
  };

  const handleProceed = () => {
    if (paymentMethod === 'card') {
      handleCardPayment();
    } else {
      handleUpiPayment();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Payment - Order #{orderNumber}</DialogTitle>
          <DialogDescription>
            Total Amount: ${amount.toFixed(2)}
          </DialogDescription>
        </DialogHeader>

        {status === 'selecting' && (
          <div className="space-y-6">
            <RadioGroup value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}>
              <div className="flex items-center space-x-3 border rounded-lg p-4 cursor-pointer hover:bg-accent" onClick={() => setPaymentMethod('upi')}>
                <RadioGroupItem value="upi" id="upi" />
                <Label htmlFor="upi" className="flex items-center gap-3 cursor-pointer flex-1">
                  <Smartphone className="h-5 w-5" />
                  <div>
                    <div className="font-semibold">UPI Payment</div>
                    <div className="text-sm text-muted-foreground">Scan QR code with any UPI app</div>
                  </div>
                </Label>
              </div>

              <div className="flex items-center space-x-3 border rounded-lg p-4 cursor-pointer hover:bg-accent" onClick={() => setPaymentMethod('card')}>
                <RadioGroupItem value="card" id="card" />
                <Label htmlFor="card" className="flex items-center gap-3 cursor-pointer flex-1">
                  <CreditCard className="h-5 w-5" />
                  <div>
                    <div className="font-semibold">Card Payment</div>
                    <div className="text-sm text-muted-foreground">Credit/Debit card, Net Banking</div>
                  </div>
                </Label>
              </div>
            </RadioGroup>

            <Button className="w-full" size="lg" onClick={handleProceed}>
              Proceed to Pay ${amount.toFixed(2)}
            </Button>
          </div>
        )}

        {status === 'processing' && paymentMethod === 'upi' && upiQrCode && (
          <div className="space-y-4 text-center py-4">
            <div>
              <h3 className="font-semibold mb-2">Scan QR Code to Pay</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Open any UPI app and scan the QR code below
              </p>
            </div>
            
            <div className="flex justify-center">
              <div className="border-4 border-primary rounded-lg p-4 bg-white">
                <Image
                  src={upiQrCode || "/placeholder.svg"}
                  alt="UPI QR Code"
                  width={250}
                  height={250}
                  className="w-64 h-64"
                />
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Waiting for payment...
            </div>
          </div>
        )}

        {status === 'processing' && paymentMethod === 'card' && (
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-center text-muted-foreground">
              Processing your payment...
            </p>
          </div>
        )}

        {status === 'success' && (
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <CheckCircle2 className="h-16 w-16 text-green-500" />
            <div className="text-center">
              <h3 className="font-semibold text-lg mb-2">Payment Successful!</h3>
              <p className="text-muted-foreground">
                Your receipt is being printed...
              </p>
            </div>
          </div>
        )}

        {status === 'failed' && (
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <XCircle className="h-16 w-16 text-destructive" />
            <div className="text-center">
              <h3 className="font-semibold text-lg mb-2">Payment Failed</h3>
              <p className="text-muted-foreground mb-4">{error}</p>
              <Button onClick={() => setStatus('selecting')}>
                Try Again
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
