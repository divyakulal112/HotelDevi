/**
 * Delivery Distance and Pricing Service for Sri Devi Hotel
 *
 * Location: Aralikatte, Near Police Station, Tiptur, Karnataka – 572201
 * Verified Coordinates: 13.259388° N, 76.478369° E (Google Plus Code: 7J5R7F5H+Q94)
 */

export const RESTAURANT_COORDINATES = {
  name: 'Sri Devi Hotel',
  address: 'Aralikatte, Near Police Station, Tiptur, Karnataka – 572201',
  latitude: 13.259388,
  longitude: 76.478369,
  plusCode: '7J5R7F5H+Q94',
  mapsUrl: 'https://maps.app.goo.gl/1snhPRskXk6MU34p6?g_st=aw',
};

export const MAX_DELIVERY_DISTANCE_KM = 3.0;

export const DELIVERY_TIERS = [
  { minKm: 0.0, maxKm: 0.5, fee: 10, label: '0–500 m' },
  { minKm: 0.5, maxKm: 1.0, fee: 20, label: 'Above 500 m–1 km' },
  { minKm: 1.0, maxKm: 1.5, fee: 30, label: 'Above 1–1.5 km' },
  { minKm: 1.5, maxKm: 2.0, fee: 40, label: 'Above 1.5–2 km' },
  { minKm: 2.0, maxKm: 2.5, fee: 50, label: 'Above 2–2.5 km' },
  { minKm: 2.5, maxKm: 3.0, fee: 60, label: 'Above 2.5–3 km' },
];

/**
 * Calculates delivery fee based on distance:
 * deliveryCharge = Math.ceil(distanceInKm * 2) * 10
 * Maximum delivery range: 3 km
 */
export const calculateDeliveryCharge = (distanceInKm) => {
  if (typeof distanceInKm !== 'number' || isNaN(distanceInKm) || distanceInKm <= 0) {
    return {
      allowed: true,
      charge: 10,
      distanceKm: 0.5,
      tier: '0–500 m',
    };
  }

  // Round distance to 2 decimal places to avoid floating point precision artifacts (e.g. 0.50000000001)
  const normalizedDistance = Math.round(distanceInKm * 100) / 100;

  if (normalizedDistance > MAX_DELIVERY_DISTANCE_KM) {
    return {
      allowed: false,
      charge: 0,
      distanceKm: normalizedDistance,
      tier: 'Above 3 km (Out of Range)',
      message: `Delivery address is ${normalizedDistance.toFixed(1)} km away. Sri Devi Hotel delivers up to a maximum distance of 3 km. Please choose Counter Pickup or enter an address within 3 km.`,
    };
  }

  const charge = Math.ceil(normalizedDistance * 2) * 10;

  let tier = '0–500 m';
  if (normalizedDistance <= 0.5) tier = '0–500 m';
  else if (normalizedDistance <= 1.0) tier = 'Above 500 m–1 km';
  else if (normalizedDistance <= 1.5) tier = 'Above 1–1.5 km';
  else if (normalizedDistance <= 2.0) tier = 'Above 1.5–2 km';
  else if (normalizedDistance <= 2.5) tier = 'Above 2–2.5 km';
  else tier = 'Above 2.5–3 km';

  return {
    allowed: true,
    charge,
    distanceKm: normalizedDistance,
    tier,
  };
};

/**
 * Calculates standard Great-circle Haversine distance in kilometers between two GPS coordinates.
 */
export const calculateHaversineDistanceKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth radius in kilometers
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
};

/**
 * Known localities in Tiptur relative to Sri Devi Hotel (Aralikatte)
 */
const TIPTUR_KNOWN_LOCALITIES = [
  { keywords: ['aralikatte', 'police station', 'temple', 'venkatramana', 'bazaar', 'gandhi circle'], distanceKm: 0.3 },
  { keywords: ['bus stand', 'ksrtc', 'railway station', 'station road', 'chamundeshwari', 'b.h. road', 'bh road'], distanceKm: 0.8 },
  { keywords: ['kr extension', 'kr extn', 'halepalya', 'market road', 'post office', 'taluk office'], distanceKm: 1.3 },
  { keywords: ['kalpataru', 'kit', 'vidyanagar', 'shanthi nagar', 'teachers colony', 'college road'], distanceKm: 1.8 },
  { keywords: ['maranagere', 'bypass', 'industrial area', 'apmc', 'hosur'], distanceKm: 2.3 },
  { keywords: ['biligere', 'mattighatta', 'outer ring road', 'checkpost'], distanceKm: 2.8 },
];

/**
 * Attempts to automatically estimate distance from an address text
 * Supports explicit notations (e.g. "1.5 km", "500m") or local landmarks.
 */
export const estimateDistanceForAddress = (addressText) => {
  if (!addressText || typeof addressText !== 'string') return null;
  const lower = addressText.toLowerCase();

  // Check explicit notation like "1.5 km", "2km", "800m", "500 m"
  const kmMatch = lower.match(/([0-9]+(?:\.[0-9]+)?)\s*km/);
  if (kmMatch) {
    const val = parseFloat(kmMatch[1]);
    if (!isNaN(val) && val >= 0.1 && val <= 10) return val;
  }
  const mMatch = lower.match(/([0-9]{3,4})\s*m(?:eters?)?/);
  if (mMatch) {
    const val = parseFloat(mMatch[1]) / 1000;
    if (!isNaN(val) && val >= 0.1 && val <= 10) return val;
  }

  // Check known Tiptur localities
  for (const loc of TIPTUR_KNOWN_LOCALITIES) {
    if (loc.keywords.some((kw) => lower.includes(kw))) {
      return loc.distanceKm;
    }
  }

  return null;
};
