import React, { useState } from 'react';
import {
  MapPin,
  Mic,
  ShieldCheck,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface border border-line rounded-3xl p-6 max-w-sm w-full shadow-2xl relative overflow-hidden text-center">
        <div className="relative">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 border border-primary-200 text-primary-700 text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-primary-600" />
            <span>Civic PWA Permission Request</span>
          </div>

          <h2 className="text-xl font-bold text-ink mb-1 tracking-tight">
            अनुमति दें • Permissions Required
          </h2>
          <p className="text-xs text-ink-secondary font-medium mb-4">
            SamadhanScan needs access to record your voice and locate civic hazards accurately.
          </p>

          <div className="space-y-2.5 mb-5 text-left">
            <div className="p-3 rounded-2xl bg-subtle border border-line flex items-start gap-3">
              <div className="p-2 rounded-xl bg-teal-50 text-teal-600 border border-teal-200 mt-0.5 shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-ink">
                  1. Location (GPS) • स्थान
                </h4>
                <p className="text-[11px] text-ink-muted leading-snug">
                  Auto-captures exact ward &amp; street coordinates so municipal repair vans reach the exact spot.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-subtle border border-line flex items-start gap-3">
              <div className="p-2 rounded-xl bg-primary-50 text-primary-600 border border-primary-200 mt-0.5 shrink-0">
                <Mic className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-ink">
                  2. Microphone • आवाज़
                </h4>
                <p className="text-[11px] text-ink-muted leading-snug">
                  Allows you to speak naturally in Hinglish, Kannada, Hindi, or any dialect without typing.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-ink-secondary mb-4 bg-primary-50 py-2 px-3 rounded-xl border border-primary-200">
            <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
            <span>Your voice is only routed to the municipal ward engineer.</span>
          </div>

          <button
            onClick={playVoiceExplanation}
            type="button"
            className="w-full mb-3 py-2.5 px-3 rounded-2xl bg-subtle hover:bg-line text-ink-secondary text-xs font-bold flex items-center justify-center gap-1.5 transition tap-press border border-line"
          >
            <Volume2 className="w-3.5 h-3.5 text-primary-600" />
            <span>Suno: Kripya Aawaz me Sunen (Audio Guide)</span>
          </button>

          <button
            onClick={handleAllow}
            disabled={isRequesting}
            className="w-full py-3.5 px-6 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-primary-600/25 transition tap-press mb-2"
          >
            <span>{isRequesting ? 'Enabling Access...' : 'Allow Mic & Location'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onSkip}
            type="button"
            className="w-full py-2 text-xs text-ink-muted hover:text-ink font-semibold transition"
          >
            Skip for now (Use Demo Location)
          </button>
        </div>
      </div>
    </div>
  );
};
