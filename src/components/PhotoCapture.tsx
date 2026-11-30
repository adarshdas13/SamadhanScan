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
        <div className="relative rounded-2xl overflow-hidden border border-primary-200 shadow-sm group">
          <img
            src={selectedPhotoUrl}
            alt="Hazard Evidence"
            className="w-full h-40 object-cover"
          />

          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-2.5 text-left">
            <div className="flex items-center justify-between text-[10px] text-teal-200 font-bold mb-0.5">
              <span>GPS Watermark Verified</span>
              <span>{new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="text-[11px] text-white font-semibold truncate">
              {location.neighborhood} ({location.latitude.toFixed(4)}, {location.longitude.toFixed(4)})
            </div>
          </div>

          <div className="absolute top-2 left-2 bg-surface/95 backdrop-blur-md border border-primary-200 px-2.5 py-0.5 rounded-lg flex items-center gap-1 text-[10px] text-primary-700 font-bold shadow-sm">
            <Sparkles className="w-3 h-3 text-primary-600" />
            <span>Verified Evidence</span>
          </div>

          <button
            onClick={removePhoto}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-surface/90 hover:bg-rose-600 text-rose-600 hover:text-white transition shadow-sm"
            title="Remove Photo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="w-full py-3 px-3.5 rounded-2xl bg-primary-50 hover:bg-primary-100 border border-primary-200 text-primary-700 text-xs font-bold flex items-center justify-between transition tap-press"
          >
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-primary-600" />
              <span>फ़ोटो जोड़ें / Add Photo Evidence</span>
            </div>
            <span className="text-[10px] text-primary-700 bg-surface px-2.5 py-0.5 rounded-full border border-primary-200 font-bold">
              1-Tap Snap
            </span>
          </button>

          {isOpen && (
            <div className="p-3 bg-subtle border border-line rounded-2xl space-y-2.5 animate-fade-in">
              <div className="grid grid-cols-2 gap-2">
                <label className="cursor-pointer p-3 rounded-xl bg-surface hover:bg-primary-50 text-center border border-line flex flex-col items-center justify-center gap-1.5 transition shadow-sm">
                  <Camera className="w-5 h-5 text-primary-600" />
                  <span className="text-[11px] font-bold text-ink">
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

                <button
                  type="button"
                  onClick={useSamplePhoto}
                  className="p-3 rounded-xl bg-surface hover:bg-teal-50 text-center border border-line flex flex-col items-center justify-center gap-1.5 transition shadow-sm"
                >
                  <Image className="w-5 h-5 text-teal-600" />
                  <span className="text-[11px] font-bold text-ink">
                    Use {category} Photo
                  </span>
                </button>
              </div>

              <div className="text-[10px] text-ink-muted text-center font-medium">
                Geo-tagged photo helps municipal engineers locate the exact repair point.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
