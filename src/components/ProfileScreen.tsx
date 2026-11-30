import React from 'react';
import { Ticket } from '../types/index.ts';
import { User, Heart } from 'lucide-react';
import { SUPPORTED_LANGUAGES, SupportedLang } from '../services/languageService';

interface ProfileScreenProps {
  tickets: Ticket[];
  currentLang: SupportedLang | 'auto';
  onSelectLang: (lang: SupportedLang | 'auto') => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ tickets, currentLang, onSelectLang }) => {
  const totalReports = tickets.length;
  const resolvedCount = tickets.filter(t => t.status === 'Resolved').length;
  const pendingCount = tickets.filter(t => t.status !== 'Resolved').length;

  return (
    <div className="w-full max-w-md mx-auto px-5 pt-8 pb-28 space-y-6">
      <div className="flex flex-col items-center">
        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-primary-700 to-primary-500 flex items-center justify-center text-white mb-3 shadow-lg shadow-primary-600/25">
          <User size={38} strokeWidth={2.2} />
        </div>
        <h2 className="text-[20px] font-bold text-ink tracking-tight">Citizen Reporter</h2>
        <p className="text-[13px] text-ink-muted mt-0.5 font-medium">Mysuru Locality Council</p>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {[
          { label: 'Reports', value: totalReports, color: 'text-primary-600', bg: 'bg-primary-50', border: 'border-primary-200' },
          { label: 'Pending', value: pendingCount, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
          { label: 'Resolved', value: resolvedCount, color: 'text-teal-600', bg: 'bg-teal-50', border: 'border-teal-200' },
        ].map(stat => (
          <div key={stat.label} className={`rounded-2xl p-3 text-center border shadow-sm ${stat.bg} ${stat.border}`}>
            <p className={`text-[22px] font-bold ${stat.color} tracking-tight leading-tight`}>{stat.value}</p>
            <p className="text-[11px] text-ink-secondary font-semibold mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      <div>
        <p className="text-[12px] font-bold text-ink-muted uppercase tracking-wider mb-2 px-1">
          Spoken Language
        </p>
        <div className="bg-surface border border-line rounded-[20px] divide-y divide-subtle overflow-hidden shadow-sm">
          <button
            onClick={() => onSelectLang('auto')}
            className="w-full flex items-center justify-between px-4 py-3 text-left text-[14px] font-semibold text-ink tap-press hover:bg-primary-50"
          >
            <span>Auto-Detect Spoken Language</span>
            {currentLang === 'auto' && (
              <span className="text-[11px] text-primary-700 font-bold bg-primary-100 px-2.5 py-0.5 rounded-full">Active</span>
            )}
          </button>
          {Object.values(SUPPORTED_LANGUAGES).map(lang => (
            <button
              key={lang.code}
              onClick={() => onSelectLang(lang.code)}
              className="w-full flex items-center justify-between px-4 py-3 text-left text-[14px] font-semibold text-ink tap-press hover:bg-primary-50"
            >
              <span>{lang.nativeLabel}</span>
              {currentLang === lang.code && (
                <span className="text-[11px] text-primary-700 font-bold bg-primary-100 px-2.5 py-0.5 rounded-full">Selected</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-center gap-1.5 text-[12px] text-ink-muted pt-2 font-medium">
        <Heart size={12} className="text-rose-500 fill-current" />
        <span>Built for public civic empowerment</span>
      </div>
    </div>
  );
};
