/**
 * Shared Delivery Distance and Pricing Logic for Supabase Edge Functions
 * Location: Sri Devi Hotel, Aralikatte, Near Police Station, Tiptur, Karnataka – 572201
 * Coordinates: 13.259388° N, 76.478369° E
 */

export const RESTAURANT_COORDINATES = {
  latitude: 13.259388,
  longitude: 76.478369,
};

export const MAX_DELIVERY_DISTANCE_KM = 3.0;

export const calculateHaversineDistanceKm = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // Earth radius in km
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
};

export const calculateDeliveryFee = (
  distanceKm: number
): { allowed: boolean; fee: number; message?: string } => {
  if (distanceKm <= 0) {
    return { allowed: true, fee: 10 };
  }
  const normalizedDistance = Math.round(distanceKm * 100) / 100;
  if (normalizedDistance > MAX_DELIVERY_DISTANCE_KM) {
    return {
      allowed: false,
      fee: 0,
      message: `Delivery distance (${normalizedDistance.toFixed(1)} km) exceeds the maximum limit of 3 km from Sri Devi Hotel.`,
    };
  }
  return {
    allowed: true,
    fee: Math.ceil(normalizedDistance * 2) * 10,
  };
};
