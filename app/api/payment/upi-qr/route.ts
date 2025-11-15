import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

export async function POST(request: NextRequest) {
  try {
    const { amount, orderId } = await request.json();

    // Create QR code for UPI payment
    const qrCode = await razorpay.qrCode.create({
      type: 'upi_qr',
      name: `Order ${orderId}`,
      usage: 'single_use',
      fixed_amount: true,
      payment_amount: Math.round(amount * 100), // Convert to paise
      description: `Payment for Order #${orderId}`,
      customer_id: `customer_${orderId}`,
      close_by: Math.floor(Date.now() / 1000) + 900, // 15 minutes
      notes: {
        orderId: orderId,
      },
    });

    return NextResponse.json({
      qrCodeUrl: qrCode.image_url,
      qrCodeId: qrCode.id,
    });
  } catch (error) {
    console.error('[v0] UPI QR generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate UPI QR code' },
      { status: 500 }
    );
  }
}
