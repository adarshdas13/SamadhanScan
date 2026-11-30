import React, { useRef } from 'react';
import { 
  X, 
  Printer, 
  Share2, 
  Download, 
  CheckCircle2, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  FileText 
} from 'lucide-react';
import { Ticket } from '../types/index.ts';

interface GrievanceSlipModalProps {
  ticket: Ticket;
  isOpen: boolean;
  onClose: () => void;
}

export const GrievanceSlipModal: React.FC<GrievanceSlipModalProps> = ({
  ticket,
  isOpen,
  onClose
}) => {
  const slipRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-sm w-full shadow-2xl relative overflow-hidden my-auto">
        {/* Top Control Bar */}
        <div className="p-3 bg-slate-950 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
            <FileText className="w-4 h-4 text-brand-400" />
            <span>Official Citizen Grievance Slip</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Physical Slip Canvas */}
        <div ref={slipRef} className="p-5 bg-white text-slate-900 font-sans space-y-4">
          {/* Header */}
          <div className="border-b-2 border-slate-900 pb-3 text-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
              MUNICIPAL CORPORATION CIVIC GRIEVANCE SYSTEM
            </div>
            <h3 className="text-lg font-black tracking-tight text-slate-900">
              SAMADHANSCAN RECEIPT SLIP
            </h3>
            <div className="text-[11px] text-slate-600 font-medium">
              Voice-First Sakala / Nagar Nigam Grievance Record
            </div>
          </div>

          {/* Tracking ID & Barcode */}
          <div className="bg-slate-100 p-2.5 rounded-lg border border-slate-300 text-center">
            <div className="text-[9px] uppercase font-bold text-slate-500">
              Citizen Tracking Reference
            </div>
            <div className="text-lg font-black font-mono text-slate-900 tracking-wider">
              {ticket.trackingId}
            </div>
            {/* SVG Simulated Barcode */}
            <div className="flex items-center justify-center gap-1 mt-1.5 h-6">
              {[4, 2, 6, 3, 5, 2, 8, 3, 4, 7, 2, 5, 3, 6, 2, 4, 5].map((w, idx) => (
                <div key={idx} className="bg-slate-900 h-full" style={{ width: `${w}px` }} />
              ))}
            </div>
          </div>

          {/* Details Table */}
          <div className="text-xs space-y-2 border-t border-b border-slate-200 py-3">
            <div className="flex justify-between">
              <span className="font-bold text-slate-500">Date & Time:</span>
              <span className="font-semibold text-slate-800">
                {new Date(ticket.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold text-slate-500">Category:</span>
              <span className="font-extrabold text-slate-900 uppercase">
                {ticket.category} ({ticket.urgency} Priority)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold text-slate-500">Jurisdiction:</span>
              <span className="font-semibold text-slate-800">{ticket.wardNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold text-slate-500">Officer In-Charge:</span>
              <span className="font-semibold text-slate-800">{ticket.officerInCharge}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold text-slate-500">SLA Resolution Target:</span>
              <span className="font-bold text-emerald-700">Within {ticket.estimatedResolutionHours} Hours</span>
            </div>
          </div>

          {/* Location & GPS */}
          <div className="text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-200 space-y-1">
            <div className="font-bold text-slate-700 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-600" />
              <span>Location Details:</span>
            </div>
            <div className="text-slate-800 font-medium">
              {ticket.location.neighborhood}
            </div>
            <div className="text-[10px] font-mono text-slate-500">
              Coordinates: {ticket.location.latitude.toFixed(5)}°N, {ticket.location.longitude.toFixed(5)}°E
            </div>
          </div>

          {/* Voice Transcript */}
          <div className="text-xs italic text-slate-700 bg-slate-100 p-2 rounded">
            &ldquo;{ticket.rawTranscript}&rdquo;
          </div>

          {/* Footer Official Seal */}
          <div className="pt-2 flex items-center justify-between text-[10px] text-slate-500">
            <div className="flex items-center gap-1 text-emerald-700 font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Digitally Authenticated</span>
            </div>
            <div>Ward Officer Signature</div>
          </div>
        </div>

        {/* Modal Bottom Buttons */}
        <div className="p-3 bg-slate-950 flex gap-2 border-t border-slate-800">
          <button
            onClick={handlePrint}
            className="flex-1 py-2.5 px-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save PDF</span>
          </button>

          <button
            onClick={onClose}
            className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
