const GOOGLE_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
const WEATHER_API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;

const CORS_PROXY = 'https://api.allorigins.win/raw?url=';

/**
 * Reverse-geocode coordinates using Google Geocoding API (formatted address for responders).
 * @param {number} lat
 * @param {number} lng
 * @returns {Promise<{ formattedAddress: string } | null>}
 */
export async function reverseGeocode(lat, lng) {
  if (!GOOGLE_API_KEY || !lat || !lng) return null;

  try {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_API_KEY}`;
    const response = await fetch(CORS_PROXY + encodeURIComponent(url));
    const data = await response.json();

    if (data.results && data.results.length > 0 && data.results[0].formatted_address) {
      return { formattedAddress: data.results[0].formatted_address };
    }
  } catch (error) {
    console.error('Geocoding failed:', error);
  }
  return null;
}

/**
 * Fetch nearby hospitals using Google Places API
 * @param {number} lat
 * @param {number} lng
 * @returns {Promise<{name: string, address: string, distance: string, lat: number, lng: number} | null>}
 */
export async function getNearbyHospitals(lat, lng) {
  if (!GOOGLE_API_KEY || !lat || !lng) return null;

  try {
    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=5000&type=hospital&key=${GOOGLE_API_KEY}`;
    const response = await fetch(CORS_PROXY + encodeURIComponent(url));
    const data = await response.json();

    if (data.results && data.results.length > 0) {
      const nearest = data.results[0];
      const hospitalLat = nearest.geometry.location.lat;
      const hospitalLng = nearest.geometry.location.lng;
      return {
        name: nearest.name,
        address: nearest.vicinity,
        distance: calculateDistance(lat, lng, hospitalLat, hospitalLng),
        lat: hospitalLat,
        lng: hospitalLng,
      };
    }
  } catch (error) {
    console.error('Hospital lookup failed:', error);
  }
  return null;
}

/**
 * Fetch current weather using OpenWeather API
 * @param {number} lat
 * @param {number} lng
 * @returns {Promise<{condition: string, description: string, temp: number, alert: string | null} | null>}
 */
export async function getCurrentWeather(lat, lng) {
  if (!WEATHER_API_KEY || !lat || !lng) return null;

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${WEATHER_API_KEY}&units=imperial`
    );
    const data = await response.json();

    return {
      condition: data.weather[0].main,
      description: data.weather[0].description,
      temp: Math.round(data.main.temp),
      alert: getWeatherAlert(data.weather[0].main),
    };
  } catch (error) {
    console.error('Weather fetch failed:', error);
  }
  return null;
}

/**
 * Get traffic-aware ETA using Google Directions API
 * @param {number} fromLat
 * @param {number} fromLng
 * @param {number} toLat
 * @param {number} toLng
 * @returns {Promise<{duration: string, durationValue: number, distance: string, trafficDelay: number} | null>}
 */
export async function getAmbulanceETA(fromLat, fromLng, toLat, toLng) {
  if (!GOOGLE_API_KEY || !fromLat || !fromLng || !toLat || !toLng) return null;

  try {
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${fromLat},${fromLng}&destination=${toLat},${toLng}&departure_time=now&traffic_model=best_guess&key=${GOOGLE_API_KEY}`;
    const response = await fetch(CORS_PROXY + encodeURIComponent(url));
    const data = await response.json();

    if (data.routes && data.routes.length > 0) {
      const leg = data.routes[0].legs[0];
      return {
        duration: leg.duration.text,
        durationValue: leg.duration.value,
        distance: leg.distance.text,
        trafficDelay: leg.duration_in_traffic
          ? leg.duration_in_traffic.value - leg.duration.value
          : 0,
      };
    }
  } catch (error) {
    console.error('ETA calculation failed:', error);
  }
  return null;
}

/**
 * Runs Places, weather, Geocoding, and Directions (ETA) in parallel for a GPS fix.
 * Used by the client after Cloud Function inference and for direct Gemini mode.
 * @param {number} lat
 * @param {number} lng
 */
export async function fetchLocationContextData(lat, lng) {
  const [hospital, weather, geocoded] = await Promise.all([
    getNearbyHospitals(lat, lng),
    getCurrentWeather(lat, lng),
    reverseGeocode(lat, lng),
  ]);
  const contextData = { hospital, weather, geocoded };
  if (hospital?.lat != null && hospital?.lng != null) {
    const eta = await getAmbulanceETA(lat, lng, hospital.lat, hospital.lng);
    contextData.eta = eta;
  }
  return contextData;
}

/**
 * Calculate distance between two coordinates (Haversine formula)
 * @param {number} lat1
 * @param {number} lng1
 * @param {number} lat2
 * @param {number} lng2
 * @returns {string}
 */
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 3959;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(1);
}

/**
 * Get weather alert message based on condition
 * @param {string} condition
 * @returns {string | null}
 */
function getWeatherAlert(condition) {
  const alerts = {
    Rain: 'Wet roads - increased response time',
    Thunderstorm: 'Severe weather - roads may be hazardous',
    Snow: 'Snow conditions - delayed response expected',
    Fog: 'Low visibility - slower emergency response',
    Tornado: 'EXTREME DANGER - Seek shelter immediately',
    Hurricane: 'EXTREME DANGER - Emergency services limited',
  };
  return alerts[condition] || null;
}
