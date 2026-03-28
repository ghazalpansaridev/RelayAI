'use strict';

/**
 * Server-side Google Maps Platform calls (no browser CORS). Mirrors client contextEnrichment logic.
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

async function reverseGeocode(lat, lng, key) {
  const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${encodeURIComponent(key)}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.status && data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    console.warn('[mapsEnrichment] Geocoding', data.status, data.error_message || '');
  }
  if (data.results?.[0]?.formatted_address) {
    return { formattedAddress: data.results[0].formatted_address };
  }
  return null;
}

async function getNearbyHospitals(lat, lng, key) {
  const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=5000&type=hospital&key=${encodeURIComponent(key)}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.status && data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    console.warn('[mapsEnrichment] Places', data.status, data.error_message || '');
  }
  if (data.results?.length) {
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
  return null;
}

async function getAmbulanceETA(fromLat, fromLng, toLat, toLng, key) {
  const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${fromLat},${fromLng}&destination=${toLat},${toLng}&departure_time=now&traffic_model=best_guess&key=${encodeURIComponent(key)}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.status && data.status !== 'OK') {
    console.warn('[mapsEnrichment] Directions', data.status, data.error_message || '');
  }
  if (data.routes?.[0]?.legs?.[0]) {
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
  return null;
}

/**
 * @param {number} lat
 * @param {number} lng
 * @param {string} mapsApiKey
 * @returns {Promise<{ hospital: object | null, weather: null, geocoded: object | null, eta?: object | null }>}
 */
async function fetchMapsContext(lat, lng, mapsApiKey) {
  const [hospital, geocoded] = await Promise.all([
    getNearbyHospitals(lat, lng, mapsApiKey),
    reverseGeocode(lat, lng, mapsApiKey),
  ]);
  const contextData = { hospital, weather: null, geocoded };
  if (hospital?.lat != null && hospital?.lng != null) {
    contextData.eta = await getAmbulanceETA(lat, lng, hospital.lat, hospital.lng, mapsApiKey);
  }
  return contextData;
}

module.exports = { fetchMapsContext };
