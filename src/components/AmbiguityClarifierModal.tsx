import React, { useEffect, useState } from 'react';
import {
  HelpCircle,
  Droplet,
  Construction,
  Trash2,
  Zap,
  Mic,
  Volume2,
  Dog,
  TreePine,
  Bug,
  AlertTriangle
} from 'lucide-react';
import { CivicCategory } from '../types/index.ts';
import { SpeechService } from '../services/speechService';

interface AmbiguityClarifierModalProps {
  isOpen: boolean;
  rawText: string;
  onSelectCategory: (category: CivicCategory) => void;
  onCancel: () => void;
}

const CLARIFICATION_OPTIONS: Array<{
  category: CivicCategory;
  label: string;
  sub: string;
  icon: any;
  cardClass: string;
  iconColor: string;
}> = [
  { category: 'Roads & Infrastructure', label: 'सड़क / Roads', sub: 'Pothole, divider, footpath', icon: Construction, cardClass: 'bg-amber-50 border-amber-200 hover:border-amber-400', iconColor: '#D97706' },
  { category: 'Water Supply', label: 'पानी / Water', sub: 'Pipeline leak, supply issue', icon: Droplet, cardClass: 'bg-primary-50 border-primary-200 hover:border-primary-500', iconColor: '#4F46E5' },
  { category: 'Stray Animals & Cattle', label: 'कुत्ते / Stray Dogs', sub: 'Dog bites, cattle menace', icon: Dog, cardClass: 'bg-rose-50 border-rose-200 hover:border-rose-400', iconColor: '#E11D48' },
  { category: 'Sewage & Open Drains', label: 'ड्रेनेज / Manhole', sub: 'Open gutter, overflowing drain', icon: AlertTriangle, cardClass: 'bg-violet-50 border-violet-200 hover:border-violet-400', iconColor: '#7C3AED' },
  { category: 'Parks, Trees & Horticulture', label: 'पेड़ / Fallen Tree', sub: 'Fallen branch, park garden', icon: TreePine, cardClass: 'bg-teal-50 border-teal-200 hover:border-teal-500', iconColor: '#0D9488' },
  { category: 'Public Health & Mosquito Fogging', label: 'मच्छर / Fogging', sub: 'Dengue spray, public health', icon: Bug, cardClass: 'bg-indigo-50 border-indigo-200 hover:border-indigo-400', iconColor: '#4338CA' },
  { category: 'Garbage & Sanitation', label: 'कचरा / Garbage', sub: 'Waste dump, foul odor', icon: Trash2, cardClass: 'bg-emerald-50 border-emerald-200 hover:border-emerald-400', iconColor: '#059669' },
  { category: 'Electricity & Streetlights', label: 'बिजली / Light', sub: 'Dark street, sparking wire', icon: Zap, cardClass: 'bg-yellow-50 border-yellow-200 hover:border-yellow-400', iconColor: '#CA8A04' },
];

