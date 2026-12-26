/** Curated world cities with IANA timezones for World Celebration. */
export type CelebrationCity = {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  zone: string;
  lat: number;
  lng: number;
};

export const CELEBRATION_CITIES: CelebrationCity[] = [
  { id: "auckland", name: "Auckland", country: "New Zealand", countryCode: "NZ", zone: "Pacific/Auckland", lat: -36.85, lng: 174.76 },
  { id: "sydney", name: "Sydney", country: "Australia", countryCode: "AU", zone: "Australia/Sydney", lat: -33.87, lng: 151.21 },
  { id: "tokyo", name: "Tokyo", country: "Japan", countryCode: "JP", zone: "Asia/Tokyo", lat: 35.68, lng: 139.69 },
  { id: "seoul", name: "Seoul", country: "South Korea", countryCode: "KR", zone: "Asia/Seoul", lat: 37.57, lng: 126.98 },
  { id: "shanghai", name: "Shanghai", country: "China", countryCode: "CN", zone: "Asia/Shanghai", lat: 31.23, lng: 121.47 },
  { id: "singapore", name: "Singapore", country: "Singapore", countryCode: "SG", zone: "Asia/Singapore", lat: 1.35, lng: 103.82 },
  { id: "bangkok", name: "Bangkok", country: "Thailand", countryCode: "TH", zone: "Asia/Bangkok", lat: 13.76, lng: 100.5 },
  { id: "kolkata", name: "Kolkata", country: "India", countryCode: "IN", zone: "Asia/Kolkata", lat: 22.57, lng: 88.36 },
  { id: "mumbai", name: "Mumbai", country: "India", countryCode: "IN", zone: "Asia/Kolkata", lat: 19.08, lng: 72.88 },
  { id: "delhi", name: "New Delhi", country: "India", countryCode: "IN", zone: "Asia/Kolkata", lat: 28.61, lng: 77.21 },
  { id: "dubai", name: "Dubai", country: "UAE", countryCode: "AE", zone: "Asia/Dubai", lat: 25.2, lng: 55.27 },
  { id: "moscow", name: "Moscow", country: "Russia", countryCode: "RU", zone: "Europe/Moscow", lat: 55.76, lng: 37.62 },
  { id: "cairo", name: "Cairo", country: "Egypt", countryCode: "EG", zone: "Africa/Cairo", lat: 30.04, lng: 31.24 },
  { id: "johannesburg", name: "Johannesburg", country: "South Africa", countryCode: "ZA", zone: "Africa/Johannesburg", lat: -26.2, lng: 28.05 },
  { id: "paris", name: "Paris", country: "France", countryCode: "FR", zone: "Europe/Paris", lat: 48.86, lng: 2.35 },
  { id: "london", name: "London", country: "United Kingdom", countryCode: "GB", zone: "Europe/London", lat: 51.51, lng: -0.13 },
  { id: "sao-paulo", name: "São Paulo", country: "Brazil", countryCode: "BR", zone: "America/Sao_Paulo", lat: -23.55, lng: -46.63 },
  { id: "new-york", name: "New York", country: "United States", countryCode: "US", zone: "America/New_York", lat: 40.71, lng: -74.01 },
  { id: "chicago", name: "Chicago", country: "United States", countryCode: "US", zone: "America/Chicago", lat: 41.88, lng: -87.63 },
  { id: "denver", name: "Denver", country: "United States", countryCode: "US", zone: "America/Denver", lat: 39.74, lng: -104.99 },
  { id: "los-angeles", name: "Los Angeles", country: "United States", countryCode: "US", zone: "America/Los_Angeles", lat: 34.05, lng: -118.24 },
  { id: "honolulu", name: "Honolulu", country: "United States", countryCode: "US", zone: "Pacific/Honolulu", lat: 21.31, lng: -157.86 },
];

export const INDIA_ZONE = "Asia/Kolkata";
