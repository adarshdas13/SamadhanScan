import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { 
  MapPin, 
  Layers, 
  Navigation2, 
  Share2, 
  X,
  Flame,
  CheckCircle2,
  Clock,
  Building2
} from 'lucide-react';
import { Ticket, LocationData } from '../types';
import { TicketStore } from '../services/ticketStore';

interface FullscreenMapScreenProps {
  tickets: Ticket[];
  userLocation: LocationData | null;
  onOpenReport?: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  'Roads & Infrastructure': '#FF9500',
  'Water Supply': '#007AFF',
  'Sewage & Open Drains': '#AF52DE',
  'Garbage & Sanitation': '#13C2C2',
  'Electricity & Streetlights': '#FAAD14',
  'Stray Animals & Cattle': '#FF3B30',
  'Parks, Trees & Horticulture': '#34C759',
  'Public Health & Mosquito Fogging': '#722ED1',
  'Encroachment & Footpath Obstruction': '#FA8C16',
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

  // Initialize Map with 100% Free OpenStreetMap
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

  // Update Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markerGroup = markersLayerRef.current;
    if (!map || !markerGroup) return;

    markerGroup.clearLayers();

    // User Location Blue Pin
    if (userLocation) {
      const userIcon = L.divIcon({
        className: 'user-loc-pin',
        html: `
          <div style="position: relative; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
            <div style="position: absolute; width: 32px; height: 32px; background: rgba(0, 122, 255, 0.35); border-radius: 50%; animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
            <div style="width: 18px; height: 18px; background: #007AFF; border: 3px solid #ffffff; border-radius: 50%; box-shadow: 0 4px 10px rgba(0,0,0,0.25);"></div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      L.marker([userLocation.latitude, userLocation.longitude], { icon: userIcon, zIndexOffset: 1000 })
        .bindTooltip("Your Location", { direction: 'top', offset: [0, -10] })
        .addTo(markerGroup);
    }

    // Tickets Markers
    filteredTickets.forEach((ticket) => {
      const pinColor = CATEGORY_COLORS[ticket.category] || '#007AFF';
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
              background: ${isResolved ? '#34C759' : pinColor}; 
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
      
      {/* ── Apple Light Floating Card ──────────────────────── */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-col gap-2 pointer-events-auto">
        <div className="flex items-center justify-between bg-[#FFFFFF] px-4 py-2.5 rounded-[20px] shadow-md border border-[#E1EFFF]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#F0F7FF] text-[#007AFF] border border-[#BAE0FF] flex items-center justify-center">
              <Layers size={16} />
            </div>
            <div>
              <h2 className="text-[13px] font-bold text-[#000000] leading-tight">Civic Incidents</h2>
              <p className="text-[11px] text-[#64748B] leading-none mt-0.5">
                {filteredTickets.length} reports on map
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setOnlyUrgent(!onlyUrgent)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[12px] font-bold transition ios-press ${
                onlyUrgent
                  ? 'bg-[#FF3B30] text-white shadow-md'
                  : 'bg-[#F1F5F9] text-[#64748B] hover:text-[#000000]'
              }`}
            >
              <Flame size={13} />
              <span>Urgent</span>
            </button>

            <button
              onClick={recenter}
              className="p-2 rounded-full bg-[#F0F7FF] text-[#007AFF] hover:bg-[#E1EFFF] border border-[#BAE0FF] ios-press transition"
              title="Locate me"
            >
              <Navigation2 size={15} />
            </button>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
          {availableCategories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold whitespace-nowrap transition ios-press shadow-sm ${
                  isSelected
                    ? 'bg-[#007AFF] text-white shadow-sm'
                    : 'bg-[#FFFFFF] text-[#475569] hover:text-[#000000] border border-[#E2E8F0]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Free OSM Map Element */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* ── Apple Ticket Detail Card Preview ─────────────────── */}
      {selectedTicket && (
        <div className="absolute bottom-3 left-3 right-3 z-30 pointer-events-auto animate-slide-up">
          <div className="bg-[#FFFFFF] rounded-[24px] p-4 shadow-xl border border-[#E1EFFF] space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-mono font-bold text-[#64748B]">
                    {selectedTicket.trackingId}
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                    selectedTicket.urgency === 'High' 
                      ? 'bg-[#FFF1F0] text-[#FF3B30] border-[#FFCCC7]' 
                      : 'bg-[#FFF7E6] text-[#FA8C16] border-[#FFD591]'
                  }`}>
                    {selectedTicket.urgency}
                  </span>
                  <span className="text-[10px] text-[#34C759] bg-[#F6FFED] px-2 py-0.5 rounded-full font-bold border border-[#D9F7BE]">
                    {selectedTicket.status}
                  </span>
                </div>
                <h3 className="text-[15px] font-bold text-[#000000] truncate">
                  {selectedTicket.specificIssueTitle}
                </h3>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="w-7 h-7 rounded-full bg-[#F1F5F9] flex items-center justify-center text-[#64748B] hover:text-[#000000]"
              >
                <X size={14} />
              </button>
            </div>

            <p className="text-[13px] text-[#1E293B] bg-[#F8FAFC] border border-[#E2E8F0] p-3 rounded-[14px] leading-relaxed line-clamp-2 italic">
              &ldquo;{selectedTicket.rawTranscript}&rdquo;
            </p>

            <div className="flex items-center justify-between text-[12px] text-[#64748B] pt-1">
              <div className="flex items-center gap-1.5 truncate max-w-[190px]">
                <MapPin size={13} className="text-[#007AFF] shrink-0" />
                <span className="truncate font-medium">{selectedTicket.location.neighborhood}</span>
              </div>
              
              <button
                onClick={() => {
                  const url = TicketStore.getWhatsAppDispatchUrl(selectedTicket);
                  window.open(url, '_blank');
                }}
                className="flex items-center gap-1.5 text-[#34C759] font-bold bg-[#F6FFED] hover:bg-[#D9F7BE] border border-[#B7EB8F] px-3.5 py-1.5 rounded-[12px] ios-press transition"
              >
                <Share2 size={12} />
                <span>WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tap hint */}
      {!selectedTicket && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <div className="bg-[#FFFFFF]/95 backdrop-blur-md px-4 py-2 rounded-full shadow-md flex items-center gap-2 border border-[#E1EFFF]">
            <span className="w-2 h-2 rounded-full bg-[#007AFF] animate-pulse"></span>
            <span className="text-[12px] font-semibold text-[#334155]">
              Tap any pin for incident details
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
