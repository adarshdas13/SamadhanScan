import React from 'react';
import { Mic, ClipboardList, Map, User } from 'lucide-react';

export type NavTab = 'report' | 'cases' | 'map' | 'profile';

interface BottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  pendingCount?: number;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: React.FC<{ size?: number; className?: string }> }[] = [
  { id: 'report',  label: 'Report',    icon: Mic },
  { id: 'cases',   label: 'My Cases',  icon: ClipboardList },
  { id: 'map',     label: 'Civic Map', icon: Map },
  { id: 'profile', label: 'Profile',   icon: User },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange, pendingCount = 0 }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 frosted-bar border-t border-line safe-area-pb shadow-sm">
      <div className="max-w-md mx-auto flex items-center justify-around h-14 px-4">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          const showBadge = id === 'cases' && pendingCount > 0;
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className="flex-1 flex flex-col items-center justify-center gap-1 py-1 tap-press"
            >
              <div className="relative">
                <div className={`px-3 py-1 rounded-full transition-colors ${
                  isActive ? 'bg-primary-100' : 'bg-transparent'
                }`}>
                  <Icon
                    size={19}
                    className={`transition-colors duration-150 ${
                      isActive ? 'text-primary-600' : 'text-ink-muted'
                    }`}
                  />
                </div>
                {showBadge && (
                  <span className="absolute -top-0.5 right-0.5 min-w-[16px] h-4 bg-rose-600 rounded-full text-[9px] font-bold text-white flex items-center justify-center px-1 shadow-sm">
                    {pendingCount > 9 ? '9+' : pendingCount}
                  </span>
                )}
              </div>

              <span className={`text-[10px] tracking-tight leading-none transition-colors duration-150 ${
                isActive ? 'text-primary-700 font-bold' : 'text-ink-muted font-medium'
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
