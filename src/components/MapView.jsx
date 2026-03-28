import PropTypes from 'prop-types';

/**
 * Google Maps Embed (requires VITE_GOOGLE_MAPS_API_KEY).
 */
export function MapView({ lat, lng, label }) {
  const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  if (lat == null || lng == null || !key) {
    return (
      <p className="text-gray-500 text-sm font-medium" role="status">
        Location map unavailable. Enable maps API key or grant location permission.
      </p>
    );
  }
  const src = `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(key)}&q=${lat},${lng}&zoom=15`;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="w-full h-40 rounded-xl overflow-hidden border border-gray-800 bg-gray-900">
        <iframe
          title={label || 'Incident location map'}
          className="w-full h-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          src={src}
          allowFullScreen
        />
      </div>
      <p className="text-sm text-gray-300 tracking-wide pl-1 font-medium">
        📍 {lat.toFixed(4)}°, {lng.toFixed(4)}°
      </p>
    </div>
  );
}

MapView.propTypes = {
  lat: PropTypes.number,
  lng: PropTypes.number,
  label: PropTypes.string,
};
