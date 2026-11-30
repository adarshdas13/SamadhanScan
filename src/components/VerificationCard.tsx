import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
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

      {/* Main Apple Light Card */}
      <div className="bg-[#FFFFFF] border border-[#E1EFFF] rounded-[24px] p-5 shadow-sm space-y-4">
        
        {/* Top Meta Badges */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0F7FF] text-[#004EA3] border border-[#BAE0FF] font-bold text-[12px]">
            <Building2 size={13} className="text-[#007AFF]" />
            <span className="truncate max-w-[190px]">{extraction.departmentAssigned}</span>
          </div>

          <span className={`px-2.5 py-1 rounded-full text-[12px] font-bold border ${
            extraction.urgency === 'High'
              ? 'bg-[#FFF1F0] text-[#FF3B30] border-[#FFCCC7]'
              : 'bg-[#FFF7E6] text-[#FA8C16] border-[#FFD591]'
          }`}>
            {extraction.urgency} Priority
          </span>
        </div>

        {/* Title & Department */}
        <div>
          <h2 className="text-[20px] font-bold text-[#000000] tracking-tight leading-snug">
            {extraction.specificIssueTitle}
          </h2>
          <p className="text-[13px] text-[#007AFF] font-bold mt-0.5">
            {extraction.category}
          </p>
        </div>

        {/* Voice Note Quote */}
        <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 rounded-[16px] space-y-1">
          <p className="text-[11px] font-bold text-[#8E8E93] uppercase tracking-wider">Citizen Voice Note</p>
          <p className="text-[14px] text-[#000000] italic leading-relaxed font-medium">
            &ldquo;{extraction.rawTranscript}&rdquo;
          </p>
        </div>

        {/* Summary Description */}
        <div className="bg-[#F0F7FF] border border-[#BAE0FF] p-3.5 rounded-[16px] space-y-1">
          <p className="text-[11px] font-bold text-[#007AFF] uppercase tracking-wider">Formal Municipal Description</p>
          <p className="text-[13px] text-[#1E293B] font-medium leading-relaxed">
            {extraction.englishSummary}
          </p>
        </div>

        {/* Play Audio Button */}
        <button
          onClick={playAudioSummary}
          className="w-full flex items-center justify-between px-4 py-3 rounded-[16px] bg-[#FFFFFF] hover:bg-[#F0F7FF] border border-[#BAE0FF] text-[13px] font-bold text-[#004EA3] transition ios-press shadow-sm"
        >
          <div className="flex items-center gap-2.5">
            <Volume2 size={16} className="text-[#007AFF]" />
            <span>{isPlayingTts ? 'Speaking...' : 'Listen to ticket confirmation'}</span>
          </div>
          <span className="text-[11px] font-bold text-[#007AFF] bg-[#E1EFFF] px-2 py-0.5 rounded-full">
            Play Audio
          </span>
        </button>

        {/* Free Map */}
        <div>
          <p className="text-[11px] font-bold text-[#8E8E93] uppercase tracking-wider mb-2 px-1">Location Tag</p>
          <InteractiveMap
            location={location}
            onLocationChange={onUpdateLocation}
            heightClass="h-44"
          />
        </div>

        {/* Photo Evidence */}
        <div>
          <p className="text-[11px] font-bold text-[#8E8E93] uppercase tracking-wider mb-2 px-1">Evidence Photo (Optional)</p>
          {attachedPhotoUrl ? (
            <div className="relative rounded-[18px] overflow-hidden border border-[#E2E8F0]">
              <img src={attachedPhotoUrl} alt="Evidence" className="w-full h-36 object-cover" />
              <button
                onClick={() => setAttachedPhotoUrl(null)}
                className="absolute top-2 right-2 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[#FF3B30] text-[11px] font-bold shadow-sm"
              >
                Remove
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsPhotoOpen(true)}
              className="w-full py-3.5 rounded-[16px] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center gap-2 text-[13px] font-bold text-[#334155] transition ios-press"
            >
              <Camera size={16} className="text-[#007AFF]" />
              <span>Attach Live Camera Photo</span>
            </button>
          )}
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-2">
          <button
            onClick={() => onConfirm(attachedPhotoUrl)}
            className="w-full py-4 rounded-[16px] bg-[#007AFF] hover:bg-[#0062CC] text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-lg shadow-[#007AFF]/25 ios-press"
          >
            <CheckCircle2 size={18} />
            <span>Confirm & Submit to Ward</span>
          </button>

          <button
            onClick={onDiscard}
            className="w-full py-3 rounded-[16px] bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#64748B] hover:text-[#000000] text-[13px] font-bold flex items-center justify-center gap-1.5 transition ios-press"
          >
            <RotateCcw size={14} />
            <span>Discard & Re-record</span>
          </button>
        </div>
      </div>

      {/* Camera Capture Modal */}
      {isPhotoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-[#FFFFFF] border border-[#E2E8F0] rounded-[24px] p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <h3 className="text-[15px] font-bold text-[#000000]">Attach Evidence Photo</h3>
              <button
                onClick={() => setIsPhotoOpen(false)}
                className="w-7 h-7 rounded-full bg-[#F1F5F9] flex items-center justify-center text-[#64748B] hover:text-[#000000]"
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
