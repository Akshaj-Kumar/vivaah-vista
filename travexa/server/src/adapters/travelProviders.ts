import crypto from 'crypto';
import axios from 'axios';

export interface ProviderStatus {
  service: string;
  provider: string;
  mode: 'LIVE_API' | 'SANDBOX' | 'DEMO_SAMPLE';
  configured: boolean;
  notice: string;
}

export const getIntegrationStatuses = (): ProviderStatus[] => {
  const hasAmadeus = Boolean(process.env.AMADEUS_CLIENT_ID && process.env.AMADEUS_CLIENT_SECRET);
  const hasDuffel = Boolean(process.env.DUFFEL_ACCESS_TOKEN);
  const hasHotelbeds = Boolean(process.env.HOTELBEDS_API_KEY && process.env.HOTELBEDS_SECRET);
  const hasIRCTC = Boolean(process.env.IRCTC_PARTNER_API_KEY);
  const hasRazorpay = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
  const hasStripe = Boolean(process.env.STRIPE_SECRET_KEY);
  const hasMaps = Boolean(process.env.GOOGLE_MAPS_API_KEY);

  return [
    {
      service: 'Flights',
      provider: hasDuffel ? 'Duffel' : hasAmadeus ? 'Amadeus' : 'TRAVEXA Sample Aviation Adapter',
      mode: hasDuffel || hasAmadeus ? 'LIVE_API' : 'DEMO_SAMPLE',
      configured: hasDuffel || hasAmadeus,
      notice:
        hasDuffel || hasAmadeus
          ? 'Connected to configured flight distribution credentials.'
          : 'Demo Mode: Live airline GDS credentials unset. Displaying clearly labelled sample flight inventory.',
    },
    {
      service: 'Hotels',
      provider: hasHotelbeds ? 'Hotelbeds' : 'TRAVEXA Sample Hospitality Adapter',
      mode: hasHotelbeds ? 'LIVE_API' : 'DEMO_SAMPLE',
      configured: hasHotelbeds,
      notice: hasHotelbeds
        ? 'Connected to Hotelbeds API.'
        : 'Demo Mode: Live hotel bedbank credentials unset. Displaying sample property catalog.',
    },
    {
      service: 'Indian Railways',
      provider: hasIRCTC ? 'Authorized IRCTC Partner' : 'TRAVEXA Rail Preview Adapter',
      mode: hasIRCTC ? 'LIVE_API' : 'DEMO_SAMPLE',
      configured: hasIRCTC,
      notice: hasIRCTC
        ? 'Connected to authorized railway partner API.'
        : 'Demo Mode: Live IRCTC booking disabled without authorized partner credentials. No simulated confirmed IRCTC tickets in production.',
    },
    {
      service: 'Payments (India & Global)',
      provider: hasRazorpay ? 'Razorpay' : hasStripe ? 'Stripe' : 'TRAVEXA Sandbox Checkout Adapter',
      mode: hasRazorpay || hasStripe ? 'SANDBOX' : 'DEMO_SAMPLE',
      configured: hasRazorpay || hasStripe,
      notice:
        hasRazorpay || hasStripe
          ? 'Gateway keys configured with server-side signature verification.'
          : 'Sandbox Demo Mode: Emulated server-verified order & HMAC verification flow.',
    },
    {
      service: 'Maps & Geocoding',
      provider: hasMaps ? 'Google Maps Platform' : 'Interactive Coordinate Map Fallback',
      mode: hasMaps ? 'LIVE_API' : 'DEMO_SAMPLE',
      configured: hasMaps,
      notice: hasMaps ? 'Google Maps API configured.' : 'Interactive map fallback active.',
    },
  ];
};

// Optional Amadeus OAuth check when credentials are supplied
export const fetchAmadeusToken = async (): Promise<string | null> => {
  if (!process.env.AMADEUS_CLIENT_ID || !process.env.AMADEUS_CLIENT_SECRET) return null;
  try {
    const base =
      process.env.AMADEUS_ENV === 'production'
        ? 'https://api.amadeus.com'
        : 'https://test.api.amadeus.com';
    const params = new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: process.env.AMADEUS_CLIENT_ID,
      client_secret: process.env.AMADEUS_CLIENT_SECRET,
    });
    const res = await axios.post(`${base}/v1/security/oauth2/token`, params.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      timeout: 5000,
    });
    return res.data?.access_token || null;
  } catch {
    return null;
  }
};

export const verifyRazorpaySignature = (orderId: string, paymentId: string, signature: string): boolean => {
  const secret = process.env.RAZORPAY_KEY_SECRET || 'travexa_sandbox_hmac_secret';
  const expected = crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
  return expected === signature;
};

export const generateSandboxSignature = (orderId: string, paymentId: string): string => {
  const secret = process.env.RAZORPAY_KEY_SECRET || 'travexa_sandbox_hmac_secret';
  return crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
};
