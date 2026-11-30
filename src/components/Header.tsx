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
      <header className="sticky top-0 z-40 frosted-bar border-b border-line px-4 h-14 flex items-center">
        <div className="max-w-md mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-600 to-primary-700 flex items-center justify-center text-white font-bold text-base shadow-sm shadow-primary-600/25">
              <span className="leading-none">स</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-[15px] font-bold text-ink tracking-tight leading-none">
                  SamadhanScan
                </h1>
                <span className="text-[9px] font-bold text-primary-700 bg-primary-50 px-1.5 py-0.5 rounded-md border border-primary-200">
                  CIVIC
                </span>
              </div>
              <p className="text-[11px] text-ink-muted font-medium leading-none mt-1">
                Fast Public Reports
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onRefreshLocation}
              className="flex items-center gap-1.5 bg-primary-50 hover:bg-primary-100 border border-primary-200 rounded-full px-3 py-1.5 max-w-[140px] tap-press"
            >
              {isLocating ? (
                <RefreshCw className="w-3 h-3 text-primary-600 animate-spin shrink-0" />
              ) : (
                <MapPin className="w-3 h-3 text-primary-600 shrink-0" />
              )}
              <span className="text-[12px] font-semibold text-primary-700 truncate">
                {locationLabel}
              </span>
            </button>

            {!isOnline && (
              <span className="flex items-center gap-1 text-[11px] font-semibold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
                <WifiOff className="w-3 h-3" />
                {pendingSyncCount > 0 && <span>{pendingSyncCount}</span>}
              </span>
            )}

            <button
              onClick={() => setIsDrawerOpen(true)}
              className="w-8 h-8 rounded-full bg-surface hover:bg-subtle border border-line flex items-center justify-center tap-press text-primary-600 shadow-sm"
              aria-label="Settings"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {isDrawerOpen && (
        <>
          <div
            className="fixed inset-0 z-50 bg-ink/35 backdrop-blur-sm transition-opacity"
            onClick={() => setIsDrawerOpen(false)}
          />

          <aside className="fixed bottom-0 left-0 right-0 z-50 max-w-md mx-auto bg-canvas border-t border-line rounded-t-[28px] flex flex-col max-h-[85vh] shadow-2xl animate-slide-up">
            <div className="pt-3 pb-1 flex justify-center bg-surface rounded-t-[28px]">
              <div className="w-9 h-1 rounded-full bg-line" />
            </div>

            <div className="flex items-center justify-between px-5 py-3 border-b border-line bg-surface">
              <h2 className="text-[17px] font-bold text-ink">Settings</h2>
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="w-7 h-7 rounded-full bg-subtle flex items-center justify-center tap-press text-ink-secondary hover:text-ink"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
              <div>
                <p className="text-[12px] font-semibold text-ink-muted uppercase tracking-wider mb-2 px-1">
                  Language Preference
                </p>
                <div className="bg-surface rounded-2xl divide-y divide-subtle overflow-hidden border border-line shadow-sm">
                  <button
                    onClick={() => { onSelectLang('auto'); setIsDrawerOpen(false); }}
                    className="w-full flex items-center justify-between px-4 py-3.5 text-left text-[14px] font-medium text-ink tap-press hover:bg-primary-50"
                  >
                    <span>Auto-Detect Spoken Language</span>
                    {currentLang === 'auto' && <Check className="w-4 h-4 text-primary-600" />}
                  </button>

                  {Object.values(SUPPORTED_LANGUAGES).map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => { onSelectLang(lang.code); setIsDrawerOpen(false); }}
                      className="w-full flex items-center justify-between px-4 py-3.5 text-left text-[14px] font-medium text-ink tap-press hover:bg-primary-50"
                    >
                      <div>
                        <span className="font-semibold">{lang.nativeLabel}</span>
                        <span className="text-[12px] text-ink-muted ml-2">({lang.label})</span>
                      </div>
                      {currentLang === lang.code && <Check className="w-4 h-4 text-primary-600" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[12px] font-semibold text-ink-muted uppercase tracking-wider mb-2 px-1">
                  Audio Assistance
                </p>
                <div className="bg-surface rounded-2xl overflow-hidden border border-line shadow-sm">
                  <button
                    onClick={() => { playAudioHelp(); setIsDrawerOpen(false); }}
                    className="w-full flex items-center justify-between px-4 py-3.5 text-left text-[14px] font-medium text-ink tap-press hover:bg-primary-50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600">
                        <Volume2 className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="leading-tight font-semibold text-ink">Play Voice Guide</p>
                        <p className="text-[11px] text-ink-muted">Spoken instructions</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-ink-muted" />
                  </button>
                </div>
              </div>

              <div>
                <p className="text-[12px] font-semibold text-ink-muted uppercase tracking-wider mb-2 px-1">
                  Speech AI Engine
                </p>
                <div className="bg-surface rounded-2xl overflow-hidden border border-line shadow-sm">
                  <button
                    onClick={() => { onOpenWisprSettings(); setIsDrawerOpen(false); }}
                    className="w-full flex items-center justify-between px-4 py-3.5 text-left text-[14px] font-medium text-ink tap-press hover:bg-primary-50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-teal-100 flex items-center justify-center text-teal-600">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="leading-tight font-semibold text-ink">OpenVoice &amp; Wispr Flow</p>
                        <p className="text-[11px] text-ink-muted mt-0.5">Configure speech recognition</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-ink-muted" />
                  </button>
                </div>
              </div>
            </div>

            <div className="px-5 py-4 border-t border-line bg-surface text-center safe-area-pb">
              <p className="text-[12px] font-medium text-ink-muted">SamadhanScan Civic PWA</p>
            </div>
          </aside>
        </>
      )}
    </>
  );
};
