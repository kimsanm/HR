import QRCode from 'qrcode';

// Calculates standard CRC16 for KHQR EMVCo specification
function crc16(data: string): string {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i++) {
    let x = ((crc >> 8) ^ data.charCodeAt(i)) & 0xff;
    x ^= x >> 4;
    crc = ((crc << 8) ^ (x << 12) ^ (x << 5) ^ x) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function generateKHQRString(params: {
  accountName: string;
  bakongAccountId: string;
  bankName: string;
  amountUSD: number;
  merchantName?: string;
  billNumber?: string;
}): string {
  const { accountName, bakongAccountId, amountUSD, merchantName, billNumber } = params;

  const formattedAmount = amountUSD.toFixed(2);
  const company = merchantName || 'AURA HR SERVICES CO., LTD';
  const bill = billNumber || `SALARY-${Date.now().toString().slice(-6)}`;

  // Construct EMVCo / Bakong KHQR String Payload
  let raw = '';
  raw += '000201'; // Payload Format Indicator
  raw += '010212'; // Dynamic QR

  // Merchant Account Info (30 tag for Bakong KHQR)
  const tag30Val = `0016${bakongAccountId.slice(0, 16)}0112${accountName.slice(0, 12)}`;
  raw += `30${tag30Val.length.toString().padStart(2, '0')}${tag30Val}`;

  raw += '52045999'; // Merchant Category Code
  raw += '5303840';  // Currency Code: 840 (USD)
  
  // Amount
  raw += `54${formattedAmount.length.toString().padStart(2, '0')}${formattedAmount}`;
  
  raw += '5802KH';   // Country Code KH
  
  // Merchant Name
  const cleanComp = company.replace(/[^a-zA-Z0-9\s]/g, '').slice(0, 25);
  raw += `59${cleanComp.length.toString().padStart(2, '0')}${cleanComp}`;
  
  raw += '6010Phnom Penh'; // City
  
  // Bill / Ref number
  const tag62Val = `05${bill.length.toString().padStart(2, '0')}${bill}`;
  raw += `62${tag62Val.length.toString().padStart(2, '0')}${tag62Val}`;

  // CRC Tag
  raw += '6304';
  const checksum = crc16(raw);
  
  return raw + checksum;
}

export async function renderQRCodeDataUrl(text: string): Promise<string> {
  try {
    return await QRCode.toDataURL(text, {
      margin: 2,
      width: 280,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    });
  } catch (err) {
    console.error('Error generating QR code:', err);
    return '';
  }
}

// Calculate distance in meters between two lat/lng coordinates (Haversine formula)
export function calculateGeofenceDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c); // Distance in meters
}
