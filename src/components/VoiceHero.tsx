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
  { name: 'Pothole & Roads', icon: Construction, color: '#D97706', bg: 'bg-amber-50', border: 'border-amber-200' },
  { name: 'Water Pipe Leak', icon: Droplet, color: '#4F46E5', bg: 'bg-primary-50', border: 'border-primary-200' },
  { name: 'Stray Dog Menace', icon: Dog, color: '#E11D48', bg: 'bg-rose-50', border: 'border-rose-200' },
  { name: 'Fallen Tree Branch', icon: TreePine, color: '#0D9488', bg: 'bg-teal-50', border: 'border-teal-200' },
  { name: 'Open Drain / Manhole', icon: AlertTriangle, color: '#7C3AED', bg: 'bg-violet-50', border: 'border-violet-200' },
  { name: 'Garbage Dump', icon: Trash2, color: '#059669', bg: 'bg-emerald-50', border: 'border-emerald-200' },
  { name: 'Streetlight & Wire', icon: Zap, color: '#CA8A04', bg: 'bg-yellow-50', border: 'border-yellow-200' },
  { name: 'Mosquito Fogging', icon: Bug, color: '#4338CA', bg: 'bg-indigo-50', border: 'border-indigo-200' },
  { name: 'Footpath Block', icon: Store, color: '#EA580C', bg: 'bg-orange-50', border: 'border-orange-200' },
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
    const textToProcess = (overrideText || latestTranscriptRef.current || liveTranscript).trim();

    setVoiceState('processing');

    setTimeout(() => {
      setVoiceState('idle');
      if (textToProcess) {
        onVoiceCaptured(textToProcess, false, recordedAudioUrl);
      } else {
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

      {/* Hero Header Card */}
      <div className="w-full bg-surface rounded-3xl p-5 shadow-sm border border-line text-center mb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 border border-primary-200 mb-2.5">
          <MapPin size={12} className="text-primary-600" />
          <span className="text-[12px] font-bold text-primary-700">
            {location ? (location.neighborhood || location.city) : 'Detecting your locality...'}
          </span>
        </div>

        <h2 className="text-[24px] font-extrabold text-ink tracking-tight leading-tight">
          {isListening
            ? 'Listening to complaint...'
            : isAnalyzing
              ? 'Analyzing grievance...'
              : 'What would you like to report?'}
        </h2>

        <p className="text-[13px] text-ink-secondary mt-1.5 font-medium leading-relaxed max-w-xs mx-auto">
          {isListening
            ? 'Speak freely in Hindi, Kannada, Tamil, Telugu, or English'
            : isAnalyzing
              ? 'Extracting category, urgency, and municipal ward'
              : 'Tap the mic below and describe any issue in your locality'}
        </p>
      </div>

      {/* Centered Microphone Button */}
      <div className="relative flex items-center justify-center my-4">
        {isListening && (
          <>
            <span className="absolute w-48 h-48 rounded-full border-2 border-primary-500/40 bg-primary-500/5 animate-ping" style={{ animationDuration: '2.2s' }} />
            <span className="absolute w-60 h-60 rounded-full border border-primary-500/20 animate-ping" style={{ animationDuration: '2.8s', animationDelay: '0.4s' }} />
          </>
        )}

        <div className={`absolute rounded-full blur-2xl transition-all duration-700 ${
          isListening
            ? 'w-48 h-48 bg-primary-500/25 animate-pulse'
            : isAnalyzing
              ? 'w-44 h-44 bg-primary-500/15 animate-pulse'
              : 'w-40 h-40 bg-primary-500/10'
        }`} />

        <button
          onClick={handleMicToggle}
          disabled={isAnalyzing}
          aria-label={isListening ? 'Stop' : 'Tap to speak'}
          className={`relative z-10 w-36 h-36 rounded-full flex flex-col items-center justify-center gap-1.5 transition-all duration-200 tap-press ${
            isListening
              ? 'bg-rose-600 text-white shadow-xl shadow-rose-600/30 border-4 border-surface'
              : isAnalyzing
                ? 'bg-gradient-to-tr from-primary-600 to-primary-500 text-white opacity-90 border-4 border-surface'
                : 'bg-gradient-to-tr from-primary-700 via-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 text-white shadow-xl shadow-primary-600/30 border-4 border-surface'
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

      {/* Live Waveform & Transcript */}
      {isListening && (
        <div className="w-full bg-surface border border-primary-200 rounded-[22px] p-4 mb-6 shadow-sm animate-fade-in">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-[11px] font-bold text-primary-600 uppercase tracking-wider">
              Live Voice Feed
            </span>
            <span className="text-[11px] font-semibold text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-full">
              Recording
            </span>
          </div>

          <div className="flex items-end justify-center gap-1.5 h-10 mb-3">
            {[...Array(20)].map((_, i) => {
              const h = Math.max(15, Math.min(100, (audioLevel * (1 + Math.sin(i * 0.8))) % 100));
              return (
                <div
                  key={i}
                  className="w-1.5 rounded-full bg-primary-600 transition-all duration-100"
                  style={{ height: `${h}%` }}
                />
              );
            })}
          </div>

          {liveTranscript ? (
            <p className="text-[14px] text-ink font-semibold bg-primary-50 border border-primary-200 rounded-2xl px-3.5 py-2.5 text-center leading-relaxed">
              &ldquo;{liveTranscript}&rdquo;
            </p>
          ) : (
            <p className="text-[13px] text-ink-muted text-center font-medium">Listening for your complaint...</p>
          )}
        </div>
      )}

      {/* Quick Issue Chips */}
      {!isListening && !isAnalyzing && (
        <div className="w-full mb-6">
          <div className="flex items-center justify-between mb-2.5 px-1">
            <span className="text-[11px] font-bold text-ink-muted uppercase tracking-wider">
              Common Locality Issues
            </span>
            <span className="text-[11px] font-bold text-primary-600">Any Language</span>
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
                  <span className="text-ink">{chip.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sample Scenarios */}
      {!isListening && !isAnalyzing && (
        <div className="w-full">
          <button
            onClick={() => setShowPresets(v => !v)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-surface border border-line text-[13px] font-bold text-ink-secondary hover:text-ink tap-press transition shadow-sm"
          >
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-primary-600" />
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
                    className={`w-full text-left p-3.5 rounded-2xl border flex items-start gap-3 transition tap-press shadow-sm ${
                      isSelected
                        ? 'bg-primary-50 border-primary-500'
                        : 'bg-surface border-line hover:bg-primary-50/50'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center shrink-0 mt-0.5">
                      <Play size={12} className="fill-current ml-0.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-bold text-ink mb-0.5">{preset.title}</p>
                      <p className="text-[12px] text-ink-secondary line-clamp-1 italic">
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
