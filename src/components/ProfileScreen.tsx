import React from 'react';
import { Ticket } from '../types/index.ts';
import { User, FileText, Globe, Smartphone, Heart, ShieldCheck } from 'lucide-react';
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

      {/* Apple Light Profile Header */}
      <div className="flex flex-col items-center">
        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#007AFF] to-[#38A7F6] flex items-center justify-center text-white mb-3 shadow-lg shadow-[#007AFF]/25">
          <User size={38} strokeWidth={2.2} />
        </div>
        <h2 className="text-[20px] font-bold text-[#000000] tracking-tight">Citizen Reporter</h2>
        <p className="text-[13px] text-[#64748B] mt-0.5 font-medium">Mysuru Locality Council</p>
      </div>

      {/* Stats Inset Card */}
      <div className="grid grid-cols-3 gap-2.5">
        {[
          { label: 'Reports', value: totalReports, color: 'text-[#007AFF]', bg: 'bg-[#F0F7FF]', border: 'border-[#BAE0FF]' },
          { label: 'Pending', value: pendingCount, color: 'text-[#FA8C16]', bg: 'bg-[#FFF7E6]', border: 'border-[#FFD591]' },
          { label: 'Resolved', value: resolvedCount, color: 'text-[#34C759]', bg: 'bg-[#F6FFED]', border: 'border-[#D9F7BE]' },
        ].map(stat => (
          <div key={stat.label} className={`rounded-[18px] p-3 text-center border shadow-sm ${stat.bg} ${stat.border}`}>
            <p className={`text-[22px] font-bold ${stat.color} tracking-tight leading-tight`}>{stat.value}</p>
            <p className="text-[11px] text-[#475569] font-semibold mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Language Inset Grouped Section */}
      <div>
        <p className="text-[12px] font-bold text-[#64748B] uppercase tracking-wider mb-2 px-1">
          Spoken Language
        </p>
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[20px] divide-y divide-[#F1F5F9] overflow-hidden shadow-sm">
          <button
            onClick={() => onSelectLang('auto')}
            className="w-full flex items-center justify-between px-4 py-3 text-left text-[14px] font-semibold text-[#000000] ios-press hover:bg-[#F0F7FF]"
          >
            <span>Auto-Detect Spoken Language</span>
            {currentLang === 'auto' && (
              <span className="text-[11px] text-[#007AFF] font-bold bg-[#E1EFFF] px-2 py-0.5 rounded-full">Active</span>
            )}
          </button>
          {Object.values(SUPPORTED_LANGUAGES).map(lang => (
            <button
              key={lang.code}
              onClick={() => onSelectLang(lang.code)}
              className="w-full flex items-center justify-between px-4 py-3 text-left text-[14px] font-semibold text-[#000000] ios-press hover:bg-[#F0F7FF]"
            >
              <span>{lang.nativeLabel}</span>
              {currentLang === lang.code && (
                <span className="text-[11px] text-[#007AFF] font-bold bg-[#E1EFFF] px-2 py-0.5 rounded-full">Selected</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-center gap-1.5 text-[12px] text-[#64748B] pt-2 font-medium">
        <Heart size={12} className="text-[#FF3B30] fill-current" />
        <span>Built for public civic empowerment</span>
      </div>
    </div>
  );
};
