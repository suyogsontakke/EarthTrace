/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Globe, 
  Layers, 
  Search, 
  Radar,
  ShieldAlert,
  BrainCircuit, 
  FileText, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  Orbit,
  Users,
  X
} from 'lucide-react';
import { clsx } from 'clsx';
import Brand from './BrandMark';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function Sidebar({ isOpen, setIsOpen, isMobileOpen, onCloseMobile }: SidebarProps) {
  const expanded = isOpen || Boolean(isMobileOpen);

  const groups = [
    {
      label: 'Monitor',
      links: [
        { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
        { name: '3D Observatory', path: '/observatory', icon: Orbit },
        { name: 'Earth Explorer', path: '/earth-explorer', icon: Globe },
        { name: 'Environmental layers', path: '/variable-explorer', icon: Layers },
        { name: 'Global Disaster Watch', path: '/disaster-watch', icon: ShieldAlert },
      ],
    },
    {
      label: 'Analyse',
      links: [
        { name: 'Trend Detective', path: '/trend-detective', icon: Search },
        { name: '72-Hour Blindspot', path: '/blindspot', icon: Radar },
        { name: 'AI Intelligence', path: '/ai-insights', icon: BrainCircuit },
        { name: 'Reports', path: '/reports', icon: FileText },
      ],
    },
    {
      label: 'Project',
      links: [
        { name: 'Members', path: '/members', icon: Users },
        { name: 'Settings', path: '/about', icon: Settings },
      ],
    },
  ];

  const dataSources = ['NASA POWER', 'NASA FIRMS', 'GDACS', 'EM-DAT'];

  return (
    <aside
      className={clsx(
        "h-full bg-[#0B0D14] text-[#A3A9B8] flex flex-col border-r border-[#1B1F28] shrink-0 select-none z-30 relative",
        expanded ? "w-60" : "w-16"
      )}
    >
      {/* Brand */}
      <div className={clsx("flex items-center h-14 border-b border-[#1B1F28] shrink-0", expanded ? "justify-between px-4" : "justify-center px-2")}>
        <NavLink to="/" onClick={() => onCloseMobile?.()} className="flex items-center min-w-0 rounded-md" aria-label="EarthTrace home">
          <Brand compact={!expanded} />
        </NavLink>
        {expanded && (
          <div className="flex items-center">
            {isMobileOpen && onCloseMobile && (
              <button
                onClick={onCloseMobile}
                className="lg:hidden w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#7A8296] hover:text-[#F0EBDD] hover:bg-[#11141C] transition-colors cursor-pointer"
                aria-label="Close navigation"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            )}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="hidden lg:inline-flex w-8 h-8 items-center justify-center rounded-lg text-[#7A8296] hover:text-[#F0EBDD] hover:bg-[#11141C] transition-colors cursor-pointer"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        )}
      </div>

      {!expanded && (
        <button
          onClick={() => setIsOpen(true)}
          className="hidden lg:inline-flex mx-auto mt-2 w-8 h-8 items-center justify-center rounded-lg text-[#7A8296] hover:text-[#F0EBDD] hover:bg-[#11141C] transition-colors cursor-pointer"
          aria-label="Expand sidebar"
          title="Expand sidebar"
        >
          <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
        </button>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 pt-2 pb-4 overflow-y-auto">
        {groups.map((group) => (
          <div key={group.label} className="pt-4 first:pt-2">
            {expanded ? (
              <div className="px-2 pb-2 text-xs text-[#7A8296]">{group.label}</div>
            ) : (
              <div className="mx-auto mb-2 h-px w-6 bg-[#1B1F28]" />
            )}
            <div className="flex flex-col gap-0.5">
              {group.links.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={() => onCloseMobile?.()}
                  title={!expanded ? link.name : undefined}
                  className={({ isActive }) =>
                    clsx(
                      "flex items-center gap-2.5 h-9 rounded-lg text-sm transition-colors group relative",
                      expanded ? "px-2" : "justify-center",
                      isActive
                        ? "bg-[#151922] text-[#F0EBDD] shadow-[inset_0_1px_0_rgba(240,235,221,0.06)]"
                        : "text-[#A3A9B8] hover:bg-[#11141C] hover:text-[#F0EBDD]"
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <link.icon
                        className={clsx("w-4 h-4 shrink-0", isActive ? "text-[#A6B7D4]" : "text-[#7A8296] group-hover:text-[#A3A9B8]")}
                        strokeWidth={1.5}
                      />
                      {expanded && <span className="truncate">{link.name}</span>}
                      {!expanded && (
                        <span className="absolute left-full ml-2 px-2 py-1 bg-[#151922] text-[#F0EBDD] text-xs rounded-md border border-[#252A35] whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                          {link.name}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Data sources */}
      <div className="border-t border-[#1B1F28] px-5 py-4 shrink-0">
        {expanded ? (
          <>
            <div className="text-xs text-[#7A8296] pb-2">Data sources</div>
            <ul className="flex flex-col gap-1.5">
              {dataSources.map((name) => (
                <li key={name} className="flex items-center gap-2 text-xs text-[#A3A9B8]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4CC38A] shrink-0" aria-hidden="true" />
                  <span className="truncate">{name}</span>
                </li>
              ))}
            </ul>
            <div className="pt-4 text-[11px] font-mono text-[#7A8296]">NASA Space Apps 2026 · Team 404 Err</div>
          </>
        ) : (
          <div className="flex justify-center" title="Data sources connected">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4CC38A]" />
          </div>
        )}
      </div>
    </aside>
  );
}
