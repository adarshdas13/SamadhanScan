import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Play,
  Dog,
  TreePine,
  Droplet,
  Construction,
  Zap,
  Trash2,
  Bug,
  AlertTriangle,
  Store,
  ChevronDown,
  ChevronUp,
  MapPin,
  Sparkles
} from 'lucide-react';
import { PRESET_SCENARIOS } from '../services/wisprFlowEngine.ts';
import { SpeechService, VoiceState } from '../services/speechService';
import { AudioRecorderService } from '../services/audioRecorderService';
import { LocationData, VoicePresetScenario } from '../types/index.ts';
import { SUPPORTED_LANGUAGES, SupportedLang } from '../services/languageService';

interface VoiceHeroProps {
  location: LocationData | null;
  onVoiceCaptured: (text: string, forcedNoise?: boolean, audioNoteUrl?: string | null) => void;
  isProcessing: boolean;
  currentLang: SupportedLang;
}

const CIVIC_CHIPS = [
  { name: 'Pothole & Roads', icon: Construction, color: '#FF9500', bg: 'bg-[#FFF7ED]', border: 'border-[#FFEDD5]' },
  { name: 'Water Pipe Leak', icon: Droplet, color: '#007AFF', bg: 'bg-[#F0F7FF]', border: 'border-[#BAE0FF]' },
  { name: 'Stray Dog Menace', icon: Dog, color: '#FF3B30', bg: 'bg-[#FFF1F0]', border: 'border-[#FFCCC7]' },
  { name: 'Fallen Tree Branch', icon: TreePine, color: '#34C759', bg: 'bg-[#F6FFED]', border: 'border-[#D9F7BE]' },
  { name: 'Open Drain / Manhole', icon: AlertTriangle, color: '#AF52DE', bg: 'bg-[#F9F0FF]', border: 'border-[#EFDBFF]' },
  { name: 'Garbage Dump', icon: Trash2, color: '#13C2C2', bg: 'bg-[#E6FFFB]', border: 'border-[#B5F5EC]' },
  { name: 'Streetlight & Wire', icon: Zap, color: '#FAAD14', bg: 'bg-[#FFFBE6]', border: 'border-[#FFE58F]' },
  { name: 'Mosquito Fogging', icon: Bug, color: '#722ED1', bg: 'bg-[#F9F0FF]', border: 'border-[#EFDBFF]' },
  { name: 'Footpath Block', icon: Store, color: '#FA8C16', bg: 'bg-[#FFF7E6]', border: 'border-[#FFD591]' },
];

