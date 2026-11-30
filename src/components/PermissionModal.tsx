import React, { useState } from 'react';
import { 
  MapPin, 
  Mic, 
  ShieldCheck, 
  CheckCircle, 
  Volume2, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { SpeechService } from '../services/speechService';

interface PermissionModalProps {
  isOpen: boolean;
  onRequestPermissions: () => Promise<void>;
  onSkip: () => void;
}

export const PermissionModal: React.FC<PermissionModalProps> = ({
  isOpen,
  onRequestPermissions,
  onSkip
}) => {
  const [isRequesting, setIsRequesting] = useState(false);

  if (!isOpen) return null;

  const playVoiceExplanation = () => {
    SpeechService.playChime('beep');
    SpeechService.speak(
      'Namaskar! SamadhanScan aapka GPS location aur microphone ka permission mangta hai taaki aapki aawaz se municipal ward me complaint darj ho sake. Kripya neeche Allow button dabayein.',
      undefined,
      'hi-IN'
    );
  };

  const handleAllow = async () => {
    setIsRequesting(true);
    try {
      await onRequestPermissions();
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg animate-fade-in">
      <div className="bg-civic-card border border-brand-500/50 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative overflow-hidden text-center">
        {/* Glow */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-52 h-36 bg-gradient-to-r from-brand-500/30 to-amber-500/20 blur-3xl rounded-full pointer-events-none" />

        <div className="relative">
          {/* Top Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/15 border border-brand-500/30 text-brand-300 text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-brand-400" />
            <span>Civic PWA Permission Request</span>
          </div>

          <h2 className="text-xl font-black text-white mb-1 tracking-tight">
            अनुमति दें • Permissions Required
          </h2>
          <p className="text-xs text-slate-300 font-medium mb-4">
            SamadhanScan needs access to record your voice and locate civic hazards accurately.
          </p>

          {/* 2 Key Permissions Visualized */}
          <div className="space-y-2.5 mb-5 text-left">
            {/* GPS Location Permission */}
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 mt-0.5 shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-100">
                  1. Location (GPS) • स्थान
                </h4>
                <p className="text-[11px] text-slate-400 leading-snug">
                  Auto-captures exact ward & street coordinates so municipal repair vans reach the exact spot.
                </p>
              </div>
            </div>

            {/* Microphone Voice Permission */}
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-brand-500/20 text-brand-400 mt-0.5 shrink-0">
                <Mic className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-100">
                  2. Microphone • आवाज़
                </h4>
                <p className="text-[11px] text-slate-400 leading-snug">
                  Allows you to speak naturally in Hinglish, Kannada, Hindi, or any dialect without typing.
                </p>
              </div>
            </div>
          </div>

          {/* Privacy Guarantee Note */}
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 mb-5 bg-black/40 py-1.5 px-3 rounded-xl border border-slate-800">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Your voice is only routed to the municipal ward engineer.</span>
          </div>

          {/* Voice Explanation Audio Button */}
          <button
            onClick={playVoiceExplanation}
            type="button"
            className="w-full mb-3 py-2 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-95 border border-slate-700"
          >
            <Volume2 className="w-3.5 h-3.5 text-brand-400" />
            <span>Suno: Kripya Aawaz me Sunen (Audio Guide)</span>
          </button>

          {/* Primary Action Button */}
          <button
            onClick={handleAllow}
            disabled={isRequesting}
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-brand-500 via-orange-600 to-amber-600 hover:from-brand-600 hover:to-amber-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl shadow-brand-500/30 transition active:scale-95 mb-2 group"
          >
            <span>{isRequesting ? 'Requesting Browser Permissions...' : 'Allow & Continue (अनुमति दें)'}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </button>

          <button
            onClick={onSkip}
            className="text-xs text-slate-400 hover:text-slate-200 font-medium py-1 transition"
          >
            Skip for now (Use simulated GPS)
          </button>
        </div>
      </div>
    </div>
  );
};
