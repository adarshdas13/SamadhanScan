import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Key,
  Check,
  Cpu,
  Radio
} from 'lucide-react';
import { OpenVoiceService } from '../services/openVoiceService';
import { WisprFlowApiClient } from '../services/wisprFlowApiClient';
import { SpeechService } from '../services/speechService';

interface WisprFlowSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export const WisprFlowSettingsModal: React.FC<WisprFlowSettingsModalProps> = ({
  isOpen,
  onClose,
  onSaved
}) => {
  const [activeEngine, setActiveEngine] = useState<'openvoice' | 'wispr'>('openvoice');
  const [openVoiceEndpoint, setOpenVoiceEndpoint] = useState(OpenVoiceService.getEndpoint());
  const [wisprKey, setWisprKey] = useState(WisprFlowApiClient.getApiKey());
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    OpenVoiceService.setEndpoint(openVoiceEndpoint);
    WisprFlowApiClient.setApiKey(wisprKey);

    SpeechService.playChime('success');
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onSaved();
      onClose();
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-surface border border-line rounded-3xl p-5 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-line mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-primary-50 border border-primary-200 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary-600" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">Voice Engine Settings</h2>
              <p className="text-[11px] text-ink-muted">OpenVoice (Free) &amp; Wispr Flow</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-subtle flex items-center justify-center text-ink-secondary hover:text-ink transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-1.5 p-1 bg-canvas rounded-2xl border border-line mb-4">
          <button
            type="button"
            onClick={() => setActiveEngine('openvoice')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
              activeEngine === 'openvoice'
                ? 'bg-primary-600 text-white shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>OpenVoice</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveEngine('wispr')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
              activeEngine === 'wispr'
                ? 'bg-primary-600 text-white shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Wispr Flow</span>
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {activeEngine === 'openvoice' ? (
            <div className="space-y-3">
              <div className="bg-teal-50 border border-teal-200 rounded-2xl p-3 text-xs text-ink">
                <p className="font-bold text-teal-700 mb-0.5">100% Free OpenVoice Mode Active</p>
                <p className="text-[11px] text-ink-secondary">
                  Uses native browser Web Speech recognition &amp; synthesis by default — zero API keys needed.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-ink-secondary mb-1">
                  Self-Hosted OpenVoice Server URL (Optional)
                </label>
                <input
                  type="text"
                  placeholder="http://localhost:8000/transcribe"
                  value={openVoiceEndpoint}
                  onChange={(e) => setOpenVoiceEndpoint(e.target.value)}
                  className="w-full bg-subtle border border-line rounded-xl px-3 py-2.5 text-xs text-ink placeholder-ink-muted focus:outline-none focus:ring-2 focus:ring-primary-500 font-mono"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-ink-secondary mb-1">
                  Wispr Flow Platform Key
                </label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="wispr_..."
                    value={wisprKey}
                    onChange={(e) => setWisprKey(e.target.value)}
                    className="w-full bg-subtle border border-line rounded-xl px-3 py-2.5 text-xs text-ink placeholder-ink-muted focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <Key className="w-3.5 h-3.5 text-ink-muted absolute right-3 top-3 pointer-events-none" />
                </div>
              </div>
              <p className="text-[11px] text-ink-muted">
                Wispr Flow Canto model specializes in background traffic noise filtering.
              </p>
            </div>
          )}

          <div className="bg-primary-50 p-3 rounded-2xl border border-primary-200 flex items-center justify-between text-[11px]">
            <span className="text-primary-700 font-semibold">Fallback Mode</span>
            <span className="text-teal-700 font-bold bg-surface px-2.5 py-0.5 rounded-full border border-teal-200">
              OpenVoice Live STT Active
            </span>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-primary-600/25 transition tap-press"
          >
            {savedSuccess ? (
              <>
                <Check className="w-4 h-4 text-white" />
                <span>Saved &amp; Applied!</span>
              </>
            ) : (
              <span>Save Settings</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
