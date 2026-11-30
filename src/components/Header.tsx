import React, { useState } from 'react';
import {
  MapPin,
  RefreshCw,
  WifiOff,
  SlidersHorizontal,
  X,
  Volume2,
  ChevronRight,
  ShieldCheck,
  Check
} from 'lucide-react';
import { LocationData } from '../types/index.ts';
import { SpeechService } from '../services/speechService';
import { SUPPORTED_LANGUAGES, SupportedLang } from '../services/languageService';

interface HeaderProps {
  location: LocationData | null;
  isLocating: boolean;
  onRefreshLocation: () => void;
  isOnline: boolean;
  pendingSyncCount: number;
  currentLang: SupportedLang | 'auto';
  autoDetectedName?: string;
  onSelectLang: (lang: SupportedLang | 'auto') => void;
  onOpenWisprSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  location,
  isLocating,
  onRefreshLocation,
  isOnline,
  pendingSyncCount,
  currentLang,
  onSelectLang,
  onOpenWisprSettings
}) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const langConfig = currentLang === 'auto'
    ? SUPPORTED_LANGUAGES['hi']
    : SUPPORTED_LANGUAGES[currentLang as SupportedLang];

  const locationLabel = isLocating
    ? 'Locating...'
    : location
      ? location.neighborhood || location.city || 'Located'
      : 'Mysuru';

  const playAudioHelp = () => {
    SpeechService.playChime('beep');
    SpeechService.speak(
      langConfig.strings.voiceHelpPrompt,
      undefined,
      langConfig.speechSynthesisVoiceCode
    );
  };

  return (
    <>
      {/* ── Apple iOS Clean Light Navigation Bar ────────────────── */}
      <header className="sticky top-0 z-40 ios-light-header px-4 h-14 flex items-center">
        <div className="max-w-md mx-auto w-full flex items-center justify-between">

          {/* App Title & Identity with Blue Gradient Accent */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[11px] bg-gradient-to-br from-[#007AFF] to-[#0055B3] flex items-center justify-center text-white font-bold text-base shadow-sm shadow-[#007AFF]/25">
              <span className="leading-none">स</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-[15px] font-bold text-[#000000] tracking-tight leading-none">
                  SamadhanScan
                </h1>
                <span className="text-[9px] font-bold text-[#007AFF] bg-[#F0F7FF] px-1.5 py-0.5 rounded-md border border-[#BAE0FF]">
                  CIVIC
                </span>
              </div>
              <p className="text-[11px] text-[#8E8E93] font-medium leading-none mt-1">
                Fast Public Reports
              </p>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2">
            
            {/* Native Location Pill with subtle blue shade tint */}
            <button
              onClick={onRefreshLocation}
              className="flex items-center gap-1.5 bg-[#F0F7FF] hover:bg-[#E1EFFF] border border-[#BAE0FF] rounded-full px-3 py-1.5 max-w-[140px] ios-press shadow-sm"
            >
              {isLocating ? (
                <RefreshCw className="w-3 h-3 text-[#007AFF] animate-spin shrink-0" />
              ) : (
                <MapPin className="w-3 h-3 text-[#007AFF] shrink-0" />
              )}
              <span className="text-[12px] font-semibold text-[#004EA3] truncate">
                {locationLabel}
              </span>
            </button>

            {/* Offline Alert Pill */}
            {!isOnline && (
              <span className="flex items-center gap-1 text-[11px] font-semibold text-[#FF3B30] bg-[#FF3B30]/10 px-2.5 py-1 rounded-full border border-[#FF3B30]/20">
                <WifiOff className="w-3 h-3" />
                {pendingSyncCount > 0 && <span>{pendingSyncCount}</span>}
              </span>
            )}

            {/* Settings Trigger Button */}
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="w-8 h-8 rounded-full bg-[#FFFFFF] hover:bg-[#F2F2F7] border border-[#E5E5EA] flex items-center justify-center ios-press text-[#3C3C43] shadow-sm"
              aria-label="Settings"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#007AFF]" />
            </button>
          </div>
        </div>
      </header>

      {/* ── Apple iOS Clean Light Sheet (Settings) ─────────────── */}
      {isDrawerOpen && (
        <>
          <div
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsDrawerOpen(false)}
          />

          <aside className="fixed bottom-0 left-0 right-0 z-50 max-w-md mx-auto bg-[#F2F2F7] border-t border-[#C7C7CC]/60 rounded-t-[28px] flex flex-col max-h-[85vh] shadow-2xl animate-slide-up">
            
            {/* Grabber handle */}
            <div className="pt-3 pb-1 flex justify-center">
              <div className="w-9 h-1 rounded-full bg-[#C7C7CC]" />
            </div>

            {/* Sheet Navigation Bar */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#E5E5EA] bg-[#FFFFFF] rounded-t-[28px]">
              <h2 className="text-[17px] font-bold text-[#000000]">Settings</h2>
              <button 
                onClick={() => setIsDrawerOpen(false)} 
                className="w-7 h-7 rounded-full bg-[#E5E5EA] flex items-center justify-center ios-press text-[#3C3C43] hover:text-[#000000] font-bold text-xs"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">

              {/* Language Section */}
              <div>
                <p className="text-[12px] font-semibold text-[#8E8E93] uppercase tracking-wider mb-2 px-1">
                  Language Preference
                </p>
                <div className="bg-[#FFFFFF] rounded-[18px] divide-y divide-[#F2F2F7] overflow-hidden border border-[#E5E5EA] shadow-sm">
                  <button
                    onClick={() => { onSelectLang('auto'); setIsDrawerOpen(false); }}
                    className="w-full flex items-center justify-between px-4 py-3.5 text-left text-[14px] font-medium text-[#000000] ios-press hover:bg-[#F0F7FF]"
                  >
                    <span>Auto-Detect Spoken Language</span>
                    {currentLang === 'auto' && (
                      <Check className="w-4 h-4 text-[#007AFF] font-bold" />
                    )}
                  </button>

                  {Object.values(SUPPORTED_LANGUAGES).map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => { onSelectLang(lang.code); setIsDrawerOpen(false); }}
                      className="w-full flex items-center justify-between px-4 py-3.5 text-left text-[14px] font-medium text-[#000000] ios-press hover:bg-[#F0F7FF]"
                    >
                      <div>
                        <span className="font-semibold">{lang.nativeLabel}</span>
                        <span className="text-[12px] text-[#8E8E93] ml-2">({lang.label})</span>
                      </div>
                      {currentLang === lang.code && (
                        <Check className="w-4 h-4 text-[#007AFF] font-bold" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Audio Help Section */}
              <div>
                <p className="text-[12px] font-semibold text-[#8E8E93] uppercase tracking-wider mb-2 px-1">
                  Audio Assistance
                </p>
                <div className="bg-[#FFFFFF] rounded-[18px] overflow-hidden border border-[#E5E5EA] shadow-sm">
                  <button
                    onClick={() => { playAudioHelp(); setIsDrawerOpen(false); }}
                    className="w-full flex items-center justify-between px-4 py-3.5 text-left text-[14px] font-medium text-[#000000] ios-press hover:bg-[#F0F7FF]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-[10px] bg-[#E1EFFF] flex items-center justify-center text-[#007AFF]">
                        <Volume2 className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="leading-tight font-semibold text-[#000000]">Play Voice Guide</p>
                        <p className="text-[11px] text-[#8E8E93]">Spoken instructions</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#8E8E93]" />
                  </button>
                </div>
              </div>

              {/* Speech Engine Configuration */}
              <div>
                <p className="text-[12px] font-semibold text-[#8E8E93] uppercase tracking-wider mb-2 px-1">
                  Speech AI Engine
                </p>
                <div className="bg-[#FFFFFF] rounded-[18px] overflow-hidden border border-[#E5E5EA] shadow-sm">
                  <button
                    onClick={() => { onOpenWisprSettings(); setIsDrawerOpen(false); }}
                    className="w-full flex items-center justify-between px-4 py-3.5 text-left text-[14px] font-medium text-[#000000] ios-press hover:bg-[#F0F7FF]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-[10px] bg-[#E8F9ED] flex items-center justify-center text-[#34C759]">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="leading-tight font-semibold text-[#000000]">Free Open-Source Voice</p>
                        <p className="text-[11px] text-[#8E8E93] mt-0.5">Zero API keys • Local Web Speech</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#8E8E93]" />
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom info */}
            <div className="px-5 py-4 border-t border-[#E5E5EA] bg-[#FFFFFF] text-center safe-area-pb">
              <p className="text-[12px] font-medium text-[#8E8E93]">SamadhanScan Civic PWA • 100% Free</p>
            </div>
          </aside>
        </>
      )}
    </>
  );
};
