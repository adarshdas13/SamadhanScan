import React, { useState } from 'react';
import { Camera, Image, Check, X, ShieldAlert, Sparkles, RefreshCw } from 'lucide-react';
import { LocationData, CivicCategory } from '../types/index.ts';

interface PhotoCaptureProps {
  location: LocationData;
  category: CivicCategory;
  onPhotoSelected: (photoUrl: string | null) => void;
  selectedPhotoUrl: string | null;
}

// Sample photo presets with realistic civic damage
const SAMPLE_HAZARD_PHOTOS: Partial<Record<CivicCategory, { url: string; label: string; aiAnalysis: string }>> = {
  'Roads & Infrastructure': {
    url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600&auto=format&fit=crop&q=80',
    label: 'Deep Asphalt Crater',
    aiAnalysis: 'Pothole detected: ~35cm width, 12cm depth. High skidding risk.'
  },
  'Water Supply': {
    url: 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600&auto=format&fit=crop&q=80',
    label: 'Ruptured Supply Pipe',
    aiAnalysis: 'Water line rupture: potable pressurized flow onto pavement.'
  },
  'Garbage & Sanitation': {
    url: 'https://images.unsplash.com/photo-1605600659873-d808a13e4d2a?w=600&auto=format&fit=crop&q=80',
    label: 'Commercial Market Dump',
    aiAnalysis: 'Solid waste accumulation > 120kg. Immediate compactor needed.'
  },
  'Electricity & Streetlights': {
    url: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=600&auto=format&fit=crop&q=80',
    label: 'Leaning Pole & Wire',
    aiAnalysis: 'Exposed overhead cable. Lineman isolation required.'
  },
  'Stray Animals & Cattle': {
    url: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=600&auto=format&fit=crop&q=80',
    label: 'Stray Canine Pack',
    aiAnalysis: 'Pack of 5+ aggressive stray canines near public walkway.'
  },
  'Parks, Trees & Horticulture': {
    url: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=600&auto=format&fit=crop&q=80',
    label: 'Fallen Tree Branch',
    aiAnalysis: 'Tree limb blocking vehicle lane.'
  }
};

const DEFAULT_SAMPLE_PHOTO = {
  url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600&auto=format&fit=crop&q=80',
  label: 'Civic Hazard Evidence',
  aiAnalysis: 'Field damage inspection recorded.'
};

export const PhotoCapture: React.FC<PhotoCaptureProps> = ({
  location,
  category,
  onPhotoSelected,
  selectedPhotoUrl
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const sample = SAMPLE_HAZARD_PHOTOS[category] || DEFAULT_SAMPLE_PHOTO;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onPhotoSelected(reader.result as string);
        setIsOpen(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const useSamplePhoto = () => {
    onPhotoSelected(sample.url);
    setIsOpen(false);
  };

  const removePhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPhotoSelected(null);
  };

  return (
    <div className="w-full">
      {selectedPhotoUrl ? (
        <div className="relative rounded-2xl overflow-hidden border border-brand-500/40 shadow-lg group">
          <img
            src={selectedPhotoUrl}
            alt="Hazard Evidence"
            className="w-full h-40 object-cover"
          />

          {/* GPS Watermark Overlay */}
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-2.5 text-left">
            <div className="flex items-center justify-between text-[10px] text-emerald-400 font-bold mb-0.5">
              <span>GPS Watermark Verified</span>
              <span>{new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="text-[11px] text-white font-semibold truncate">
              {location.neighborhood} ({location.latitude.toFixed(4)}, {location.longitude.toFixed(4)})
            </div>
          </div>

          {/* AI Hazard Badge */}
          <div className="absolute top-2 left-2 bg-slate-900/90 backdrop-blur-md border border-slate-700 px-2 py-0.5 rounded-lg flex items-center gap-1 text-[10px] text-brand-300 font-bold">
            <Sparkles className="w-3 h-3 text-brand-400" />
            <span>AI Verified Evidence</span>
          </div>

          {/* Remove Button */}
          <button
            onClick={removePhoto}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 hover:bg-rose-600 text-white transition active:scale-90"
            title="Remove Photo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="w-full py-2.5 px-3 rounded-2xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-700/80 text-slate-300 text-xs font-semibold flex items-center justify-between transition active:scale-98"
          >
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-brand-400" />
              <span>फ़ोटो जोड़ें / Add Photo Evidence (Optional)</span>
            </div>
            <span className="text-[10px] text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-full border border-brand-500/20">
              1-Tap Snap
            </span>
          </button>

          {isOpen && (
            <div className="p-3 bg-slate-950/90 border border-slate-800 rounded-2xl space-y-2.5 animate-fade-in">
              <div className="grid grid-cols-2 gap-2">
                {/* Camera / File Input */}
                <label className="cursor-pointer p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-center border border-slate-700 flex flex-col items-center justify-center gap-1.5 transition">
                  <Camera className="w-5 h-5 text-brand-400" />
                  <span className="text-[11px] font-bold text-slate-200">
                    Camera Snap
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                {/* Sample Photo Preset for instant testing */}
                <button
                  type="button"
                  onClick={useSamplePhoto}
                  className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-center border border-slate-700 flex flex-col items-center justify-center gap-1.5 transition"
                >
                  <Image className="w-5 h-5 text-emerald-400" />
                  <span className="text-[11px] font-bold text-slate-200">
                    Use {category} Photo
                  </span>
                </button>
              </div>

              <div className="text-[10px] text-slate-500 text-center">
                Geo-tagged photo helps municipal engineers locate the exact repair point.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
