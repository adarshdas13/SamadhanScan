import React from 'react';
import { Mic, ClipboardList, Map, User } from 'lucide-react';

export type NavTab = 'report' | 'cases' | 'map' | 'profile';

interface BottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  pendingCount?: number;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: React.FC<{ size?: number; className?: string }> }[] = [
  { id: 'report',  label: 'Report',   icon: Mic },
  { id: 'cases',   label: 'My Cases', icon: ClipboardList },
  { id: 'map',     label: 'Civic Map',icon: Map },
  { id: 'profile', label: 'Profile',  icon: User },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange, pendingCount = 0 }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 ios-light-nav safe-area-pb shadow-lg">
      <div className="max-w-md mx-auto flex items-center justify-around h-14 px-4">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          const showBadge = id === 'cases' && pendingCount > 0;
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className="flex-1 flex flex-col items-center justify-center gap-1 py-1 ios-press"
            >
              <div className="relative">
                <div className={`p-1 rounded-xl transition-all ${
                  isActive ? 'bg-[#E1EFFF]' : 'bg-transparent'
                }`}>
                  <Icon
                    size={20}
                    className={`transition-colors duration-150 ${
                      isActive ? 'text-[#007AFF]' : 'text-[#8E8E93]'
                    }`}
                  />
                </div>
                {showBadge && (
                  <span className="absolute -top-1 -right-1.5 min-w-[16px] h-4 bg-[#FF3B30] rounded-full text-[9px] font-bold text-white flex items-center justify-center px-1 shadow-sm">
                    {pendingCount > 9 ? '9+' : pendingCount}
                  </span>
                )}
              </div>

              <span className={`text-[10px] tracking-tight leading-none transition-colors duration-150 ${
                isActive ? 'text-[#007AFF] font-bold' : 'text-[#8E8E93] font-medium'
              }`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
