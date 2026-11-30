import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  MapPin,
  Layers,
  Navigation2,
  Share2,
  X,
  Flame
} from 'lucide-react';
import { Ticket, LocationData } from '../types';
import { TicketStore } from '../services/ticketStore';

interface FullscreenMapScreenProps {
  tickets: Ticket[];
  userLocation: LocationData | null;
  onOpenReport?: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  'Roads & Infrastructure': '#D97706',
  'Water Supply': '#4F46E5',
  'Sewage & Open Drains': '#7C3AED',
  'Garbage & Sanitation': '#0D9488',
  'Electricity & Streetlights': '#CA8A04',
  'Stray Animals & Cattle': '#E11D48',
  'Parks, Trees & Horticulture': '#059669',
  'Public Health & Mosquito Fogging': '#4338CA',
  'Encroachment & Footpath Obstruction': '#EA580C',
};

export const FullscreenMapScreen: React.FC<FullscreenMapScreenProps> = ({
  tickets,
  userLocation,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [onlyUrgent, setOnlyUrgent] = useState<boolean>(false);

  const availableCategories = ['All', ...Array.from(new Set(tickets.map(t => t.category)))];

  const filteredTickets = tickets.filter(ticket => {
    const matchesCat = selectedCategory === 'All' || ticket.category === selectedCategory;
    const matchesUrgent = !onlyUrgent || ticket.urgency === 'High';
    return matchesCat && matchesUrgent;
  });

  const centerLat = userLocation?.latitude || 12.3654;
  const centerLng = userLocation?.longitude || 76.6192;

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [centerLat, centerLng],
        zoom: 14,
        zoomControl: false,
        attributionControl: false
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap'
      }).addTo(map);

      const markerGroup = L.layerGroup().addTo(map);
      markersLayerRef.current = markerGroup;

      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const markerGroup = markersLayerRef.current;
    if (!map || !markerGroup) return;

    markerGroup.clearLayers();

    if (userLocation) {
      const userIcon = L.divIcon({
        className: 'user-loc-pin',
        html: `
          <div style="position: relative; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
            <div style="position: absolute; width: 32px; height: 32px; background: rgba(79, 70, 229, 0.35); border-radius: 50%; animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
            <div style="width: 18px; height: 18px; background: #4F46E5; border: 3px solid #ffffff; border-radius: 50%; box-shadow: 0 4px 10px rgba(0,0,0,0.25);"></div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      L.marker([userLocation.latitude, userLocation.longitude], { icon: userIcon, zIndexOffset: 1000 })
        .bindTooltip("Your Location", { direction: 'top', offset: [0, -10] })
        .addTo(markerGroup);
    }

    filteredTickets.forEach((ticket) => {
      const pinColor = CATEGORY_COLORS[ticket.category] || '#4F46E5';
      const isHigh = ticket.urgency === 'High';
      const isResolved = ticket.status === 'Resolved';

      const pinIcon = L.divIcon({
        className: 'custom-civic-pin',
        html: `
          <div style="position: relative; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; cursor: pointer;">
            ${isHigh && !isResolved ? `<div style="position: absolute; width: 34px; height: 34px; background: ${pinColor}; opacity: 0.35; border-radius: 50%; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>` : ''}
            <div style="
              width: ${isHigh ? '28px' : '24px'}; 
              height: ${isHigh ? '28px' : '24px'}; 
              background: ${isResolved ? '#0D9488' : pinColor}; 
              border: 2.5px solid #ffffff; 
              border-radius: 50%; 
              display: flex; 
              align-items: center; 
              justify-content: center; 
              box-shadow: 0 4px 12px rgba(0,0,0,0.25);
            ">
              <div style="width: 6px; height: 6px; background: #ffffff; border-radius: 50%;"></div>
            </div>
          </div>
        `,
        iconSize: [34, 34],
        iconAnchor: [17, 17]
      });

      const marker = L.marker([ticket.location.latitude, ticket.location.longitude], { icon: pinIcon });
      marker.on('click', () => {
        setSelectedTicket(ticket);
        map.flyTo([ticket.location.latitude, ticket.location.longitude], 16, { duration: 0.6 });
      });
      marker.addTo(markerGroup);
    });
  }, [filteredTickets, userLocation]);

  const recenter = () => {
    if (!mapInstanceRef.current || !userLocation) return;
    mapInstanceRef.current.flyTo([userLocation.latitude, userLocation.longitude], 16, { duration: 0.6 });
  };

  return (
    <div className="relative w-full h-[calc(100vh-7.5rem)] flex flex-col overflow-hidden">
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-col gap-2 pointer-events-auto">
        <div className="flex items-center justify-between bg-surface px-4 py-2.5 rounded-2xl shadow-md border border-line">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-primary-50 text-primary-600 border border-primary-200 flex items-center justify-center">
              <Layers size={16} />
            </div>
            <div>
              <h2 className="text-[13px] font-bold text-ink leading-tight">Civic Incidents</h2>
              <p className="text-[11px] text-ink-muted leading-none mt-0.5">
                {filteredTickets.length} reports on map
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setOnlyUrgent(!onlyUrgent)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[12px] font-bold transition tap-press ${
                onlyUrgent
                  ? 'bg-rose-600 text-white shadow-md'
                  : 'bg-subtle text-ink-secondary hover:text-ink'
              }`}
            >
              <Flame size={13} />
              <span>Urgent</span>
            </button>

            <button
              onClick={recenter}
              className="p-2 rounded-full bg-primary-50 text-primary-600 hover:bg-primary-100 border border-primary-200 tap-press transition"
              title="Locate me"
            >
              <Navigation2 size={15} />
            </button>
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
          {availableCategories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold whitespace-nowrap transition tap-press shadow-sm ${
                  isSelected
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'bg-surface text-ink-secondary hover:text-ink border border-line'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {selectedTicket && (
        <div className="absolute bottom-3 left-3 right-3 z-30 pointer-events-auto animate-slide-up">
          <div className="bg-surface rounded-3xl p-4 shadow-xl border border-line space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-mono font-bold text-ink-muted">
                    {selectedTicket.trackingId}
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                    selectedTicket.urgency === 'High'
                      ? 'bg-rose-50 text-rose-600 border-rose-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>
                    {selectedTicket.urgency}
                  </span>
                  <span className="text-[10px] text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full font-bold border border-teal-200">
                    {selectedTicket.status}
                  </span>
                </div>
                <h3 className="text-[15px] font-bold text-ink truncate">
                  {selectedTicket.specificIssueTitle}
                </h3>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="w-7 h-7 rounded-full bg-subtle flex items-center justify-center text-ink-secondary hover:text-ink"
              >
                <X size={14} />
              </button>
            </div>

            <p className="text-[13px] text-ink-secondary bg-subtle border border-line p-3 rounded-2xl leading-relaxed line-clamp-2 italic">
              &ldquo;{selectedTicket.rawTranscript}&rdquo;
            </p>

            <div className="flex items-center justify-between text-[12px] text-ink-muted pt-1">
              <div className="flex items-center gap-1.5 truncate max-w-[190px]">
                <MapPin size={13} className="text-primary-600 shrink-0" />
                <span className="truncate font-medium">{selectedTicket.location.neighborhood}</span>
              </div>

              <button
                onClick={() => {
                  const url = TicketStore.getWhatsAppDispatchUrl(selectedTicket);
                  window.open(url, '_blank');
                }}
                className="flex items-center gap-1.5 text-teal-700 font-bold bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3.5 py-1.5 rounded-xl tap-press transition"
              >
                <Share2 size={12} />
                <span>WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {!selectedTicket && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <div className="frosted-bar px-4 py-2 rounded-full shadow-md flex items-center gap-2 border border-line">
            <span className="w-2 h-2 rounded-full bg-primary-600 animate-pulse"></span>
            <span className="text-[12px] font-semibold text-ink-secondary">
              Tap any pin for incident details
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
