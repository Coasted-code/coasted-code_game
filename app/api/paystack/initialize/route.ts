import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    console.log('=== PAYSTACK INITIALIZE REQUEST ===');
    const body = await req.json()
    const { email, phone, ageBand, parentName, childName, amountGhs, amount, currency, metadata, callback_url } = body
    
    console.log('Request body:', body);

    // Support both old format (enrollment) and new format (renewal)
    const paymentAmount = amountGhs || amount;
    const paymentCurrency = currency || 'GHS';
    const paymentMetadata = metadata || {
      phone,
      ageBand,
      parentName,
      childName,
      purpose: 'CoastedCode Enrollment Fee',
      amountGhs: paymentAmount?.toString(),
      amountUnit: 'ghs'
    };
    const paymentCallbackUrl = callback_url || `${process.env.SITE_URL || 'http://localhost:3000'}/enroll/callback`;

    // Validate required fields
    if (!email || !paymentAmount) {
      console.error('Missing required fields:', { email, paymentAmount });
      return NextResponse.json({ 
        error: 'Missing required fields: email and amount are required' 
      }, { status: 400 })
    }

    const secret = process.env.PAYSTACK_SECRET_KEY
    let site = process.env.SITE_URL

    // Fallback to determine site URL if not set in environment
    if (!site) {
      const host = req.headers.get('host')
      const protocol = req.headers.get('x-forwarded-proto') || 'https'
      site = `${protocol}://${host}`
      console.log('Using fallback site URL:', site)
    }

    console.log('Environment check:', {
      hasSecret: !!secret,
      secretPrefix: secret?.substring(0, 10) + '...',
      hasSite: !!site,
      site: site
    });

    if (!secret || secret.startsWith('sk_test')) {
      console.error('PAYSTACK_SECRET_KEY not configured')
      return NextResponse.json({ 
        error: 'PAYSTACK_SECRET_KEY is missing or using test key',
        details: 'Set PAYSTACK_SECRET_KEY to your LIVE secret key in environment variables'
      }, { status: 500 })
    }

    // Convert amount to pesewas based on explicit unit
    const amountUnit = (paymentMetadata as any)?.amountUnit || (paymentMetadata as any)?.amount_unit || 'ghs';
    let amountPesewas: number;
    if (amountUnit.toLowerCase() === 'pesewas') {
      amountPesewas = Math.round(Number(paymentAmount));
    } else {
      // default to GHS
      amountPesewas = Math.round(Number(paymentAmount) * 100);
    }

    console.log('Initializing Paystack transaction...');
    
    // Initialize Paystack transaction
    const initResponse = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${secret}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email,
        amount: amountPesewas, // in pesewas
        currency: paymentCurrency,
        // Ghana payment channels: Mobile Money + GHIPSS + Card fallback
        channels: ['mobile_money', 'ghipps', 'card'],
        callback_url: paymentCallbackUrl,
        metadata: paymentMetadata
      })
    })

    console.log('Paystack response status:', initResponse.status);
    
    if (!initResponse.ok) {
      console.error('Paystack API error:', initResponse.status, initResponse.statusText);
      const errorText = await initResponse.text();
      console.error('Paystack error response:', errorText);
      return NextResponse.json({ 
        error: `Paystack API error: ${initResponse.status}` 
      }, { status: 400 })
    }

    const json = await initResponse.json()
    console.log('Paystack response:', json);

    if (!json.status) {
      console.error('Paystack initialization failed:', json)
      return NextResponse.json({ 
        error: json.message ?? 'Payment initialization failed' 
      }, { status: 400 })
    }

    // Return payment URL without Firestore dependency
    return NextResponse.json({
      authorization_url: json.data.authorization_url,
      reference: json.data.reference,
      access_code: json.data.access_code,
      message: 'Payment initialized successfully'
    })

  } catch (error) {
    console.error('Payment initialization error:', error)
    return NextResponse.json({ 
      error: 'Internal server error' 
    }, { status: 500 })
  }
}
