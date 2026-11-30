import React, { useEffect } from 'react';
import { VolumeX, AlertTriangle, RotateCcw, Volume2, Sparkles } from 'lucide-react';
import { SpeechService } from '../services/speechService';

interface NoiseAlertModalProps {
  isOpen: boolean;
  onRetry: () => void;
  onDismiss: () => void;
}

export const NoiseAlertModal: React.FC<NoiseAlertModalProps> = ({
  isOpen,
  onRetry,
  onDismiss
}) => {
  useEffect(() => {
    if (isOpen) {
      SpeechService.playChime('noise');
      // Speak with pure Indic phonemes for natural human pronunciation
      SpeechService.speak(
        'शोर बहुत ज़्यादा है, कृपया शांत जगह से या दोबारा साफ़ बोलें।',
        undefined,
        'hi-IN'
      );
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const playVoicePromptAgain = () => {
    SpeechService.playChime('alert');
    SpeechService.speak(
      'शोर बहुत ज़्यादा है, कृपया शांत जगह से या दोबारा साफ़ बोलें।',
      undefined,
      'hi-IN'
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-civic-card border border-rose-500/40 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative overflow-hidden">
        {/* Top ambient glow */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-32 bg-rose-500/20 blur-3xl rounded-full pointer-events-none" />

        <div className="relative text-center">
          {/* Warning Icon with pulsating ring */}
          <div className="relative mx-auto w-20 h-20 mb-4 flex items-center justify-center">
            <div className="absolute inset-0 bg-rose-500/20 rounded-full animate-ping opacity-75" />
            <div className="w-16 h-16 rounded-full bg-rose-500/20 border-2 border-rose-500 flex items-center justify-center shadow-lg shadow-rose-500/30">
              <VolumeX className="w-8 h-8 text-rose-400" />
            </div>
          </div>

          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold mb-2">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>High Ambient Noise Detected (&gt; 78 dB)</span>
          </div>

          <h2 className="text-xl font-extrabold text-white mb-2 tracking-tight">
            शोर बहुत ज्यादा है
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed font-medium mb-4 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
            &ldquo;Shor zyada hai, kripya thoda shant jagah se ya dobara saaf bolein.&rdquo;
          </p>

          {/* Simulated Noise Graph Bars */}
          <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800/80 mb-5">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2">
              <span>Traffic & Honking Level</span>
              <span className="text-rose-400 font-mono font-bold">84 dB (Unclear)</span>
            </div>
            <div className="flex items-end justify-center gap-1.5 h-10 px-2">
              {[85, 92, 70, 95, 88, 76, 98, 84, 91, 78, 89].map((val, idx) => (
                <div
                  key={idx}
                  className="w-2.5 rounded-t bg-rose-500 transition-all duration-300 animate-pulse"
                  style={{
                    height: `${val}%`,
                    animationDelay: `${idx * 80}ms`
                  }}
                />
              ))}
            </div>
          </div>

          {/* Voice Prompt Playback Button */}
          <button
            onClick={playVoicePromptAgain}
            className="w-full mb-3 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition active:scale-95"
          >
            <Volume2 className="w-4 h-4 text-brand-400" />
            <span>Aawaz dobara sunein (Play Audio Prompt)</span>
          </button>

          {/* Main Action Retry Button */}
          <div className="flex gap-2">
            <button
              onClick={onRetry}
              className="flex-1 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-brand-500 to-amber-600 hover:from-brand-600 hover:to-amber-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-brand-500/25 transition active:scale-95"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Dobara Bolein (Try Again)</span>
            </button>
            <button
              onClick={onDismiss}
              className="py-3.5 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs border border-slate-700 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
