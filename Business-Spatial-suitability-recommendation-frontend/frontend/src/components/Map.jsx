import { useEffect, useMemo } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents, Circle, LayerGroup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './Map.css'

const KIGALI_CENTER = [-1.9441, 30.0619]
const KIGALI_ZOOM   = 13

/* Custom pin icon — matches the brand mark used in the navbar */
const pinIcon = L.divIcon({
  className: 'pin-marker',
  html: `
    <svg width="36" height="44" viewBox="0 0 36 44" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 0C8.059 0 0 8.059 0 18C0 31.5 18 44 18 44C18 44 36 31.5 36 18C36 8.059 27.941 0 18 0Z" fill="url(#pinGrad)"/>
      <circle cx="18" cy="18" r="7" fill="white"/>
      <defs>
        <linearGradient id="pinGrad" x1="0" y1="0" x2="36" y2="44" gradientUnits="userSpaceOnUse">
          <stop stop-color="#0C3B5E"/>
          <stop offset="1" stop-color="#0D9488"/>
        </linearGradient>
      </defs>
    </svg>`,
  iconSize: [36, 44],
  iconAnchor: [18, 44],
})

/* Small dot icon for competitor markers */
const competitorIcon = (isPositive) => L.divIcon({
  className: 'competitor-marker-wrap',
  html: `<div class="competitor-marker" style="background:${isPositive ? 'var(--green)' : 'var(--red)'}"></div>`,
  iconSize: [10, 10],
  iconAnchor: [5, 5],
})

function PinDropHandler({ onPinDrop }) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng
      onPinDrop({ lat, lng })
    },
  })
  return null
}

function MapRecenter({ center }) {
  const map = useMap()
  useEffect(() => {
    if (center && map) map.flyTo([center[0], center[1]], Math.max(map.getZoom(), 15))
  }, [center, map])
  return null
}

/**
 * Map component.
 *
 * Props:
 *   pinPosition     — { lat, lng } of the dropped pin, or null
 *   onPinPlaced     — called with { lat, lng } when user clicks the map
 *   radiusMeters    — analysis radius for the buffer circle
 *   layers          — { showBuffer, showCompetitors }
 *   center          — [lat, lng] to fly to (from search)
 *   nearbyMarkers   — array of { id, latitude, longitude, reference_label }
 *                     from /api/v1/nearby/competitors — real backend data.
 *                     App.jsx fetches these and passes them down.
 */
export default function Map({ pinPosition, onPinPlaced, radiusMeters = 500, layers = {}, center, nearbyMarkers = [] }) {
  return (
    <MapContainer
      className="map-leaflet-container"
      center={KIGALI_CENTER}
      zoom={KIGALI_ZOOM}
      zoomControl={true}
    >
      {center && <MapRecenter center={center} />}

      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />

      {pinPosition && (
        <>
          <Marker position={[pinPosition.lat, pinPosition.lng]} icon={pinIcon} />

          {layers.showBuffer && (
            <Circle
              center={[pinPosition.lat, pinPosition.lng]}
              radius={Number(radiusMeters)}
              pathOptions={{ color: '#0C3B5E', weight: 2, fillOpacity: 0.08, fillColor: '#0D9488', dashArray: '6 8' }}
            />
          )}

          {layers.showCompetitors && nearbyMarkers.length > 0 && (
            <LayerGroup>
              {nearbyMarkers.map((m) => (
                <Marker
                  key={`nearby-${m.id}`}
                  position={[m.latitude, m.longitude]}
                  icon={competitorIcon(m.reference_label)}
                />
              ))}
            </LayerGroup>
          )}
        </>
      )}

      <PinDropHandler onPinDrop={onPinPlaced} />
    </MapContainer>
  )
}
