import React, { useState } from 'react';
import {
  CheckCircle2,
  Share2,
  Copy,
  Check,
  MapPin,
  Clock,
  UserCheck,
  Printer,
  WifiOff
} from 'lucide-react';
import { Ticket } from '../types/index.ts';
import { TicketStore } from '../services/ticketStore.ts';
import { SpeechService } from '../services/speechService';
import { GrievanceSlipModal } from './GrievanceSlipModal';

interface SuccessTicketModalProps {
  ticket: Ticket;
  onClose: () => void;
  onViewDashboard: () => void;
}

export const SuccessTicketModal: React.FC<SuccessTicketModalProps> = ({
  ticket,
  onClose,
  onViewDashboard
}) => {
  const [copied, setCopied] = useState(false);
  const [isSlipOpen, setIsSlipOpen] = useState(false);
  const waUrl = TicketStore.getWhatsAppDispatchUrl(ticket);

  const copyTrackingId = () => {
    navigator.clipboard.writeText(ticket.trackingId);
    setCopied(true);
    SpeechService.playChime('beep');
    setTimeout(() => setCopied(false), 2000);
  };

  const openWhatsApp = () => {
    window.open(waUrl, '_blank');
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm overflow-y-auto animate-fade-in">
        <div className="bg-surface border border-teal-200 rounded-3xl p-5 max-w-sm w-full shadow-2xl relative overflow-hidden my-auto">
          <div className="text-center relative">
            <div className="w-14 h-14 mx-auto mb-2.5 rounded-full bg-teal-50 border-2 border-teal-600 flex items-center justify-center text-teal-600 shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-3 py-0.5 rounded-full border border-teal-200 mb-1.5 inline-block">
              {ticket.isOfflinePending ? 'Saved Locally (Offline Queue)' : 'Grievance Dispatched & Saved'}
            </span>

            <h2 className="text-xl font-bold text-ink mb-0.5">
              शिकायत दर्ज हो गई!
            </h2>
            <p className="text-xs text-ink-secondary font-medium mb-3">
              Complaint registered with Municipal Authority
            </p>

            <div className="bg-primary-50 border border-primary-200 rounded-2xl p-3 mb-3">
              <div className="text-[10px] uppercase font-bold text-primary-700 tracking-wider mb-0.5">
                Unique Citizen Tracking ID
              </div>
              <div className="flex items-center justify-center gap-2">
                <span className="text-base font-black text-primary-600 tracking-wide font-mono">
                  {ticket.trackingId}
                </span>
                <button
                  onClick={copyTrackingId}
                  className="p-1.5 rounded-lg bg-surface hover:bg-primary-100 text-primary-600 border border-primary-200 transition"
                  title="Copy Tracking ID"
                >
                  {copied ? <Check className="w-4 h-4 text-teal-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              {copied && (
                <span className="text-[10px] text-teal-600 font-semibold block mt-1">
                  Copied to clipboard!
                </span>
              )}
            </div>

            <div className="bg-subtle rounded-2xl p-3 border border-line text-left mb-3.5 space-y-2">
              <div className="flex items-center justify-between border-b border-line pb-1.5">
                <span className="text-xs font-bold text-ink">
                  {ticket.category} • {ticket.urgency}
                </span>
                <span className="text-[10px] bg-surface text-ink-secondary border border-line px-2 py-0.5 rounded font-mono">
                  {ticket.wardNumber}
                </span>
              </div>

              {ticket.photoUrl && (
                <div className="rounded-xl overflow-hidden h-24 border border-line">
                  <img src={ticket.photoUrl} alt="Evidence" className="w-full h-full object-cover" />
                </div>
              )}

              <div className="flex items-start gap-1.5 text-xs text-ink-secondary">
                <MapPin className="w-3.5 h-3.5 text-primary-600 shrink-0 mt-0.5" />
                <span className="truncate font-medium">{ticket.location.neighborhood}</span>
              </div>

              <div className="text-xs text-ink-muted italic bg-surface p-2 rounded-xl border border-line">
                &ldquo;{ticket.rawTranscript}&rdquo;
              </div>

              <div className="flex items-center justify-between text-[11px] text-ink-muted pt-1">
                <span className="flex items-center gap-1">
                  <UserCheck className="w-3 h-3 text-primary-600" />
                  <span className="truncate max-w-[140px]">{ticket.officerInCharge}</span>
                </span>
                <span className="flex items-center gap-1 text-teal-600 font-bold">
                  <Clock className="w-3 h-3" />
                  <span>SLA: {ticket.estimatedResolutionHours}h</span>
                </span>
              </div>
            </div>

            {ticket.isOfflinePending && (
              <div className="mb-3 bg-amber-50 border border-amber-200 rounded-xl p-2 flex items-center gap-2 text-left text-[11px] text-amber-700">
                <WifiOff className="w-4 h-4 shrink-0" />
                <span>Saved in local device queue. Will auto-sync when internet connects.</span>
              </div>
            )}

            <div className="space-y-2">
              <button
                onClick={openWhatsApp}
                className="w-full py-3 px-4 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition tap-press"
              >
                <Share2 className="w-4 h-4" />
                <span>Send to Ward Officer via WhatsApp</span>
              </button>

              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setIsSlipOpen(true)}
                  className="py-2.5 px-2 rounded-xl bg-primary-50 hover:bg-primary-100 text-primary-700 text-[11px] font-bold border border-primary-200 flex items-center justify-center gap-1 transition tap-press"
                >
                  <Printer className="w-3 h-3 text-primary-600" />
                  <span>Print Slip</span>
                </button>

                <button
                  onClick={onViewDashboard}
                  className="py-2.5 px-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-[11px] font-bold flex items-center justify-center transition tap-press"
                >
                  My Cases
                </button>

                <button
                  onClick={onClose}
                  className="py-2.5 px-2 rounded-xl bg-subtle hover:bg-line text-ink-secondary text-[11px] font-bold border border-line transition tap-press"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <GrievanceSlipModal
        ticket={ticket}
        isOpen={isSlipOpen}
        onClose={() => setIsSlipOpen(false)}
      />
    </>
  );
};
