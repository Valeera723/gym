import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useEffect } from 'react';
import { MapPin } from 'lucide-react';

// Fix for default marker icon in Leaflet + React
// Using CDN URLs to avoid module resolution issues in some environments
const markerIcon2x = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png';
const markerIcon = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png';
const markerShadow = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png';

// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

export interface Location {
  id: string;
  name: string;
  lat: number;
  lng: number;
  description?: string;
  url?: string;
}

interface MapProps {
  locations: Location[];
  center: [number, number];
  zoom: number;
  onCenterChange: (center: [number, number], zoom: number) => void;
}

function ChangeView({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

export default function Map({ locations, center, zoom, onCenterChange }: MapProps) {
  return (
    <div className="w-full h-full relative overflow-hidden rounded-2xl border border-white/5 shadow-2xl">
      <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
        <button 
          onClick={() => {
            if (navigator.geolocation) {
              navigator.geolocation.getCurrentPosition((pos) => {
                onCenterChange([pos.coords.latitude, pos.coords.longitude], 15);
              });
            }
          }}
          className="w-10 h-10 rounded-full bg-surface-container-high border border-white/10 flex items-center justify-center text-primary-container hover:bg-surface-container-highest transition-all shadow-xl"
          title="Locate Me"
        >
          <MapPin className="w-5 h-5" />
        </button>
      </div>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ChangeView center={center} zoom={zoom} />
        {locations.map((loc) => (
          <Marker key={loc.id} position={[loc.lat, loc.lng]}>
            <Popup>
              <div className="p-2 text-surface">
                <h3 className="font-bold text-lg">{loc.name}</h3>
                {loc.description && <p className="text-sm mt-1">{loc.description}</p>}
                {loc.url && (
                  <a
                    href={loc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-container bg-surface px-2 py-1 rounded mt-2 inline-block text-xs font-bold"
                  >
                    View on Maps
                  </a>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      
      {/* Overlay for "Pulse" feel */}
      <div className="absolute inset-0 pointer-events-none border-[20px] border-surface/20 rounded-2xl"></div>
    </div>
  );
}
