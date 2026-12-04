import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Globe, 
  Search, 
  BrainCircuit, 
  ArrowRight, 
  Database, 
  Wind, 
  Activity, 
  CheckCircle2, 
  TrendingUp, 
  Sparkles, 
  CloudRain,
  Radar,
  LayoutDashboard,
  Layers,
  ShieldCheck,
  Zap,
  Info,
  ShieldAlert,
  Compass,
  FileText,
  BookOpen,
  ExternalLink,
  Users
} from 'lucide-react';
import AtmosphericGlobe3D from '../components/AtmosphericGlobe3D';
import AtmosphericColumn3D from '../components/AtmosphericColumn3D';
import TeamMembersSection from '../components/TeamMembersSection';
import Brand from '../components/BrandMark';

export default function LandingPage() {
  const [activeTab, setActiveTab] = useState<'mission' | 'architecture' | 'team'>('mission');

  // 4 Featured Cards requested in Section 9
  const mainFeatureCards = [
    {
      id: 'earth-explorer',
      title: 'Earth Explorer',
      path: '/earth-explorer',
      icon: Globe,
      desc: 'Sample surface temperature, rainfall, soil moisture and vegetation anywhere on a 2D map or 3D globe, backed by NASA observations.',
      features: ['3D globe and 2D map', 'Probe any coordinate', 'Layer controls', 'Historical timeline']
    },
    {
      id: 'blindspot',
      title: '72-Hour Blindspot',
      path: '/blindspot',
      icon: Radar,
      desc: 'Simulate 0 to 72 hours of missing observations and see data completeness, confidence tiers and what to check before raising an alert.',
      features: ['0–72h delay scrubber', 'Data completeness index', 'What we know and need', 'Alert decision protocol']
    },
    {
      id: 'disaster-watch',
      title: 'Global Disaster Watch',
      path: '/disaster-watch',
      icon: ShieldAlert,
      desc: 'GDACS multi-hazard alerts, INFORM risk ratings, EM-DAT disaster history and NASA FIRMS fires for every country.',
      features: ['INFORM risk ratings', 'GDACS alerts', 'EM-DAT history', 'Hazard filters']
    },
    {
      id: 'ai-insights',
      title: 'AI Earth Intelligence',
      path: '/ai-insights',
      icon: BrainCircuit,
      desc: 'Gemini explains p-values, trends, country risk and data gaps in plain language, using only the results on screen.',
      features: ['Grounded in your results', 'Country hazard briefs', 'Disaster patterns', 'States its data limits']
    }
  ];

  const allSections = [
    ...mainFeatureCards,
    {
      id: 'dashboard',
      title: 'Overview dashboard',
      path: '/dashboard',
      icon: LayoutDashboard,
      desc: 'One place for the map, layer toggles, 25 years of timeline playback and current conditions.',
      features: ['Global map', 'Timeline playback', 'Current conditions', 'AI analysis']
    },
    {
      id: 'variable-explorer',
      title: 'Environmental layers',
      path: '/variable-explorer',
      icon: Layers,
      desc: 'Inspect surface temperature, precipitation, NDVI, soil moisture, ocean temperature, PM2.5 and aerosol optical depth.',
      features: ['Opacity and colour ramps', 'Units and definitions', 'Sensor lineage', 'Atmospheric physics']
    },
    {
      id: 'trend-detective',
      title: 'Trend Detective',
      path: '/trend-detective',
      icon: Search,
      desc: 'Mann-Kendall trend test with tie corrections, Sen’s slope and an OLS fit, so you know whether a change is real.',
      features: ['Mann-Kendall test', 'Sen’s slope', 'Change per decade', '95% confidence bounds']
    },
    {
      id: 'members',
      title: 'Team 404 Err',
      path: '/members',
      icon: Users,
      desc: 'Who built EarthTrace, what each person owns, and where to find them.',
      features: ['5 members', 'Portraits', 'Instagram handles', 'Who built what']
    }
  ];

  return (
    <div className="min-h-screen bg-[#0B0D14] text-[#F0EBDD] flex flex-col justify-between selection:bg-[#A6B7D4]/20 selection:text-[#F0EBDD]">
      
      {/* Header */}
      <header className="border-b border-[#1B1F28] bg-[#0B0D14]/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <Link to="/" aria-label="EarthTrace home" className="rounded-md shrink-0">
            <Brand />
          </Link>

          <nav className="hidden lg:flex items-center gap-1 text-sm text-[#A3A9B8]">
            <Link to="/dashboard" className="px-3 h-9 inline-flex items-center rounded-lg hover:text-[#F0EBDD] hover:bg-[#11141C] transition-colors">Overview</Link>
            <Link to="/earth-explorer" className="px-3 h-9 inline-flex items-center rounded-lg hover:text-[#F0EBDD] hover:bg-[#11141C] transition-colors">Explorer</Link>
            <Link to="/disaster-watch" className="px-3 h-9 inline-flex items-center rounded-lg hover:text-[#F0EBDD] hover:bg-[#11141C] transition-colors">Disaster Watch</Link>
            <Link to="/blindspot" className="px-3 h-9 inline-flex items-center rounded-lg hover:text-[#F0EBDD] hover:bg-[#11141C] transition-colors">72h Blindspot</Link>
            <Link to="/ai-insights" className="px-3 h-9 inline-flex items-center rounded-lg hover:text-[#F0EBDD] hover:bg-[#11141C] transition-colors">AI Intelligence</Link>
            <Link to="/members" className="px-3 h-9 inline-flex items-center rounded-lg hover:text-[#F0EBDD] hover:bg-[#11141C] transition-colors">Members</Link>
          </nav>

          <Link
            to="/dashboard"
            className="h-9 px-4 inline-flex items-center gap-2 text-sm font-medium text-[#0B0D14] bg-[#F0EBDD] hover:bg-white rounded-lg transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] shrink-0"
          >
            Open dashboard
          </Link>
        </div>

        {/* Small screens: links scroll in one quiet row */}
        <nav className="lg:hidden flex items-center gap-1 overflow-x-auto px-3 pb-2 text-sm text-[#A3A9B8]">
          <Link to="/dashboard" className="px-3 h-8 inline-flex items-center rounded-lg whitespace-nowrap hover:text-[#F0EBDD] hover:bg-[#11141C] transition-colors">Overview</Link>
          <Link to="/earth-explorer" className="px-3 h-8 inline-flex items-center rounded-lg whitespace-nowrap hover:text-[#F0EBDD] hover:bg-[#11141C] transition-colors">Explorer</Link>
          <Link to="/disaster-watch" className="px-3 h-8 inline-flex items-center rounded-lg whitespace-nowrap hover:text-[#F0EBDD] hover:bg-[#11141C] transition-colors">Disaster Watch</Link>
          <Link to="/blindspot" className="px-3 h-8 inline-flex items-center rounded-lg whitespace-nowrap hover:text-[#F0EBDD] hover:bg-[#11141C] transition-colors">72h Blindspot</Link>
          <Link to="/ai-insights" className="px-3 h-8 inline-flex items-center rounded-lg whitespace-nowrap hover:text-[#F0EBDD] hover:bg-[#11141C] transition-colors">AI Intelligence</Link>
          <Link to="/members" className="px-3 h-8 inline-flex items-center rounded-lg whitespace-nowrap hover:text-[#F0EBDD] hover:bg-[#11141C] transition-colors">Members</Link>
        </nav>
      </header>

      <main className="flex-1 w-full">

        {/* Hero */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center py-12 lg:py-0 lg:min-h-[calc(100dvh-64px)]">

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col"
          >
            <div className="flex items-center gap-3 text-sm text-[#A3A9B8]">
              <img
                src="/assets/aistudio/image_0bb54710.png"
                alt="NASA Space Apps Challenge"
                className="h-8 w-auto object-contain shrink-0"
              />
              <span>NASA Space Apps Challenge 2026 · <a href="#members-section" className="hover:text-[#F0EBDD] transition-colors">Team 404 Err</a></span>
            </div>

            <h1 className="mt-8 text-[40px] sm:text-[56px] lg:text-[68px] leading-[1.04] font-medium text-[#F0EBDD] tracking-[-0.03em] max-w-[12ch]">
              See a brighter planet
            </h1>

            <p className="mt-6 text-lg leading-[1.6] text-[#A3A9B8] max-w-[36rem]">
              Explore environmental trends, detect risks, and understand what's changing on our planet using real Earth observation data.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link
                to="/earth-explorer"
                className="h-12 px-5 inline-flex items-center gap-2 text-[15px] font-medium text-[#0B0D14] bg-[#A6B7D4] hover:bg-[#B8C6DF] active:scale-[0.98] rounded-lg transition-[background-color,transform] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
              >
                Explore Earth
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
              <a
                href="#features-section"
                className="h-12 px-5 inline-flex items-center text-[15px] font-medium text-[#F0EBDD] bg-[#11141C] hover:bg-[#1A1E28] border border-[#252A35] active:scale-[0.98] rounded-lg transition-[background-color,transform]"
              >
                Discover features
              </a>
            </div>

            <dl className="mt-12 pt-6 border-t border-[#1B1F28] grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
              <div>
                <dt className="text-[#7A8296]">Primary data</dt>
                <dd className="mt-1 text-[#F0EBDD]">NASA POWER</dd>
                <dd className="font-mono text-xs text-[#7A8296]">2001–2025 reanalysis</dd>
              </div>
              <div>
                <dt className="text-[#7A8296]">Hazards and risk</dt>
                <dd className="mt-1 text-[#F0EBDD]">GDACS and EM-DAT</dd>
                <dd className="font-mono text-xs text-[#7A8296]">Alert feeds and history</dd>
              </div>
              <div>
                <dt className="text-[#7A8296]">Blindspot engine</dt>
                <dd className="mt-1 text-[#F0EBDD]">72-hour latency</dd>
                <dd className="font-mono text-xs text-[#7A8296]">Confidence tiers, 0–72h</dd>
              </div>
            </dl>
          </motion.div>

          {/* The moment: the live 3D globe */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="relative h-[400px] sm:h-[520px] lg:h-[600px] rounded-2xl overflow-hidden bg-[#07080D] border border-[#1B1F28]"
          >
            <AtmosphericGlobe3D className="w-full h-full" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs pointer-events-none">
              <span className="font-mono text-[#7A8296]">NASA POWER · MERRA-2</span>
              <span className="text-[#7A8296]">Drag to rotate, scroll to zoom</span>
            </div>
          </motion.div>

        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 space-y-32">

        {/* ======================================================== */}
        {/* 4 FEATURE CARDS (Section 9 Requirement)                 */}
        {/* ======================================================== */}
        <section id="features-section" className="scroll-mt-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-end pb-10">
            <h2 className="text-[32px] sm:text-[40px] leading-[1.1] font-medium text-[#F0EBDD] tracking-[-0.02em] max-w-[16ch]">
              Four modules, one question each
            </h2>
            <p className="text-base text-[#A3A9B8] max-w-md lg:justify-self-end">
              Explore the map, test a trend, watch hazards worldwide, or see what still holds when satellite data runs late.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-[#1B1F28] border border-[#1B1F28] rounded-2xl overflow-hidden">
            {mainFeatureCards.map((item) => (
              <Link
                key={item.id}
                to={item.path}
                className="bg-[#0B0D14] hover:bg-[#11141C] p-6 transition-colors group flex flex-col"
              >
                <item.icon className="w-5 h-5 text-[#7A8296] group-hover:text-[#A6B7D4] transition-colors" strokeWidth={1.5} />
                <h3 className="mt-6 text-lg font-medium text-[#F0EBDD]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#A3A9B8] leading-relaxed">{item.desc}</p>
                <ul className="mt-6 pt-4 border-t border-[#1B1F28] space-y-2 text-[13px] text-[#7A8296]">
                  {item.features.map((feat) => (
                    <li key={feat}>{feat}</li>
                  ))}
                </ul>
                <span className="mt-auto pt-6 inline-flex items-center gap-1.5 text-sm text-[#A3A9B8] group-hover:text-[#F0EBDD] transition-colors">
                  Open module
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.5} />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* About */}
        <section className="space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-end">
            <div>
              <h2 className="text-[32px] sm:text-[40px] leading-[1.1] font-medium text-[#F0EBDD] tracking-[-0.02em] max-w-[18ch]">
                Why EarthTrace reads the data this way
              </h2>
              <p className="mt-4 text-base text-[#A3A9B8] max-w-xl leading-relaxed">
                Most environmental dashboards draw a line and call it a trend. EarthTrace tests it, and says plainly when the data is too thin to tell.
              </p>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-[#11141C] rounded-lg border border-[#1B1F28] lg:justify-self-end" role="tablist">
              <button
                onClick={() => setActiveTab('mission')}
                className={`h-8 px-3 rounded-md text-sm transition-colors cursor-pointer ${
                  activeTab === 'mission' ? 'bg-[#1A1E28] text-[#F0EBDD] shadow-[inset_0_1px_0_rgba(240,235,221,0.06)]' : 'text-[#A3A9B8] hover:text-[#F0EBDD]'
                }`}
              >
                Mission
              </button>
              <button
                onClick={() => setActiveTab('architecture')}
                className={`h-8 px-3 rounded-md text-sm transition-colors cursor-pointer ${
                  activeTab === 'architecture' ? 'bg-[#1A1E28] text-[#F0EBDD] shadow-[inset_0_1px_0_rgba(240,235,221,0.06)]' : 'text-[#A3A9B8] hover:text-[#F0EBDD]'
                }`}
              >
                Architecture
              </button>
              <button
                onClick={() => setActiveTab('team')}
                className={`h-8 px-3 rounded-md text-sm transition-colors cursor-pointer ${
                  activeTab === 'team' ? 'bg-[#1A1E28] text-[#F0EBDD] shadow-[inset_0_1px_0_rgba(240,235,221,0.06)]' : 'text-[#A3A9B8] hover:text-[#F0EBDD]'
                }`}
              >
                Team
              </button>
            </div>
          </div>

          {activeTab === 'mission' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[#1B1F28] border border-[#1B1F28] rounded-2xl overflow-hidden">
              <div className="bg-[#0B0D14] p-6">
                <Database className="w-5 h-5 text-[#7A8296]" strokeWidth={1.5} />
                <h3 className="mt-6 text-base font-medium text-[#F0EBDD]">Real NASA observations</h3>
                <p className="mt-2 text-sm text-[#A3A9B8] leading-relaxed">
                  Every temperature, rainfall, aerosol and wind figure comes from the <strong className="font-medium text-[#F0EBDD]">NASA POWER Daily Point API</strong> and <strong className="font-medium text-[#F0EBDD]">MERRA-2 reanalysis</strong>, not mock data or decorative heatmaps.
                </p>
              </div>
              <div className="bg-[#0B0D14] p-6">
                <TrendingUp className="w-5 h-5 text-[#7A8296]" strokeWidth={1.5} />
                <h3 className="mt-6 text-base font-medium text-[#F0EBDD]">Trends you can defend</h3>
                <p className="mt-2 text-sm text-[#A3A9B8] leading-relaxed">
                  Environmental series are skewed and full of weather outliers, so EarthTrace uses the <strong className="font-medium text-[#F0EBDD]">Mann-Kendall test</strong> with tie corrections and <strong className="font-medium text-[#F0EBDD]">Sen’s slope</strong> instead of a straight line.
                </p>
              </div>
              <div className="bg-[#0B0D14] p-6">
                <ShieldCheck className="w-5 h-5 text-[#7A8296]" strokeWidth={1.5} />
                <h3 className="mt-6 text-base font-medium text-[#F0EBDD]">Alerts that wait for data</h3>
                <p className="mt-2 text-sm text-[#A3A9B8] leading-relaxed">
                  The <strong className="font-medium text-[#F0EBDD]">72-Hour Blindspot</strong> engine treats late satellite data honestly. When updates are delayed or incomplete, it lowers confidence and holds alarms until the data supports them.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'architecture' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-[#1B1F28] border border-[#1B1F28] rounded-2xl overflow-hidden">
              <div className="bg-[#0B0D14] p-6">
                <div className="font-mono text-xs text-[#7A8296]">01 · Ingestion</div>
                <h3 className="mt-4 text-base font-medium text-[#F0EBDD]">NASA POWER daily API</h3>
                <p className="mt-2 text-sm text-[#A3A9B8] leading-relaxed">Decades of 2 m air temperature, daily precipitation, surface wind and PM2.5 point observations.</p>
              </div>
              <div className="bg-[#0B0D14] p-6">
                <div className="font-mono text-xs text-[#7A8296]">02 · Statistics</div>
                <h3 className="mt-4 text-base font-medium text-[#F0EBDD]">Mann-Kendall and Sen’s slope</h3>
                <p className="mt-2 text-sm text-[#A3A9B8] leading-relaxed">Rank statistic S, corrected variance, Z-score, exact p-value and change per decade.</p>
              </div>
              <div className="bg-[#0B0D14] p-6">
                <div className="font-mono text-xs text-[#7A8296]">03 · Latency</div>
                <h3 className="mt-4 text-base font-medium text-[#F0EBDD]">72-Hour Blindspot engine</h3>
                <p className="mt-2 text-sm text-[#A3A9B8] leading-relaxed">Completeness percentage, confidence tiers from high to insufficient, and when an alert may go out.</p>
              </div>
              <div className="bg-[#0B0D14] p-6">
                <div className="font-mono text-xs text-[#7A8296]">04 · Synthesis</div>
                <h3 className="mt-4 text-base font-medium text-[#F0EBDD]">Grounded Gemini</h3>
                <p className="mt-2 text-sm text-[#A3A9B8] leading-relaxed">Gemini Flash, prompted only with the computed statistics and sensor metadata.</p>
              </div>
            </div>
          )}

          {activeTab === 'team' && (
            <TeamMembersSection compact showDedicatedPageLink />
          )}
        </section>

        {/* Team */}
        <section id="members-section" className="scroll-mt-24">
          <TeamMembersSection showDedicatedPageLink />
        </section>

        {/* Every section */}
        <section className="space-y-10">
          <h2 className="text-[32px] sm:text-[40px] leading-[1.1] font-medium text-[#F0EBDD] tracking-[-0.02em]">
            Every section
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-[#1B1F28] border border-[#1B1F28] rounded-2xl overflow-hidden">
            {allSections.map((item) => (
              <Link
                key={item.id}
                to={item.path}
                className="bg-[#0B0D14] hover:bg-[#11141C] p-5 transition-colors group flex flex-col"
              >
                <div className="flex items-center gap-2.5">
                  <item.icon className="w-4 h-4 text-[#7A8296] group-hover:text-[#A6B7D4] transition-colors shrink-0" strokeWidth={1.5} />
                  <h3 className="text-sm font-medium text-[#F0EBDD]">{item.title}</h3>
                </div>
                <p className="mt-2 text-[13px] text-[#A3A9B8] leading-relaxed line-clamp-2">{item.desc}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* 3D atmospheric column */}
        <section className="space-y-6">
          <div>
            <h2 className="text-2xl sm:text-[28px] leading-tight font-medium text-[#F0EBDD]">
              Boundary layer and inversion column
            </h2>
            <p className="mt-2 text-sm text-[#A3A9B8] max-w-xl">
              How a shallow night-time boundary layer traps PM2.5 near the ground, in 3D.
            </p>
          </div>
          <AtmosphericColumn3D />
        </section>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1B1F28] bg-[#0B0D14] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6 text-sm text-[#A3A9B8]">
          <div className="flex items-center gap-4">
            <Brand />
            <span className="text-[#7A8296]">Team 404 Err · NASA Space Apps Challenge 2026</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link to="/members" className="hover:text-[#F0EBDD] transition-colors">Members</Link>
            <Link to="/about" className="hover:text-[#F0EBDD] transition-colors">Methodology</Link>
            <Link to="/reports" className="hover:text-[#F0EBDD] transition-colors">Reports</Link>
            <Link to="/blindspot" className="hover:text-[#F0EBDD] transition-colors">72h Blindspot</Link>
            <a
              href="https://power.larc.nasa.gov/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F0EBDD] transition-colors inline-flex items-center gap-1"
            >
              NASA POWER
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
