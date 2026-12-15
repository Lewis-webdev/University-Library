import {
  Bookmark,
  BookOpen,
  Building2,
  Camera,
  HelpCircle,
  Search,
  X,
} from 'lucide-react';
import { CURRENT_ARCHIVE_YEAR } from '../types/library';

export type SidebarSection = 'catalog' | 'units' | 'schools' | 'study' | 'maintenance' | 'guide';

interface SidebarProps {
  open: boolean;
  activeSection: SidebarSection;
  bookmarkCount: number;
  onClose: () => void;
  onSelectSection: (section: SidebarSection) => void;
}

export function Sidebar({
  open,
  activeSection,
  bookmarkCount,
  onClose,
  onSelectSection,
}: SidebarProps) {
  const navItems: Array<{
    id: SidebarSection;
    label: string;
    icon: typeof Search;
    suffix?: string;
  }> = [
    { id: 'catalog', label: 'Search Past Papers', icon: Search },
    { id: 'units', label: 'Current Units (COMP / PHYS)', icon: BookOpen },
    { id: 'schools', label: 'UoE Schools', icon: Building2 },
    {
      id: 'study',
      label: 'Study Folder',
      icon: Bookmark,
      suffix: bookmarkCount > 0 ? `(${bookmarkCount})` : undefined,
    },
    { id: 'maintenance', label: 'Maintenance', icon: Camera },
    { id: 'guide', label: 'Exam Guide', icon: HelpCircle },
  ];

  const renderContent = () => (
    <div className="flex flex-col h-full bg-[#9B7E32] text-white select-none">
      <div className="h-16 bg-white border-b border-r border-slate-200 px-4 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <svg
            width="34"
            height="34"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M18 4C19.9 7.1 21.3 9.4 21.3 11.4C21.3 13.3 19.8 14.8 18 14.8C16.2 14.8 14.7 13.3 14.7 11.4C14.7 9.4 16.1 7.1 18 4Z"
              fill="#6B2D24"
            />
            <path
              d="M6 16.5C10.5 16.5 14.5 18.1 18 21C21.5 18.1 25.5 16.5 30 16.5V29C25.5 29 21.5 30.2 18 32.5C14.5 30.2 10.5 29 6 29V16.5Z"
              stroke="#9B7E32"
              strokeWidth="2.2"
              strokeLinejoin="round"
              fill="#FAF7EE"
            />
            <path d="M18 21V32.5" stroke="#9B7E32" strokeWidth="2" />
          </svg>
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-[#6B2D24] leading-tight truncate">
              University of Eldoret
            </p>
            <p className="text-[10px] font-medium uppercase tracking-wider text-[#9B7E32] truncate">
              Flame of Knowledge
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation sidebar"
          className="lg:hidden p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav aria-label="University of Eldoret Library Navigation" className="flex-1 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onClose();
              }}
              className={`w-full flex items-center justify-between gap-3 px-5 py-3 text-sm font-medium transition-colors text-left cursor-pointer ${
                isActive
                  ? 'bg-[#6B2D24] text-white'
                  : 'text-white/95 hover:bg-[#866C29] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.suffix && (
                <span className="text-xs font-mono tabular-nums text-amber-100 shrink-0">
                  {item.suffix}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="px-5 py-4 border-t border-white/15 text-[11px] text-amber-50/90 leading-relaxed">
        <p>© {CURRENT_ARCHIVE_YEAR} · University of Eldoret Library</p>
        <p className="text-amber-100/75 mt-0.5">Past Papers Archive (2020–{CURRENT_ARCHIVE_YEAR})</p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="no-print hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {renderContent()}
      </aside>

      {open && (
        <div
          className="no-print fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation drawer"
        >
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-xl">
            {renderContent()}
          </aside>
        </div>
      )}
    </>
  );
}
