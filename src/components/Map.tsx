import { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Button } from '@/components/ui/button';
import { PlusIcon, MapPinIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useOfflineMaps } from '@/hooks/useOfflineMaps';

// Fix for default markers in Leaflet with Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export interface Pin {
  id: string;
  lat: number;
  lng: number;
  title: string;
  note: string;
  photo?: string;
  timestamp: number;
  createdAt: Date;
  tags: string[];
}

interface MapProps {
  pins: Pin[];
  onAddPin: (pin: Omit<Pin, 'id'>) => void;
  onPinClick: (pin: Pin) => void;
  className?: string;
}

const Map = ({ pins, onAddPin, onPinClick, className }: MapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  const [isAddingPin, setIsAddingPin] = useState(false);
  const { getOfflineTile } = useOfflineMaps();

  const customIcon = L.divIcon({
    html: `<div class="bg-accent text-accent-foreground rounded-full w-6 h-6 flex items-center justify-center shadow-elevated border-2 border-background">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
      </svg>
    </div>`,
    className: 'custom-pin-marker',
    iconSize: [24, 24],
    iconAnchor: [12, 24],
  });

  const initializeMap = useCallback(() => {
    if (!mapContainer.current) return;

    map.current = L.map(mapContainer.current, {
      zoomControl: false,
    }).setView([40.7128, -74.0060], 13); // Default to NYC

    // Custom tile layer that checks for offline tiles first
    const offlineTileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    });

    // Override the tile loading to check offline storage first
    const originalGetTileUrl = offlineTileLayer.getTileUrl;
    offlineTileLayer.getTileUrl = function(coords: L.Coords) {
      const offlineTile = getOfflineTile(coords.z, coords.x, coords.y);
      if (offlineTile) {
        return offlineTile;
      }
      return originalGetTileUrl.call(this, coords);
    };

    offlineTileLayer.addTo(map.current);

    // Add custom zoom control in bottom right
    L.control.zoom({ position: 'bottomright' }).addTo(map.current);

    // Handle map clicks for adding pins
    map.current.on('click', (e) => {
      if (isAddingPin) {
        const newPin: Omit<Pin, 'id'> = {
          lat: e.latlng.lat,
          lng: e.latlng.lng,
          title: `Pin ${pins.length + 1}`,
          note: '',
          timestamp: Date.now(),
          createdAt: new Date(),
          tags: [],
        };
        onAddPin(newPin);
        setIsAddingPin(false);
      }
    });

    return map.current;
  }, [onAddPin, isAddingPin, pins.length]);

  // Initialize map
  useEffect(() => {
    if (!map.current) {
      initializeMap();
    }
    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, [initializeMap]);

  // Update markers when pins change
  useEffect(() => {
    if (!map.current) return;

    // Clear existing markers
    Object.values(markersRef.current).forEach(marker => {
      map.current?.removeLayer(marker);
    });
    markersRef.current = {};

    // Add new markers
    pins.forEach(pin => {
      const marker = L.marker([pin.lat, pin.lng], { icon: customIcon })
        .addTo(map.current!)
        .on('click', () => onPinClick(pin));
      
      markersRef.current[pin.id] = marker;
    });
  }, [pins, onPinClick]);

  return (
    <div className={cn("relative w-full h-full rounded-lg overflow-hidden", className)}>
      <div ref={mapContainer} className="w-full h-full" />
      
      {/* Floating action button */}
      <div className="absolute bottom-4 right-4 z-[1000]">
        <Button
          variant="floating"
          size="icon"
          onClick={() => setIsAddingPin(!isAddingPin)}
          className={cn(
            "w-14 h-14",
            isAddingPin && "bg-primary text-primary-foreground"
          )}
        >
          <PlusIcon className="w-6 h-6" />
        </Button>
      </div>

      {/* Adding pin mode indicator */}
      {isAddingPin && (
        <div className="absolute top-4 left-4 right-4 z-[1000]">
          <div className="bg-accent text-accent-foreground px-4 py-2 rounded-lg shadow-elevated flex items-center gap-2">
            <MapPinIcon className="w-4 h-4" />
            <span className="text-sm font-medium">Tap the map to add a pin</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsAddingPin(false)}
              className="ml-auto"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Map attribution overlay */}
      <div className="absolute bottom-4 left-4 z-[1000]">
        <div className="bg-card/90 text-card-foreground px-2 py-1 rounded text-xs backdrop-blur-sm">
          © OpenStreetMap
        </div>
      </div>
    </div>
  );
};

export default Map;
