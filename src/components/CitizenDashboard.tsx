import React, { useState } from 'react';
import { 
  ClipboardList, 
  Search, 
  MapPin, 
  Share2, 
  ChevronRight,
  Plus
} from 'lucide-react';
import { Ticket } from '../types/index.ts';
import { TicketStore } from '../services/ticketStore.ts';
import { SpeechService } from '../services/speechService';
import { GrievanceSlipModal } from './GrievanceSlipModal';

interface CitizenDashboardProps {
  tickets: Ticket[];
  onUpdateTickets: (updated: Ticket[]) => void;
  onNewGrievance: () => void;
}

const DASHBOARD_CATEGORIES = [
  'All',
  'Roads & Infrastructure',
  'Water Supply',
  'Stray Animals & Cattle',
  'Parks, Trees & Horticulture',
  'Sewage & Open Drains',
  'Garbage & Sanitation',
  'Electricity & Streetlights'
];

export const CitizenDashboard: React.FC<CitizenDashboardProps> = ({
  tickets,
  onUpdateTickets,
  onNewGrievance
}) => {
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTicketForSlip, setSelectedTicketForSlip] = useState<Ticket | null>(null);

  const filteredTickets = tickets.filter(t => {
    const matchesCat = filterCategory === 'All' || t.category === filterCategory;
    const matchesSearch = 
      t.trackingId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.location.neighborhood.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.rawTranscript.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.departmentAssigned && t.departmentAssigned.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const advanceTicketStatus = (id: string, currentStatus: Ticket['status']) => {
    let nextStatus: Ticket['status'] = 'Assigned';
    if (currentStatus === 'Registered') nextStatus = 'Assigned';
    else if (currentStatus === 'Assigned') nextStatus = 'Dispatched';
    else if (currentStatus === 'Dispatched') nextStatus = 'Resolved';
    else return;

    SpeechService.playChime('success');
    const updated = TicketStore.updateTicketStatus(id, nextStatus);
    onUpdateTickets(updated);
  };

  const openWhatsApp = (ticket: Ticket) => {
    const url = TicketStore.getWhatsAppDispatchUrl(ticket);
    window.open(url, '_blank');
  };

  const resolvedCount = tickets.filter(t => t.status === 'Resolved').length;
  const inProgressCount = tickets.filter(t => t.status !== 'Resolved').length;

  return (
    <div className="w-full max-w-md mx-auto px-4 pt-4 pb-24 space-y-4 animate-fade-in">

      {/* ── Apple Stats Inset Row ──────────────────────────── */}
      <div className="grid grid-cols-3 gap-2.5">
        {[
          { label: 'Total Filed', value: tickets.length, color: 'text-[#007AFF]', bg: 'bg-[#F0F7FF]', border: 'border-[#BAE0FF]' },
          { label: 'In Progress', value: inProgressCount, color: 'text-[#FA8C16]', bg: 'bg-[#FFF7E6]', border: 'border-[#FFD591]' },
          { label: 'Resolved', value: resolvedCount, color: 'text-[#34C759]', bg: 'bg-[#F6FFED]', border: 'border-[#D9F7BE]' },
        ].map(stat => (
          <div key={stat.label} className={`rounded-[18px] p-3 text-center border shadow-sm ${stat.bg} ${stat.border}`}>
            <p className={`text-[22px] font-bold ${stat.color} tracking-tight leading-tight`}>{stat.value}</p>
            <p className="text-[11px] text-[#475569] font-semibold mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* ── Apple iOS Clean Light Search Bar ───────────────── */}
      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search complaints by ID, ward, or keyword..."
          className="w-full bg-[#FFFFFF] border border-[#CBD5E1] rounded-[16px] pl-10 pr-4 py-3 text-[14px] text-[#000000] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#007AFF] shadow-sm"
        />
        <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5 pointer-events-none" />
      </div>

      {/* ── Category Filter Pills with Blue Highlights ─────── */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
        {DASHBOARD_CATEGORIES.map((cat) => {
          const isSelected = filterCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold whitespace-nowrap transition ios-press shadow-sm ${
                isSelected
                  ? 'bg-[#007AFF] text-white'
                  : 'bg-[#FFFFFF] text-[#475569] hover:text-[#000000] border border-[#E2E8F0]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* ── Tickets List ───────────────────────────────────── */}
      <div className="space-y-3">
        {filteredTickets.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[22px] p-8 text-center space-y-3 shadow-sm">
            <ClipboardList className="w-10 h-10 text-[#94A3B8] mx-auto" />
            <p className="text-[15px] font-bold text-[#000000]">No complaints found</p>
            <p className="text-[13px] text-[#64748B] max-w-xs mx-auto">
              Tap below to file a new report in your locality.
            </p>
            <button
              onClick={onNewGrievance}
              className="mt-2 px-5 py-2.5 rounded-full bg-[#007AFF] text-white text-[13px] font-bold ios-press shadow-md shadow-[#007AFF]/25"
            >
              Report New Issue
            </button>
          </div>
        ) : (
          filteredTickets.map(ticket => {
            const isResolved = ticket.status === 'Resolved';
            return (
              <div
                key={ticket.id}
                className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[20px] p-4 shadow-sm space-y-3 hover:border-[#BAE0FF] transition"
              >
                {/* Header row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[11px] font-mono font-bold text-[#64748B]">
                        {ticket.trackingId}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                        ticket.urgency === 'High'
                          ? 'bg-[#FFF1F0] text-[#FF3B30] border-[#FFCCC7]'
                          : 'bg-[#FFF7E6] text-[#FA8C16] border-[#FFD591]'
                      }`}>
                        {ticket.urgency}
                      </span>
                    </div>
                    <h3 className="text-[15px] font-bold text-[#000000] truncate">
                      {ticket.specificIssueTitle}
                    </h3>
                  </div>

                  <span className={`text-[11px] px-2.5 py-1 rounded-full font-bold shrink-0 border ${
                    isResolved
                      ? 'bg-[#F6FFED] text-[#34C759] border-[#D9F7BE]'
                      : ticket.status === 'Dispatched'
                        ? 'bg-[#F9F0FF] text-[#AF52DE] border-[#EFDBFF]'
                        : 'bg-[#FFF7E6] text-[#FA8C16] border-[#FFD591]'
                  }`}>
                    {ticket.status}
                  </span>
                </div>

                {/* Quoted Voice Transcript */}
                <p className="text-[13px] text-[#1E293B] bg-[#F8FAFC] border border-[#E2E8F0] p-3 rounded-[14px] leading-relaxed italic">
                  &ldquo;{ticket.rawTranscript}&rdquo;
                </p>

                {/* Location & Date */}
                <div className="flex items-center justify-between text-[12px] text-[#64748B]">
                  <div className="flex items-center gap-1.5 truncate max-w-[200px]">
                    <MapPin size={13} className="text-[#007AFF] shrink-0" />
                    <span className="truncate font-medium">{ticket.location.neighborhood}</span>
                  </div>
                  <span className="text-[11px] font-medium">
                    {new Date(ticket.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                  </span>
                </div>

                {/* Action Bar */}
                <div className="flex items-center justify-between pt-2 border-t border-[#F1F5F9] gap-2">
                  <button
                    onClick={() => setSelectedTicketForSlip(ticket)}
                    className="text-[12px] font-semibold text-[#475569] hover:text-[#000000] px-3 py-1.5 rounded-[12px] bg-[#F1F5F9] hover:bg-[#E2E8F0] ios-press"
                  >
                    View Slip
                  </button>

                  <div className="flex items-center gap-2">
                    {!isResolved && (
                      <button
                        onClick={() => advanceTicketStatus(ticket.id, ticket.status)}
                        className="text-[12px] font-bold text-[#007AFF] bg-[#F0F7FF] hover:bg-[#E1EFFF] border border-[#BAE0FF] px-3 py-1.5 rounded-[12px] ios-press"
                      >
                        Advance Status ›
                      </button>
                    )}

                    <button
                      onClick={() => openWhatsApp(ticket)}
                      className="text-[12px] font-bold text-[#34C759] bg-[#F6FFED] hover:bg-[#D9F7BE] border border-[#B7EB8F] px-3 py-1.5 rounded-[12px] flex items-center gap-1 ios-press"
                    >
                      <Share2 size={12} />
                      <span>WhatsApp</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Slip Modal */}
      {selectedTicketForSlip && (
        <GrievanceSlipModal
          isOpen={!!selectedTicketForSlip}
          ticket={selectedTicketForSlip}
          onClose={() => setSelectedTicketForSlip(null)}
        />
      )}
    </div>
  );
};
