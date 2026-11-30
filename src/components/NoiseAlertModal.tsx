import React, { useEffect } from 'react';
import { VolumeX, AlertTriangle, RotateCcw, Volume2 } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface border border-rose-200 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative overflow-hidden">
        <div className="relative text-center">
          <div className="relative mx-auto w-20 h-20 mb-4 flex items-center justify-center">
            <div className="absolute inset-0 bg-rose-500/15 rounded-full animate-ping opacity-75" />
            <div className="w-16 h-16 rounded-full bg-rose-50 border-2 border-rose-600 flex items-center justify-center shadow-sm">
              <VolumeX className="w-8 h-8 text-rose-600" />
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold mb-2">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>High Ambient Noise Detected (&gt; 78 dB)</span>
          </div>

          <h2 className="text-xl font-bold text-ink mb-2 tracking-tight">
            शोर बहुत ज्यादा है
          </h2>

          <p className="text-sm text-ink-secondary leading-relaxed font-medium mb-4 bg-subtle p-3 rounded-2xl border border-line">
            &ldquo;Shor zyada hai, kripya thoda shant jagah se ya dobara saaf bolein.&rdquo;
          </p>

          <div className="bg-rose-50/70 p-3 rounded-2xl border border-rose-200 mb-5">
            <div className="flex items-center justify-between text-[11px] text-ink-muted mb-2 font-medium">
              <span>Traffic &amp; Honking Level</span>
              <span className="text-rose-600 font-mono font-bold">84 dB (Unclear)</span>
            </div>
            <div className="flex items-end justify-center gap-1.5 h-10 px-2">
              {[85, 92, 70, 95, 88, 76, 98, 84, 91, 78, 89].map((val, idx) => (
                <div
                  key={idx}
                  className="w-2.5 rounded-t bg-rose-600 transition-all duration-300 animate-pulse"
                  style={{
                    height: `${val}%`,
                    animationDelay: `${idx * 80}ms`
                  }}
                />
              ))}
            </div>
          </div>

          <button
            onClick={playVoicePromptAgain}
            className="w-full mb-3 py-2.5 px-4 rounded-2xl bg-primary-50 hover:bg-primary-100 border border-primary-200 text-primary-700 text-xs font-bold flex items-center justify-center gap-2 transition tap-press"
          >
            <Volume2 className="w-4 h-4 text-primary-600" />
            <span>Aawaz dobara sunein (Play Audio Prompt)</span>
          </button>

          <div className="flex gap-2">
            <button
              onClick={onRetry}
              className="flex-1 py-3.5 px-4 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-primary-600/25 transition tap-press"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Dobara Bolein (Try Again)</span>
            </button>
            <button
              onClick={onDismiss}
              className="py-3.5 px-4 rounded-2xl bg-subtle hover:bg-line text-ink-secondary font-bold text-xs border border-line transition tap-press"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
