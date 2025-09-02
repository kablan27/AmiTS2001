
import { NextResponse } from 'next/server';
import { smsService } from '@/lib/sms';

export async function GET() {
  try {
    // Forcer l'initialisation du service
    const status = smsService.getStatus();
    
    return NextResponse.json({
      smsConfigured: status.configured,
      provider: status.provider,
      fromNumber: status.fromNumber,
      env: {
        hasAccountSid: !!process.env.TWILIO_ACCOUNT_SID,
        hasAuthToken: !!process.env.TWILIO_AUTH_TOKEN,
        hasPhoneNumber: !!process.env.TWILIO_PHONE_NUMBER,
        accountSidValue: process.env.TWILIO_ACCOUNT_SID ? `${process.env.TWILIO_ACCOUNT_SID.substring(0, 10)}...` : 'undefined',
        phoneNumberValue: process.env.TWILIO_PHONE_NUMBER || 'undefined'
      }
    });
  } catch (error: any) {
    return NextResponse.json({
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}
