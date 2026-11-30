import React, { useState } from 'react';
import {
  Building2,
  Volume2,
  Camera,
  CheckCircle2,
  RotateCcw
} from 'lucide-react';
import { ExtractionResult, LocationData } from '../types/index.ts';
import { SpeechService } from '../services/speechService';
import { PhotoCapture } from './PhotoCapture';
import { InteractiveMap } from './InteractiveMap';
import { SUPPORTED_LANGUAGES, SupportedLang } from '../services/languageService';

interface VerificationCardProps {
  extraction: ExtractionResult;
  location: LocationData;
  onConfirm: (photoUrl?: string | null) => void;
  onDiscard: () => void;
  onUpdateLocation: (newLat: number, newLng: number) => void;
  currentLang: SupportedLang;
}

export const VerificationCard: React.FC<VerificationCardProps> = ({
  extraction,
  location,
  onConfirm,
  onDiscard,
  onUpdateLocation,
  currentLang
}) => {
  const [attachedPhotoUrl, setAttachedPhotoUrl] = useState<string | null>(extraction.photoUrl || null);
  const [isPlayingTts, setIsPlayingTts] = useState<boolean>(false);
  const [isPhotoOpen, setIsPhotoOpen] = useState<boolean>(false);

  const langConfig = SUPPORTED_LANGUAGES[currentLang] || SUPPORTED_LANGUAGES['hi'];

  const playAudioSummary = () => {
    setIsPlayingTts(true);
    SpeechService.speak(
      extraction.suggestedTtsConfirmation,
      () => setIsPlayingTts(false),
      langConfig.speechSynthesisVoiceCode
    );
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-4 animate-fade-in pb-12">
      <div className="bg-surface border border-line rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 text-primary-700 border border-primary-200 font-bold text-[12px]">
            <Building2 size={13} className="text-primary-600" />
            <span className="truncate max-w-[190px]">{extraction.departmentAssigned}</span>
          </div>

          <span className={`px-2.5 py-1 rounded-full text-[12px] font-bold border ${
            extraction.urgency === 'High'
              ? 'bg-rose-50 text-rose-600 border-rose-200'
              : 'bg-amber-50 text-amber-700 border-amber-200'
          }`}>
            {extraction.urgency} Priority
          </span>
        </div>

        <div>
          <h2 className="text-[20px] font-bold text-ink tracking-tight leading-snug">
            {extraction.specificIssueTitle}
          </h2>
          <p className="text-[13px] text-primary-600 font-bold mt-0.5">
            {extraction.category}
          </p>
        </div>

        <div className="bg-subtle border border-line p-3.5 rounded-2xl space-y-1">
          <p className="text-[11px] font-bold text-ink-muted uppercase tracking-wider">Citizen Voice Note</p>
          <p className="text-[14px] text-ink italic leading-relaxed font-medium">
            &ldquo;{extraction.rawTranscript}&rdquo;
          </p>
        </div>

        <div className="bg-primary-50 border border-primary-200 p-3.5 rounded-2xl space-y-1">
          <p className="text-[11px] font-bold text-primary-600 uppercase tracking-wider">Formal Municipal Description</p>
          <p className="text-[13px] text-ink font-medium leading-relaxed">
            {extraction.englishSummary}
          </p>
        </div>

        <button
          onClick={playAudioSummary}
          className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-surface hover:bg-primary-50 border border-primary-200 text-[13px] font-bold text-primary-700 transition tap-press shadow-sm"
        >
          <div className="flex items-center gap-2.5">
            <Volume2 size={16} className="text-primary-600" />
            <span>{isPlayingTts ? 'Speaking...' : 'Listen to ticket confirmation'}</span>
          </div>
          <span className="text-[11px] font-bold text-primary-700 bg-primary-100 px-2.5 py-0.5 rounded-full">
            Play Audio
          </span>
        </button>

        <div>
          <p className="text-[11px] font-bold text-ink-muted uppercase tracking-wider mb-2 px-1">Location Tag</p>
          <InteractiveMap
            location={location}
            onLocationChange={onUpdateLocation}
            heightClass="h-44"
          />
        </div>

        <div>
          <p className="text-[11px] font-bold text-ink-muted uppercase tracking-wider mb-2 px-1">Evidence Photo (Optional)</p>
          {attachedPhotoUrl ? (
            <div className="relative rounded-2xl overflow-hidden border border-line">
              <img src={attachedPhotoUrl} alt="Evidence" className="w-full h-36 object-cover" />
              <button
                onClick={() => setAttachedPhotoUrl(null)}
                className="absolute top-2 right-2 px-3 py-1 rounded-full bg-surface/95 backdrop-blur-md text-rose-600 text-[11px] font-bold shadow-sm border border-rose-200"
              >
                Remove
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsPhotoOpen(true)}
              className="w-full py-3.5 rounded-2xl bg-subtle hover:bg-primary-50 border border-line flex items-center justify-center gap-2 text-[13px] font-bold text-ink-secondary transition tap-press"
            >
              <Camera size={16} className="text-primary-600" />
              <span>Attach Live Camera Photo</span>
            </button>
          )}
        </div>

        <div className="space-y-2 pt-2">
          <button
            onClick={() => onConfirm(attachedPhotoUrl)}
            className="w-full py-4 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-lg shadow-primary-600/25 tap-press"
          >
            <CheckCircle2 size={18} />
            <span>Confirm &amp; Submit to Ward</span>
          </button>

          <button
            onClick={onDiscard}
            className="w-full py-3 rounded-2xl bg-subtle hover:bg-line text-ink-secondary hover:text-ink text-[13px] font-bold flex items-center justify-center gap-1.5 transition tap-press"
          >
            <RotateCcw size={14} />
            <span>Discard &amp; Re-record</span>
          </button>
        </div>
      </div>

      {isPhotoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-surface border border-line rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="text-[15px] font-bold text-ink">Attach Evidence Photo</h3>
              <button
                onClick={() => setIsPhotoOpen(false)}
                className="w-7 h-7 rounded-full bg-subtle flex items-center justify-center text-ink-secondary hover:text-ink"
              >
                ✕
              </button>
            </div>
            <PhotoCapture
              location={location}
              category={extraction.category}
              selectedPhotoUrl={attachedPhotoUrl}
              onPhotoSelected={(url: string | null) => {
                setAttachedPhotoUrl(url);
                setIsPhotoOpen(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
