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
  AlertTriangle,
  Store,
  Building2
} from 'lucide-react';
import { CivicCategory } from '../types/index.ts';
import { SpeechService } from '../services/speechService';

interface AmbiguityClarifierModalProps {
  isOpen: boolean;
  rawText: string;
  onSelectCategory: (category: CivicCategory) => void;
  onCancel: () => void;
}

const CLARIFICATION_OPTIONS: Array<{ category: CivicCategory; label: string; sub: string; icon: any; color: string }> = [
  { category: 'Roads & Infrastructure', label: 'सड़क / Roads', sub: 'Pothole, divider, footpath', icon: Construction, color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' },
  { category: 'Water Supply', label: 'पानी / Water', sub: 'Pipeline leak, supply issue', icon: Droplet, color: 'text-sky-400 bg-sky-500/10 border-sky-500/30' },
  { category: 'Stray Animals & Cattle', label: 'कुत्ते / Stray Dogs', sub: 'Dog bites, cattle menace', icon: Dog, color: 'text-rose-400 bg-rose-500/10 border-rose-500/30' },
  { category: 'Sewage & Open Drains', label: 'ड्रेनेज / Manhole', sub: 'Open gutter, overflowing drain', icon: AlertTriangle, color: 'text-purple-400 bg-purple-500/10 border-purple-500/30' },
  { category: 'Parks, Trees & Horticulture', label: 'पेड़ / Fallen Tree', sub: 'Fallen branch, park garden', icon: TreePine, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' },
  { category: 'Public Health & Mosquito Fogging', label: 'मच्छर / Fogging', sub: 'Dengue spray, public health', icon: Bug, color: 'text-teal-400 bg-teal-500/10 border-teal-500/30' },
  { category: 'Garbage & Sanitation', label: 'कचरा / Garbage', sub: 'Waste dump, foul odor', icon: Trash2, color: 'text-green-400 bg-green-500/10 border-green-500/30' },
  { category: 'Electricity & Streetlights', label: 'बिजली / Light', sub: 'Dark street, sparking wire', icon: Zap, color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30' },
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
      (transcript, isFinal) => {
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
      (err) => {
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="bg-civic-card border border-amber-500/40 rounded-3xl p-5 max-w-sm w-full shadow-2xl relative overflow-hidden my-auto">
        <div className="relative text-center">
          <div className="w-12 h-12 mx-auto mb-2 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/20">
            <HelpCircle className="w-6 h-6" />
          </div>

          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20 mb-1.5 inline-block">
            Department Clarification
          </span>

          <h3 className="text-base font-extrabold text-white mb-1 leading-snug">
            यह किस विभाग की समस्या है?
          </h3>
          <p className="text-xs text-slate-300 font-medium mb-3">
            Select the municipal department or speak your answer:
          </p>

          <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800 text-[11px] text-slate-400 mb-3 text-left">
            <span className="font-semibold text-slate-300">Aapka audio: </span>
            <span className="italic text-slate-400">&ldquo;{rawText}&rdquo;</span>
          </div>

          {/* Quick Voice Answer Button */}
          <button
            onClick={startVoiceClarification}
            className={`w-full mb-3 py-2.5 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition active:scale-95 ${
              isListeningForCorrection
                ? 'bg-brand-500 text-white border-brand-400 animate-pulse'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
          >
            <Mic className={`w-4 h-4 ${isListeningForCorrection ? 'animate-bounce text-white' : 'text-brand-400'}`} />
            <span>
              {isListeningForCorrection
                ? 'Listening... Bolen: "Kutte", "Sadak", "Paani", etc.'
                : 'Bolein / Speak Category'}
            </span>
          </button>

          {spokenCorrection && (
            <p className="text-xs text-brand-300 font-semibold mb-2">
              {spokenCorrection}
            </p>
          )}

          {/* Grid of All Municipal Departments */}
          <div className="grid grid-cols-2 gap-1.5 max-h-56 overflow-y-auto p-1 mb-3">
            {CLARIFICATION_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.category}
                  onClick={() => onSelectCategory(opt.category)}
                  className={`p-2.5 rounded-xl border text-left transition active:scale-95 hover:border-slate-500 ${opt.color}`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="text-xs font-bold text-white truncate">{opt.label}</span>
                  </div>
                  <div className="text-[9px] text-slate-400 truncate">{opt.sub}</div>
                </button>
              );
            })}
          </div>

          <div className="flex gap-2">
            <button
              onClick={playVoicePromptAgain}
              className="p-2 rounded-xl bg-slate-800 text-slate-300 border border-slate-700 text-xs font-semibold flex items-center justify-center gap-1"
            >
              <Volume2 className="w-3.5 h-3.5 text-brand-400" />
              <span>Suno</span>
            </button>

            <button
              onClick={onCancel}
              className="flex-1 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs font-semibold border border-slate-700"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