export const VoiceHero: React.FC<VoiceHeroProps> = ({
  location,
  onVoiceCaptured,
  isProcessing,
  currentLang
}) => {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [liveTranscript, setLiveTranscript] = useState('');
  const latestTranscriptRef = useRef('');
  const [audioLevel, setAudioLevel] = useState(0);
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [showPresets, setShowPresets] = useState(false);

  const langConfig = SUPPORTED_LANGUAGES[currentLang] || SUPPORTED_LANGUAGES['hi'];
  const stopRecognitionRef = useRef<(() => void) | null>(null);
  const stopMeteringRef = useRef<(() => void) | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (stopRecognitionRef.current) stopRecognitionRef.current();
      if (stopMeteringRef.current) stopMeteringRef.current();
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  const handleMicToggle = async () => {
    if (voiceState === 'listening') {
      stopRecordingAndProcess();
      return;
    }

    setVoiceState('listening');
    setLiveTranscript('');
    latestTranscriptRef.current = '';
    SpeechService.playChime('beep');

    await AudioRecorderService.startRecording();

    const meter = await SpeechService.initAudioMetering();
    if (meter) {
      stopMeteringRef.current = meter.stop;
      const updateMeter = () => {
        setAudioLevel(meter.getAudioLevel());
        animationFrameRef.current = requestAnimationFrame(updateMeter);
      };
      updateMeter();
    }

    const stopFn = SpeechService.startLiveRecognition(
      (transcript) => {
        const cleaned = transcript.trim();
        if (cleaned) {
          setLiveTranscript(cleaned);
          latestTranscriptRef.current = cleaned;
        }
      },
      (err) => console.warn('Speech fallback:', err),
      langConfig.speechRecognitionCode
    );

    stopRecognitionRef.current = stopFn;
  };

  const stopRecordingAndProcess = async (overrideText?: string) => {
    if (stopRecognitionRef.current) { 
      stopRecognitionRef.current(); 
      stopRecognitionRef.current = null; 
    }
    if (stopMeteringRef.current) { 
      stopMeteringRef.current(); 
      stopMeteringRef.current = null; 
    }
    if (animationFrameRef.current) { 
      cancelAnimationFrame(animationFrameRef.current); 
      animationFrameRef.current = null; 
    }

    const recordedAudioUrl = await AudioRecorderService.stopRecording();
    
    // Check overrideText first, then the latest ref, then the state
    const textToProcess = (overrideText || latestTranscriptRef.current || liveTranscript).trim();

    setVoiceState('processing');

    setTimeout(() => {
      setVoiceState('idle');
      if (textToProcess) {
        onVoiceCaptured(textToProcess, false, recordedAudioUrl);
      } else {
        // Fallback: if audio was recorded or user pressed mic but speech recognition had low confidence,
        // create a general municipal inquiry so the user is never stranded with an unresponsive button
        onVoiceCaptured('Roads, water, sanitation, and street municipal issue in locality', false, recordedAudioUrl);
      }
    }, 500);
  };

  const handleRunPreset = (preset: VoicePresetScenario) => {
    setSelectedPresetId(preset.id);
    setVoiceState('processing');
    SpeechService.playChime('beep');
    setTimeout(() => {
      setVoiceState('idle');
      setSelectedPresetId(null);
      onVoiceCaptured(preset.transcript, preset.isNoiseScenario, null);
    }, 750);
  };

  const isListening = voiceState === 'listening';
  const isAnalyzing = voiceState === 'processing' || isProcessing;

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto px-5 pt-6 pb-24 select-none">

      {/* ── Apple Clean Light Card Header with Blue Gradient Accent ─ */}
      <div className="w-full bg-[#FFFFFF] rounded-[24px] p-5 shadow-sm border border-[#E1EFFF] text-center mb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0F7FF] border border-[#BAE0FF] mb-2.5">
          <MapPin size={12} className="text-[#007AFF]" />
          <span className="text-[12px] font-bold text-[#004EA3]">
            {location ? (location.neighborhood || location.city) : 'Detecting your locality...'}
          </span>
        </div>

        <h2 className="text-[24px] font-bold text-[#000000] tracking-tight leading-tight">
          {isListening
            ? 'Listening to complaint...'
            : isAnalyzing
              ? 'Analyzing grievance...'
              : 'What would you like to report?'}
        </h2>
        
        <p className="text-[13px] text-[#3C3C43] mt-1.5 font-medium leading-relaxed max-w-xs mx-auto">
          {isListening
            ? 'Speak freely in Hindi, Kannada, Tamil, Telugu, or English'
            : isAnalyzing
              ? 'Extracting category, urgency, and municipal ward'
              : 'Tap the mic below and describe any issue in your locality'}
        </p>
      </div>

      {/* ── Apple Large Reactive Mic CTA with Layered Blue Tints ─ */}
      <div className="relative flex items-center justify-center my-4">
        
        {/* Soft Blue Ripple Wave Rings */}
        {isListening && (
          <>
            <span className="absolute w-48 h-48 rounded-full border-2 border-[#007AFF]/40 bg-[#007AFF]/5 animate-ping" style={{ animationDuration: '2.2s' }} />
            <span className="absolute w-60 h-60 rounded-full border border-[#007AFF]/20 animate-ping" style={{ animationDuration: '2.8s', animationDelay: '0.4s' }} />
          </>
        )}

        {/* Ambient Subtle Shadow Tints */}
        <div className={`absolute rounded-full blur-2xl transition-all duration-700 ${
          isListening
            ? 'w-48 h-48 bg-[#007AFF]/25 animate-pulse'
            : isAnalyzing
              ? 'w-44 h-44 bg-[#007AFF]/15 animate-pulse'
              : 'w-40 h-40 bg-[#007AFF]/10'
        }`} />

        <button
          onClick={handleMicToggle}
          disabled={isAnalyzing}
          aria-label={isListening ? 'Stop' : 'Tap to speak'}
          className={`relative z-10 w-36 h-36 rounded-full flex flex-col items-center justify-center gap-1.5 transition-all duration-200 ios-press ${
            isListening
              ? 'bg-[#FF3B30] text-white shadow-xl shadow-[#FF3B30]/35 border-4 border-white'
              : isAnalyzing
                ? 'bg-gradient-to-tr from-[#007AFF] to-[#38A7F6] text-white opacity-90 border-4 border-white'
                : 'bg-gradient-to-tr from-[#007AFF] via-[#0062CC] to-[#007AFF] hover:from-[#0062CC] hover:to-[#004EA3] text-white shadow-xl shadow-[#007AFF]/35 border-4 border-white'
          }`}
        >
          {isListening ? (
            <MicOff size={42} strokeWidth={2.2} />
          ) : isAnalyzing ? (
            <div className="w-9 h-9 border-[3px] border-white/40 border-t-white rounded-full animate-spin" />
          ) : (
            <Mic size={42} strokeWidth={2.2} />
          )}

          <span className="text-[12px] font-bold tracking-tight">
            {isListening ? 'Stop' : isAnalyzing ? 'Analyzing' : 'Tap to Speak'}
          </span>
        </button>
      </div>

      {/* ── Active Listening Waveform & Real-time Transcript ── */}
      {isListening && (
        <div className="w-full bg-[#FFFFFF] border border-[#BAE0FF] rounded-[22px] p-4 mb-6 shadow-sm animate-fade-in">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-[11px] font-bold text-[#007AFF] uppercase tracking-wider">
              Live Voice Feed
            </span>
            <span className="text-[11px] font-semibold text-[#34C759] bg-[#E8F9ED] px-2 py-0.5 rounded-full">
              Recording
            </span>
          </div>

          {/* Waveform Bars */}
          <div className="flex items-end justify-center gap-1.5 h-10 mb-3">
            {[...Array(20)].map((_, i) => {
              const h = Math.max(15, Math.min(100, (audioLevel * (1 + Math.sin(i * 0.8))) % 100));
              return (
                <div
                  key={i}
                  className="w-1.5 rounded-full bg-[#007AFF] transition-all duration-100"
                  style={{ height: `${h}%` }}
                />
              );
            })}
          </div>

          {liveTranscript ? (
            <p className="text-[14px] text-[#000000] font-semibold bg-[#F0F7FF] border border-[#BAE0FF] rounded-[14px] px-3.5 py-2.5 text-center leading-relaxed">
              &ldquo;{liveTranscript}&rdquo;
            </p>
          ) : (
            <p className="text-[13px] text-[#8E8E93] text-center font-medium">Listening for your complaint...</p>
          )}
        </div>
      )}

      {/* ── Quick Issue Chips (High Contrast Light Badges) ──── */}
      {!isListening && !isAnalyzing && (
        <div className="w-full mb-6">
          <div className="flex items-center justify-between mb-2.5 px-1">
            <span className="text-[11px] font-bold text-[#8E8E93] uppercase tracking-wider">
              Common Locality Issues
            </span>
            <span className="text-[11px] font-bold text-[#007AFF]">Any Language</span>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {CIVIC_CHIPS.map((chip, i) => {
              const Icon = chip.icon;
              return (
                <div
                  key={i}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-[12px] font-bold whitespace-nowrap shrink-0 shadow-sm ${chip.bg} ${chip.border}`}
                >
                  <Icon size={14} style={{ color: chip.color }} />
                  <span className="text-[#000000]">{chip.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Sample Scenarios (Collapsible Light Inset) ──────── */}
      {!isListening && !isAnalyzing && (
        <div className="w-full">
          <button
            onClick={() => setShowPresets(v => !v)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-[18px] bg-[#FFFFFF] border border-[#E5E5EA] text-[13px] font-bold text-[#3C3C43] hover:text-[#000000] ios-press transition shadow-sm"
          >
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-[#007AFF]" />
              <span>Test sample civic complaints</span>
            </div>
            {showPresets ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showPresets && (
            <div className="mt-2.5 space-y-2 animate-fade-in">
              {PRESET_SCENARIOS.map(preset => {
                const isSelected = selectedPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => handleRunPreset(preset)}
                    disabled={isAnalyzing}
                    className={`w-full text-left p-3.5 rounded-[18px] border flex items-start gap-3 transition ios-press shadow-sm ${
                      isSelected
                        ? 'bg-[#E1EFFF] border-[#007AFF]'
                        : 'bg-[#FFFFFF] border-[#E5E5EA] hover:bg-[#F0F7FF]'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-full bg-[#E1EFFF] text-[#007AFF] flex items-center justify-center shrink-0 mt-0.5">
                      <Play size={12} className="fill-current ml-0.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-bold text-[#000000] mb-0.5">{preset.title}</p>
                      <p className="text-[12px] text-[#3C3C43] line-clamp-1 italic">
                        &ldquo;{preset.transcript}&rdquo;
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
