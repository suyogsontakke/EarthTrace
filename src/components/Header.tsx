/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Search, 
  MapPin, 
  Menu,
  X,
  BrainCircuit
} from 'lucide-react';
import Brand from './BrandMark';
import { PRESET_LOCATIONS } from '../lib/nasaPowerService';

interface HeaderProps {
  onToggleAi?: () => void;
  isMobileSidebarOpen?: boolean;
  onToggleMobileSidebar?: () => void;
  selectedLocation?: { name: string; lat: number; lon: number };
  onSelectLocation?: (loc: typeof PRESET_LOCATIONS[0]) => void;
}

export default function Header({ 
  onToggleAi, 
  isMobileSidebarOpen = false, 
  onToggleMobileSidebar, 
  selectedLocation 
}: HeaderProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date().toUTCString().slice(17, 22) + ' UTC');
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toUTCString().slice(17, 22) + ' UTC');
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    
    const match = PRESET_LOCATIONS.find(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.region.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (match) {
      navigate(`/dashboard?lat=${match.lat}&lon=${match.lon}&name=${encodeURIComponent(match.name)}`);
    } else {
      navigate(`/earth-explorer?q=${encodeURIComponent(searchTerm)}`);
    }
  };

  const activeLocName = selectedLocation?.name || 'Nagpur, India';
  const activeLocCoords = selectedLocation 
    ? `${selectedLocation.lat.toFixed(4)}°N, ${selectedLocation.lon.toFixed(4)}°E` 
    : '21.1458°N, 79.0882°E';

  return (
    <header className="h-14 w-full max-w-full min-w-0 bg-[#0B0D14] text-[#F0EBDD] flex items-center justify-between gap-3 px-4 sm:px-6 border-b border-[#1B1F28] shrink-0 relative z-40 select-none">

      {/* Menu and brand on small screens; the sidebar carries the brand on desktop */}
      <div className="flex items-center gap-2 shrink-0 lg:hidden">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          aria-expanded={isMobileSidebarOpen}
          aria-controls="mobile-navigation-sidebar"
          aria-label={isMobileSidebarOpen ? "Close navigation" : "Open navigation"}
          className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#A3A9B8] hover:text-[#F0EBDD] hover:bg-[#11141C] transition-colors cursor-pointer"
        >
          {isMobileSidebarOpen ? <X className="w-4 h-4" strokeWidth={1.5} /> : <Menu className="w-4 h-4" strokeWidth={1.5} />}
        </button>
        <Link to="/" aria-label="EarthTrace home" className="rounded-md">
          <Brand className="hidden sm:inline-flex" />
          <Brand compact className="sm:hidden" />
        </Link>
      </div>

      {/* Search */}
      <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-sm min-w-0">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A8296]" strokeWidth={1.5} />
        <input
          type="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search places"
          aria-label="Search places or regions"
          className="w-full min-w-0 h-9 bg-[#11141C] border border-[#1B1F28] rounded-lg pl-9 pr-3 text-sm text-[#F0EBDD] placeholder-[#7A8296] focus:outline-none focus:border-[#343A47] transition-colors"
        />
      </form>

      {/* Location, source clock, assistant */}
      <div className="flex items-center gap-4 shrink-0">
        <div className="hidden xl:flex items-center gap-2 text-sm">
          <MapPin className="w-4 h-4 text-[#7A8296]" strokeWidth={1.5} />
          <span className="text-[#F0EBDD]">{activeLocName}</span>
          <span className="font-mono text-xs text-[#7A8296]">{activeLocCoords}</span>
        </div>

        <div className="hidden md:flex items-center gap-2 text-xs" title="NASA POWER connection and current UTC time">
          <span className="w-1.5 h-1.5 rounded-full bg-[#4CC38A]" aria-hidden="true" />
          <span className="text-[#A3A9B8]">NASA POWER</span>
          <span className="font-mono text-[#7A8296]">{currentTime}</span>
        </div>

        <button
          onClick={() => {
            if (onToggleAi) {
              onToggleAi();
            } else {
              navigate('/ai-insights');
            }
          }}
          className="h-9 inline-flex items-center gap-2 px-3 bg-[#11141C] hover:bg-[#1A1E28] border border-[#252A35] text-[#F0EBDD] rounded-lg text-sm transition-colors cursor-pointer"
          title="Open AI analysis"
        >
          <BrainCircuit className="w-4 h-4 text-[#A3A9B8]" strokeWidth={1.5} />
          <span className="hidden sm:inline">AI analysis</span>
        </button>
      </div>

    </header>
  );
}
