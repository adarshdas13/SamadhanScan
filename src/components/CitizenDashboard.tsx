import React, { useState } from 'react';
import {
  ClipboardList,
  Search,
  MapPin,
  Share2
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
      <div className="grid grid-cols-3 gap-2.5">
        {[
          { label: 'Total Filed', value: tickets.length, color: 'text-primary-600', bg: 'bg-primary-50', border: 'border-primary-200' },
          { label: 'In Progress', value: inProgressCount, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
          { label: 'Resolved', value: resolvedCount, color: 'text-teal-600', bg: 'bg-teal-50', border: 'border-teal-200' },
        ].map(stat => (
          <div key={stat.label} className={`rounded-2xl p-3 text-center border shadow-sm ${stat.bg} ${stat.border}`}>
            <p className={`text-[22px] font-bold ${stat.color} tracking-tight leading-tight`}>{stat.value}</p>
            <p className="text-[11px] text-ink-secondary font-semibold mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search complaints by ID, ward, or keyword..."
          className="w-full bg-surface border border-line rounded-2xl pl-10 pr-4 py-3 text-[14px] text-ink placeholder-ink-muted focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-sm"
        />
        <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-3.5 pointer-events-none" />
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
        {DASHBOARD_CATEGORIES.map((cat) => {
          const isSelected = filterCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold whitespace-nowrap transition tap-press shadow-sm ${
                isSelected
                  ? 'bg-primary-600 text-white'
                  : 'bg-surface text-ink-secondary hover:text-ink border border-line'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {filteredTickets.length === 0 ? (
          <div className="bg-surface border border-line rounded-3xl p-8 text-center space-y-3 shadow-sm">
            <ClipboardList className="w-10 h-10 text-ink-muted mx-auto" />
            <p className="text-[15px] font-bold text-ink">No complaints found</p>
            <p className="text-[13px] text-ink-muted max-w-xs mx-auto">
              Tap below to file a new report in your locality.
            </p>
            <button
              onClick={onNewGrievance}
              className="mt-2 px-5 py-2.5 rounded-full bg-primary-600 text-white text-[13px] font-bold tap-press shadow-md shadow-primary-600/25"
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
                className="bg-surface border border-line rounded-2xl p-4 shadow-sm space-y-3 hover:border-primary-200 transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[11px] font-mono font-bold text-ink-muted">
                        {ticket.trackingId}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                        ticket.urgency === 'High'
                          ? 'bg-rose-50 text-rose-600 border-rose-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {ticket.urgency}
                      </span>
                    </div>
                    <h3 className="text-[15px] font-bold text-ink truncate">
                      {ticket.specificIssueTitle}
                    </h3>
                  </div>

                  <span className={`text-[11px] px-2.5 py-1 rounded-full font-bold shrink-0 border ${
                    isResolved
                      ? 'bg-teal-50 text-teal-700 border-teal-200'
                      : ticket.status === 'Dispatched'
                        ? 'bg-primary-50 text-primary-700 border-primary-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>
                    {ticket.status}
                  </span>
                </div>

                <p className="text-[13px] text-ink-secondary bg-subtle border border-line p-3 rounded-2xl leading-relaxed italic">
                  &ldquo;{ticket.rawTranscript}&rdquo;
                </p>

                <div className="flex items-center justify-between text-[12px] text-ink-muted">
                  <div className="flex items-center gap-1.5 truncate max-w-[200px]">
                    <MapPin size={13} className="text-primary-600 shrink-0" />
                    <span className="truncate font-medium">{ticket.location.neighborhood}</span>
                  </div>
                  <span className="text-[11px] font-medium">
                    {new Date(ticket.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-subtle gap-2">
                  <button
                    onClick={() => setSelectedTicketForSlip(ticket)}
                    className="text-[12px] font-semibold text-ink-secondary hover:text-ink px-3 py-1.5 rounded-xl bg-subtle hover:bg-line tap-press"
                  >
                    View Slip
                  </button>

                  <div className="flex items-center gap-2">
                    {!isResolved && (
                      <button
                        onClick={() => advanceTicketStatus(ticket.id, ticket.status)}
                        className="text-[12px] font-bold text-primary-700 bg-primary-50 hover:bg-primary-100 border border-primary-200 px-3 py-1.5 rounded-xl tap-press"
                      >
                        Advance Status ›
                      </button>
                    )}

                    <button
                      onClick={() => openWhatsApp(ticket)}
                      className="text-[12px] font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3 py-1.5 rounded-xl flex items-center gap-1 tap-press"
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
