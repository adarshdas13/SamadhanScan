import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  Key, 
  Check, 
  Cpu, 
  Radio, 
  Settings2,
  ExternalLink,
  Volume2
} from 'lucide-react';
import { OpenWhisperService } from '../services/openWhisperService';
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
  const [activeEngine, setActiveEngine] = useState<'whisper' | 'wispr'>('whisper');
  const [whisperKey, setWhisperKey] = useState(OpenWhisperService.getApiKey());
  const [whisperEndpoint, setWhisperEndpoint] = useState(OpenWhisperService.getEndpoint());
  const [whisperModel, setWhisperModel] = useState(OpenWhisperService.getModel());

  const [wisprKey, setWisprKey] = useState(WisprFlowApiClient.getApiKey());
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    OpenWhisperService.setApiKey(whisperKey);
    OpenWhisperService.setEndpoint(whisperEndpoint);
    OpenWhisperService.setModel(whisperModel);
    WisprFlowApiClient.setApiKey(wisprKey);

    SpeechService.playChime('success');
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onSaved();
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md bg-civic-dark border border-slate-700/80 rounded-3xl p-5 shadow-2xl flex flex-col">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-brand-500/20 border border-brand-500/40 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-brand-400" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-white">AI Voice Engine Config</h2>
              <p className="text-[10px] text-slate-400">OpenWhisper + WisprFlow Speech APIs</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Engine Switcher Tabs */}
        <div className="flex gap-2 p-1 bg-slate-900 rounded-2xl border border-slate-800 mb-4">
          <button
            type="button"
            onClick={() => setActiveEngine('whisper')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
              activeEngine === 'whisper'
                ? 'bg-brand-500 text-white shadow-md shadow-brand-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>OpenWhisper</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveEngine('wispr')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
              activeEngine === 'wispr'
                ? 'bg-brand-500 text-white shadow-md shadow-brand-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Wispr Flow</span>
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {activeEngine === 'whisper' ? (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  OpenAI / Whisper API Key
                </label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="sk-..."
                    value={whisperKey}
                    onChange={(e) => setWhisperKey(e.target.value)}
                    className="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-brand-500"
                  />
                  <Key className="w-3.5 h-3.5 text-slate-500 absolute right-3 top-2.5 pointer-events-none" />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Works with OpenAI Whisper API or any OpenAI-compatible server.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Whisper Endpoint URL
                </label>
                <input
                  type="text"
                  placeholder="https://api.openai.com/v1/audio/transcriptions"
                  value={whisperEndpoint}
                  onChange={(e) => setWhisperEndpoint(e.target.value)}
                  className="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-brand-500 font-mono text-[11px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Whisper Model ID
                </label>
                <input
                  type="text"
                  placeholder="whisper-1"
                  value={whisperModel}
                  onChange={(e) => setWhisperModel(e.target.value)}
                  className="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-brand-500 font-mono text-[11px]"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Wispr Flow Platform Key
                </label>
                <input
                  type="password"
                  placeholder="wispr_..."
                  value={wisprKey}
                  onChange={(e) => setWisprKey(e.target.value)}
                  className="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-brand-500"
                />
              </div>
              <p className="text-[10px] text-slate-500">
                Wispr Flow Canto model specializes in background traffic noise filtering.
              </p>
            </div>
          )}

          {/* Engine Status pill */}
          <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between text-[11px]">
            <span className="text-slate-400 font-medium">Automatic Fallback</span>
            <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              Edge Live STT Active
            </span>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-brand-500 to-orange-600 hover:from-brand-600 hover:to-orange-700 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-brand-500/30 transition active:scale-95"
          >
            {savedSuccess ? (
              <>
                <Check className="w-4 h-4 text-white" />
                <span>Saved & Applied!</span>
              </>
            ) : (
              <span>Save & Connect Engine</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
