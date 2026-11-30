import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { MapPin, Navigation } from 'lucide-react';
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

    // Check if map already initialized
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

      // Free standard OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);

      // Custom pulsing civic Pin icon
      const customIcon = L.divIcon({
        className: 'custom-civic-pin',
        html: `
          <div style="position: relative; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;">
            <div style="position: absolute; width: 36px; height: 36px; background: rgba(249, 115, 22, 0.4); border-radius: 50%; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
            <div style="width: 28px; height: 28px; background: #f97316; border: 3px solid #ffffff; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.5);">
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
      // Update existing instance
      mapInstanceRef.current.setView([location.latitude, location.longitude], 16);
      if (markerRef.current) {
        markerRef.current.setLatLng([location.latitude, location.longitude]);
      }
    }

    return () => {
      // Map instance will be garbage collected or handled
    };
  }, [location.latitude, location.longitude, interactive, onLocationChange]);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-civic-border/80 shadow-inner group">
      <div ref={mapContainerRef} className={`w-full ${heightClass} z-0`} />
      
      {/* Location Badge overlay */}
      <div className="absolute top-2.5 left-2.5 right-2.5 z-10 pointer-events-none">
        <div className="bg-civic-dark/85 backdrop-blur-md border border-slate-700/80 px-2.5 py-1.5 rounded-xl flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-1.5 truncate">
            <Navigation className="w-3.5 h-3.5 text-brand-400 shrink-0 fill-brand-400/20" />
            <span className="text-[11px] font-semibold text-slate-200 truncate">
              {location.neighborhood}
            </span>
          </div>
          <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded border border-slate-700 font-mono shrink-0">
            {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
          </span>
        </div>
      </div>

      {interactive && (
        <div className="absolute bottom-2 right-2 z-10 pointer-events-none">
          <span className="text-[9px] bg-slate-900/90 text-slate-400 px-2 py-0.5 rounded-full border border-slate-800">
            Tap map to adjust pin
          </span>
        </div>
      )}
    </div>
  );
};
