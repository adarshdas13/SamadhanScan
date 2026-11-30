import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Navigation } from 'lucide-react';
import { LocationData } from '../types';

interface InteractiveMapProps {
  location: LocationData;
  onLocationChange?: (newLat: number, newLng: number) => void;
  interactive?: boolean;
  heightClass?: string;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  location,
  onLocationChange,
  interactive = true,
  heightClass = 'h-48'
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [location.latitude, location.longitude],
        zoom: 16,
        zoomControl: false,
        attributionControl: false,
        dragging: interactive,
        touchZoom: interactive,
        scrollWheelZoom: false
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);

      const customIcon = L.divIcon({
        className: 'custom-civic-pin',
        html: `
          <div style="position: relative; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;">
            <div style="position: absolute; width: 36px; height: 36px; background: rgba(79, 70, 229, 0.35); border-radius: 50%; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
            <div style="width: 26px; height: 26px; background: #4F46E5; border: 3px solid #ffffff; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.3);">
              <div style="width: 8px; height: 8px; background: #ffffff; border-radius: 50%;"></div>
            </div>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      });

      const marker = L.marker([location.latitude, location.longitude], {
        icon: customIcon,
        draggable: interactive
      }).addTo(map);

      if (interactive && onLocationChange) {
        marker.on('dragend', () => {
          const pos = marker.getLatLng();
          onLocationChange(pos.lat, pos.lng);
        });

        map.on('click', (e: L.LeafletMouseEvent) => {
          marker.setLatLng(e.latlng);
          onLocationChange(e.latlng.lat, e.latlng.lng);
        });
      }

      mapInstanceRef.current = map;
      markerRef.current = marker;
    } else {
      mapInstanceRef.current.setView([location.latitude, location.longitude], 16);
      if (markerRef.current) {
        markerRef.current.setLatLng([location.latitude, location.longitude]);
      }
    }
  }, [location.latitude, location.longitude, interactive, onLocationChange]);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-primary-200 shadow-sm group">
      <div ref={mapContainerRef} className={`w-full ${heightClass} z-0`} />

      <div className="absolute top-2.5 left-2.5 right-2.5 z-10 pointer-events-none">
        <div className="bg-surface/92 backdrop-blur-md border border-line px-2.5 py-1.5 rounded-xl flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-1.5 truncate">
            <Navigation className="w-3.5 h-3.5 text-primary-600 shrink-0 fill-primary-500/15" />
            <span className="text-[11px] font-bold text-ink truncate">
              {location.neighborhood}
            </span>
          </div>
          <span className="text-[10px] bg-primary-50 text-primary-700 px-1.5 py-0.5 rounded border border-primary-200 font-mono font-semibold shrink-0">
            {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
          </span>
        </div>
      </div>

      {interactive && (
        <div className="absolute bottom-2 right-2 z-10 pointer-events-none">
          <span className="text-[10px] font-semibold bg-surface/90 text-ink-secondary px-2.5 py-0.5 rounded-full border border-line shadow-sm">
            Tap map to adjust pin
          </span>
        </div>
      )}
    </div>
  );
};