export const AmbiguityClarifierModal: React.FC<AmbiguityClarifierModalProps> = ({
  isOpen,
  rawText,
  onSelectCategory,
  onCancel
}) => {
  const [isListeningForCorrection, setIsListeningForCorrection] = useState(false);
  const [spokenCorrection, setSpokenCorrection] = useState('');

  useEffect(() => {
    if (isOpen) {
      SpeechService.playChime('alert');
      SpeechService.speak(
        'यह किस विभाग की समस्या है? कृपया अपना विषय चुनें या बोलकर बताएं।',
        undefined,
        'hi-IN'
      );
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const playVoicePromptAgain = () => {
    SpeechService.speak(
      'यह किस प्रकार की समस्या है? कृपया बताएं।',
      undefined,
      'hi-IN'
    );
  };

  const startVoiceClarification = () => {
    setIsListeningForCorrection(true);
    setSpokenCorrection('Listening for your choice...');
    SpeechService.playChime('beep');

    const stopFn = SpeechService.startLiveRecognition(
      (transcript) => {
        setSpokenCorrection(transcript);
        const t = transcript.toLowerCase();

        if (t.includes('kutta') || t.includes('dog') || t.includes('animal') || t.includes('naayi')) {
          stopFn();
          setIsListeningForCorrection(false);
          SpeechService.playChime('success');
          onSelectCategory('Stray Animals & Cattle');
        } else if (t.includes('ped') || t.includes('tree') || t.includes('mara')) {
          stopFn();
          setIsListeningForCorrection(false);
          SpeechService.playChime('success');
          onSelectCategory('Parks, Trees & Horticulture');
        } else if (t.includes('drain') || t.includes('manhole') || t.includes('nala') || t.includes('gutter')) {
          stopFn();
          setIsListeningForCorrection(false);
          SpeechService.playChime('success');
          onSelectCategory('Sewage & Open Drains');
        } else if (t.includes('paani') || t.includes('water') || t.includes('pipe') || t.includes('neeru')) {
          stopFn();
          setIsListeningForCorrection(false);
          SpeechService.playChime('success');
          onSelectCategory('Water Supply');
        } else if (t.includes('sadak') || t.includes('road') || t.includes('pothole') || t.includes('gadda')) {
          stopFn();
          setIsListeningForCorrection(false);
          SpeechService.playChime('success');
          onSelectCategory('Roads & Infrastructure');
        } else if (t.includes('machhar') || t.includes('fogging') || t.includes('dengue')) {
          stopFn();
          setIsListeningForCorrection(false);
          SpeechService.playChime('success');
          onSelectCategory('Public Health & Mosquito Fogging');
        } else if (t.includes('kachra') || t.includes('garbage') || t.includes('safai')) {
          stopFn();
          setIsListeningForCorrection(false);
          SpeechService.playChime('success');
          onSelectCategory('Garbage & Sanitation');
        } else if (t.includes('bijli') || t.includes('light') || t.includes('wire')) {
          stopFn();
          setIsListeningForCorrection(false);
          SpeechService.playChime('success');
          onSelectCategory('Electricity & Streetlights');
        }
      },
      () => {
        setIsListeningForCorrection(false);
        setSpokenCorrection('');
      },
      'hi-IN'
    );

    setTimeout(() => {
      setIsListeningForCorrection(false);
    }, 7000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-surface border border-line rounded-3xl p-5 max-w-sm w-full shadow-2xl relative overflow-hidden my-auto">
        <div className="relative text-center">
          <div className="w-12 h-12 mx-auto mb-2.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shadow-sm">
            <HelpCircle className="w-6 h-6" />
          </div>

          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 mb-1.5 inline-block">
            Department Clarification
          </span>

          <h3 className="text-[17px] font-bold text-ink mb-1 leading-snug">
            यह किस विभाग की समस्या है?
          </h3>
          <p className="text-xs text-ink-secondary font-medium mb-3">
            Select the municipal department or speak your answer:
          </p>

          <div className="bg-subtle p-2.5 rounded-2xl border border-line text-[11px] text-ink-secondary mb-3 text-left">
            <span className="font-bold text-primary-700">Aapka audio: </span>
            <span className="italic text-ink-muted">&ldquo;{rawText}&rdquo;</span>
          </div>

          <button
            onClick={startVoiceClarification}
            className={`w-full mb-3 py-2.5 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition tap-press ${
              isListeningForCorrection
                ? 'bg-primary-600 text-white border-primary-700 animate-pulse shadow-md shadow-primary-600/25'
                : 'bg-primary-50 hover:bg-primary-100 text-primary-700 border-primary-200'
            }`}
          >
            <Mic className={`w-4 h-4 ${isListeningForCorrection ? 'animate-bounce text-white' : 'text-primary-600'}`} />
            <span>
              {isListeningForCorrection
                ? 'Listening... Bolen: "Kutte", "Sadak", "Paani", etc.'
                : 'Bolein / Speak Category'}
            </span>
          </button>

          {spokenCorrection && (
            <p className="text-xs text-primary-600 font-semibold mb-2">
              {spokenCorrection}
            </p>
          )}

          <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto p-0.5 mb-3">
            {CLARIFICATION_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.category}
                  onClick={() => onSelectCategory(opt.category)}
                  className={`p-2.5 rounded-2xl border text-left transition tap-press shadow-sm ${opt.cardClass}`}
                >
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <Icon className="w-4 h-4 shrink-0" style={{ color: opt.iconColor }} />
                    <span className="text-xs font-bold text-ink truncate">{opt.label}</span>
                  </div>
                  <div className="text-[10px] text-ink-secondary truncate font-medium">{opt.sub}</div>
                </button>
              );
            })}
          </div>

          <div className="flex gap-2">
            <button
              onClick={playVoicePromptAgain}
              className="px-3.5 py-2.5 rounded-2xl bg-primary-50 hover:bg-primary-100 text-primary-700 border border-primary-200 text-xs font-bold flex items-center justify-center gap-1.5 tap-press"
            >
              <Volume2 className="w-3.5 h-3.5 text-primary-600" />
              <span>Suno</span>
            </button>

            <button
              onClick={onCancel}
              className="flex-1 py-2.5 rounded-2xl bg-subtle hover:bg-line text-ink-secondary text-xs font-bold border border-line tap-press"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
