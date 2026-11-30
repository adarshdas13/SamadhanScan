import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Share2, 
  Copy, 
  Check, 
  MapPin, 
  Clock, 
  UserCheck, 
  FileText,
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
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fade-in">
        <div className="bg-civic-card border border-emerald-500/40 rounded-3xl p-5 max-w-sm w-full shadow-2xl relative overflow-hidden my-auto">
          {/* Top ambient glow */}
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-32 bg-emerald-500/20 blur-3xl rounded-full pointer-events-none" />

          <div className="text-center relative">
            {/* Animated check badge */}
            <div className="w-14 h-14 mx-auto mb-2.5 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center text-emerald-400 shadow-xl shadow-emerald-500/30 animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-3 py-0.5 rounded-full border border-emerald-500/30 mb-1.5 inline-block">
              {ticket.isOfflinePending ? 'Saved Locally (Offline Queue)' : 'Grievance Dispatched & Saved'}
            </span>

            <h2 className="text-xl font-extrabold text-white mb-0.5">
              शिकायत दर्ज हो गई!
            </h2>
            <p className="text-xs text-slate-300 font-medium mb-3">
              Complaint registered with Municipal Authority
            </p>

            {/* Unique Tracking ID Box */}
            <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-3 mb-3 relative">
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-0.5">
                Unique Citizen Tracking ID
              </div>
              <div className="flex items-center justify-center gap-2">
                <span className="text-base font-black text-brand-400 tracking-wide font-mono">
                  {ticket.trackingId}
                </span>
                <button
                  onClick={copyTrackingId}
                  className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                  title="Copy Tracking ID"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              {copied && (
                <span className="text-[10px] text-emerald-400 font-medium block mt-1">
                  Copied to clipboard!
                </span>
              )}
            </div>

            {/* Formatted Shareable Summary Card */}
            <div className="bg-slate-900/80 rounded-2xl p-3 border border-slate-800/80 text-left mb-3.5 space-y-2">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                <span className="text-xs font-bold text-slate-200">
                  {ticket.category} • {ticket.urgency} Urgency
                </span>
                <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">
                  {ticket.wardNumber}
                </span>
              </div>

              {/* Photo thumbnail if attached */}
              {ticket.photoUrl && (
                <div className="rounded-xl overflow-hidden h-24 border border-slate-700">
                  <img src={ticket.photoUrl} alt="Evidence" className="w-full h-full object-cover" />
                </div>
              )}

              <div className="flex items-start gap-1.5 text-xs text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span className="truncate">{ticket.location.neighborhood}</span>
              </div>

              <div className="text-xs text-slate-400 italic bg-black/40 p-2 rounded-xl border border-slate-800/80">
                &ldquo;{ticket.rawTranscript}&rdquo;
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-amber-400" />
                  <span>SLA Target: {ticket.estimatedResolutionHours} hrs</span>
                </div>
                <div className="flex items-center gap-1 text-slate-400">
                  <UserCheck className="w-3 h-3 text-brand-400" />
                  <span>Ward Eng. Assigned</span>
                </div>
              </div>
            </div>

            {/* Primary Action: Direct WhatsApp Dispatch */}
            <button
              onClick={openWhatsApp}
              className="w-full py-3 px-4 mb-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition active:scale-95 group"
            >
              <Share2 className="w-4 h-4 text-emerald-100 group-hover:scale-110 transition" />
              <span>WhatsApp Par Bhejo (Forward on WhatsApp)</span>
            </button>

            {/* Secondary Actions */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={() => setIsSlipOpen(true)}
                className="py-2 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700 flex items-center justify-center gap-1 transition"
                title="Print Official Civic Slip"
              >
                <Printer className="w-3 h-3 text-brand-400" />
                <span>Print Slip</span>
              </button>

              <button
                onClick={onViewDashboard}
                className="py-2 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700 flex items-center justify-center gap-1 transition"
              >
                <FileText className="w-3 h-3 text-sky-400" />
                <span>Track</span>
              </button>

              <button
                onClick={onClose}
                className="py-2 px-2 rounded-xl bg-brand-500/20 hover:bg-brand-500/30 text-brand-300 text-[11px] font-bold border border-brand-500/30 flex items-center justify-center transition"
              >
                <span>New Mic</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Official Grievance Slip Modal */}
      <GrievanceSlipModal
        ticket={ticket}
        isOpen={isSlipOpen}
        onClose={() => setIsSlipOpen(false)}
      />
    </>
  );
};
