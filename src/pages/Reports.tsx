import { useState, useEffect, useRef } from 'react';
import { 
  FileText, 
  Download, 
  Printer, 
  Share2, 
  Database, 
  Plus, 
  Trash2, 
  GitCompare, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  MapPin, 
  Calendar, 
  Layers, 
  Image as ImageIcon,
  Table,
  Search,
  Tag,
  ArrowRight,
  ExternalLink,
  Info,
  Clock,
  BookOpen,
  Award,
  ShieldCheck,
  RotateCw,
  X,
  Sliders,
  Check,
  FileDown
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { 
  SavedInvestigation, 
  getSavedInvestigations, 
  saveInvestigation, 
  deleteInvestigation, 
  exportInvestigationToCsv, 
  exportSvgToPng 
} from '../lib/investigationStore';
import { 
  PRESET_LOCATIONS, 
  NASA_PARAMETERS, 
  fetchNasaLocationData 
} from '../lib/nasaPowerService';
import { analyzeTrend } from '../lib/statistics';
import { 
  SingleReportPrintTemplate, 
  ComparativeReportPrintTemplate, 
  PrintDocumentConfig, 
  DEFAULT_PRINT_CONFIG 
} from '../components/PrintReportDocument';

type ActiveTab = 'library' | 'viewer' | 'compare' | 'new';

export default function Reports() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('library');
  const [investigations, setInvestigations] = useState<SavedInvestigation[]>([]);
  const [selectedInvestigation, setSelectedInvestigation] = useState<SavedInvestigation | null>(null);
  
  // Library filters
  const [searchQuery, setSearchQuery] = useState('');
  const [variableFilter, setVariableFilter] = useState('ALL');

  // Compare mode
  const [compareIdA, setCompareIdA] = useState<string>('');
  const [compareIdB, setCompareIdB] = useState<string>('');

  // Print-to-PDF Studio Modal & Configuration
  const [isPrintModalOpen, setIsPrintModalOpen] = useState<boolean>(false);
  const [printConfig, setPrintConfig] = useState<PrintDocumentConfig>(DEFAULT_PRINT_CONFIG);
  const [printTargetMode, setPrintTargetMode] = useState<'single' | 'compare'>('single');
  const [printInvestigation, setPrintInvestigation] = useState<SavedInvestigation | null>(null);

  // New report builder states
  const [newPresetIdx, setNewPresetIdx] = useState<number>(0);
  const [newParamKey, setNewParamKey] = useState<string>('PM25');
  const [newStartYear, setNewStartYear] = useState<number>(2018);
  const [newEndYear, setNewEndYear] = useState<number>(2024);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newNotes, setNewNotes] = useState<string>('');
  const [newTags, setNewTags] = useState<string>('Atmospheric, Baseline');
  
  const [loadingNew, setLoadingNew] = useState<boolean>(false);
  const [newError, setNewError] = useState<string | null>(null);

  // SVG Chart reference for PNG export
  const chartContainerRef = useRef<HTMLDivElement>(null);

  const handleOpenPrintModal = (inv?: SavedInvestigation, mode: 'single' | 'compare' = 'single') => {
    if (mode === 'single') {
      const target = inv || selectedInvestigation || investigations[0];
      setPrintInvestigation(target || null);
    }
    setPrintTargetMode(mode);
    setIsPrintModalOpen(true);
  };

  const handleTriggerPrint = () => {
    window.print();
  };

  // Load saved investigations
  useEffect(() => {
    const list = getSavedInvestigations();
    setInvestigations(list);
    if (list.length > 0 && !selectedInvestigation) {
      setSelectedInvestigation(list[0]);
    }
    if (list.length >= 2) {
      setCompareIdA(list[0].id);
      setCompareIdB(list[1].id);
    }
  }, []);

  const refreshList = () => {
    const updated = getSavedInvestigations();
    setInvestigations(updated);
  };

  const handleDelete = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    deleteInvestigation(id);
    refreshList();
    if (selectedInvestigation?.id === id) {
      const remaining = investigations.filter(i => i.id !== id);
      setSelectedInvestigation(remaining[0] || null);
    }
  };

  const handleCreateNew = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingNew(true);
    setNewError(null);

    const loc = PRESET_LOCATIONS[newPresetIdx];
    const param = NASA_PARAMETERS[newParamKey];

    try {
      const dataRes = await fetchNasaLocationData(
        loc.lat,
        loc.lon,
        newStartYear,
        newEndYear,
        newParamKey,
        loc.name
      );

      const rawVals = dataRes.points.map(p => p.value);
      const trendResult = analyzeTrend(rawVals, 12);

      const defaultTitle = newTitle.trim() || `${loc.name} ${param.name} (${newStartYear}–${newEndYear}) Empirical Investigation`;
      const tagsArray = newTags.split(',').map(t => t.trim()).filter(Boolean);

      const saved = saveInvestigation({
        title: defaultTitle,
        notes: newNotes.trim() || 'Empirical environmental investigation generated via NASA POWER data.',
        tags: tagsArray.length > 0 ? tagsArray : ['Empirical', 'NASA POWER'],
        locationName: loc.name,
        lat: loc.lat,
        lon: loc.lon,
        elevationMeters: dataRes.elevationMeters,
        parameterKey: newParamKey,
        parameterName: param.name,
        units: param.units,
        startYear: newStartYear,
        endYear: newEndYear,
        source: dataRes.source,
        retrievedAt: dataRes.retrievedAt,
        points: dataRes.points.map(p => ({
          period: p.period,
          dateLabel: p.dateLabel,
          value: p.value
        })),
        stats: trendResult.stats,
        regression: trendResult.regression,
        mannKendall: trendResult.mannKendall,
        classification: trendResult.classification,
        dataLimitations: dataRes.dataQualityWarnings
      });

      refreshList();
      setSelectedInvestigation(saved);
      setActiveTab('viewer');
    } catch (err: any) {
      console.error('Creation error:', err);
      setNewError(err.message || 'Failed to retrieve NASA data and compile investigation.');
    } finally {
      setLoadingNew(false);
    }
  };

  // Filtered investigations for library
  const filteredInvestigations = investigations.filter(inv => {
    const matchesSearch = 
      inv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.locationName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (inv.tags && inv.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())));
    const matchesVar = variableFilter === 'ALL' || inv.parameterKey === variableFilter;
    return matchesSearch && matchesVar;
  });

  // Comparison items
  const invA = investigations.find(i => i.id === compareIdA);
  const invB = investigations.find(i => i.id === compareIdB);

  return (
    <div className="space-y-5 max-w-[1700px] mx-auto pb-16 font-sans">
      {/* Printable CSS Hook */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body {
            background-color: #FFFFFF !important;
            color: #0F172A !important;
          }
          aside, header, nav, .no-print {
            display: none !important;
          }
          .print-area {
            display: block !important;
            background: #FFFFFF !important;
            color: #0F172A !important;
            padding: 0 !important;
            margin: 0 !important;
            border: none !important;
          }
          .print-card {
            background: #F8FAFC !important;
            border: 1px solid #CBD5E1 !important;
            color: #0F172A !important;
            box-shadow: none !important;
          }
        }
      `}} />

      {/* Screen-Only Header & Tabs */}
      <div className="no-print space-y-4">
        {/* Top Window Control Bar */}
        <div className="bg-[#11141C] border border-[#252A35] rounded-xl p-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-2 py-1 bg-[#0E1118] rounded-md border border-[#1B1F28]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E5484D]"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-[#F0B44D]"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-[#4CC38A]"></span>
            </div>
            <div className="h-4 w-px bg-[#252A35]"></div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-medium text-[#F0EBDD]">EARTH SYSTEM SCIENTIFIC REPORTS</span>
              <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#0E1118] text-[#A6B7D4] border border-[#252A35] font-semibold">
                NASA TM FORMAT
              </span>
            </div>
          </div>

          {/* Navigation Sub-Tabs */}
          <div className="flex items-center gap-1.5 bg-[#0E1118] p-1 rounded-lg border border-[#252A35]">
            <button
              onClick={() => setActiveTab('library')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'library'
                  ? 'bg-[#A6B7D4] text-[#0B0D14] font-medium shadow-sm'
                  : 'text-[#A3A9B8] hover:text-[#F0EBDD] hover:bg-[#11141C]'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Report Library ({investigations.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('viewer')}
              disabled={!selectedInvestigation}
              className={`px-3 py-1.5 rounded-md text-xs font-mono transition flex items-center gap-1.5 cursor-pointer disabled:opacity-40 ${
                activeTab === 'viewer'
                  ? 'bg-[#A6B7D4] text-[#0B0D14] font-medium shadow-sm'
                  : 'text-[#A3A9B8] hover:text-[#F0EBDD] hover:bg-[#11141C]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Technical Dossier</span>
            </button>
            <button
              onClick={() => setActiveTab('compare')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'compare'
                  ? 'bg-[#A6B7D4] text-[#0B0D14] font-medium shadow-sm'
                  : 'text-[#A3A9B8] hover:text-[#F0EBDD] hover:bg-[#11141C]'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
              <span>Comparative Dossier</span>
            </button>
            <button
              onClick={() => setActiveTab('new')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'new'
                  ? 'bg-[#A6B7D4] text-[#0B0D14] font-medium shadow-sm'
                  : 'text-[#A3A9B8] hover:text-[#F0EBDD] hover:bg-[#11141C]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Compile Report</span>
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: SAVED INVESTIGATIONS LIBRARY */}
      {activeTab === 'library' && (
        <div className="no-print space-y-4">
          {/* Search & Filter Bar */}
          <div className="bg-[#151922] border border-[#252A35] rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A8296]" />
              <input
                type="text"
                placeholder="Search title, station, or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#0E1118] border border-[#252A35] rounded-lg pl-9 pr-3 py-1.5 text-xs font-mono text-[#F0EBDD] placeholder-[#7A8296] focus:outline-none focus:border-[#A6B7D4]"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs text-[#A3A9B8] font-mono">Variable:</span>
              <select
                value={variableFilter}
                onChange={(e) => setVariableFilter(e.target.value)}
                className="bg-[#0E1118] border border-[#252A35] rounded-lg px-2.5 py-1.5 text-xs font-mono text-[#F0EBDD] focus:outline-none focus:border-[#A6B7D4]"
              >
                <option value="ALL">All Environmental Layers</option>
                {Object.values(NASA_PARAMETERS).map(p => (
                  <option key={p.key} value={p.key}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Investigations Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredInvestigations.map((inv) => (
              <div
                key={inv.id}
                onClick={() => {
                  setSelectedInvestigation(inv);
                  setActiveTab('viewer');
                }}
                className={`bg-[#151922] border rounded-xl p-5 hover:border-[#A6B7D4] transition cursor-pointer flex flex-col justify-between group  ${
                  selectedInvestigation?.id === inv.id ? 'border-[#A6B7D4] ring-1 ring-[#A6B7D4]/30' : 'border-[#252A35]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#11141C] text-[#A6B7D4] border border-[#252A35] font-semibold">
                      {inv.parameterName}
                    </span>
                    <button
                      onClick={(e) => handleDelete(inv.id, e)}
                      title="Delete Report"
                      className="text-[#7A8296] hover:text-[#E5484D] p-1 rounded transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h3 className="text-sm font-medium text-[#F0EBDD] mt-2.5 group-hover:text-[#A6B7D4] transition-colors line-clamp-2">
                    {inv.title}
                  </h3>

                  <div className="flex items-center gap-3 text-xs font-mono text-[#A3A9B8] mt-2">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#A6B7D4]" /> {inv.locationName}
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#A6B7D4]" /> {inv.startYear}–{inv.endYear}
                    </span>
                  </div>

                  <p className="text-xs text-[#A3A9B8] mt-2 line-clamp-2 leading-relaxed">
                    {inv.notes}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-[#252A35] flex items-center justify-between text-xs font-mono">
                  <span className={`px-2 py-0.5 rounded text-[11px] ${
                    inv.mannKendall.trend === 'increasing' 
                      ? 'bg-[#F0B44D]/15 text-[#F0B44D] border border-[#F0B44D]/40'
                      : inv.mannKendall.trend === 'decreasing'
                      ? 'bg-[#A6B7D4]/15 text-[#A6B7D4] border border-[#A6B7D4]/40'
                      : 'bg-[#0E1118] text-[#A3A9B8] border border-[#1B1F28]'
                  }`}>
                    {inv.mannKendall.trend.toUpperCase()} ({inv.mannKendall.pValue < 0.05 ? 'SIG' : 'NS'})
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenPrintModal(inv, 'single');
                      }}
                      className="px-2 py-1 bg-[#11141C] hover:bg-[#1A1E28] text-[#F0EBDD] hover:text-[#A6B7D4] border border-[#252A35] hover:border-[#A6B7D4] rounded text-[11px] flex items-center gap-1 transition cursor-pointer"
                      title="Open Print-to-PDF Studio"
                    >
                      <Printer className="w-3 h-3 text-[#A6B7D4]" />
                      <span>PDF</span>
                    </button>
                    <span className="text-[#A6B7D4] flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      <span>Inspect</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: TECHNICAL DOSSIER VIEWER */}
      {activeTab === 'viewer' && selectedInvestigation && (
        <div className="space-y-5">
          {/* Action Toolbar */}
          <div className="no-print bg-[#11141C] border border-[#252A35] rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-mono text-[#F0EBDD]">
              <span className="text-[#A6B7D4] font-medium">DOC ID:</span>
              <span className="text-[#A3A9B8]">{selectedInvestigation.id}</span>
              <span className="text-[#252A35]">·</span>
              <span className="text-[#A3A9B8]">{selectedInvestigation.locationName}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => exportInvestigationToCsv(selectedInvestigation)}
                className="px-3 py-1.5 bg-[#0E1118] hover:bg-[#151922] text-[#A6B7D4] border border-[#252A35] rounded-lg text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV Dataset</span>
              </button>
              <button
                onClick={() => handleOpenPrintModal(selectedInvestigation, 'single')}
                className="px-3 py-1.5 bg-[#A6B7D4] hover:bg-[#b8c7e0] text-[#0B0D14] font-medium rounded-lg text-xs font-mono flex items-center gap-1.5 transition shadow-sm cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-[#0B0D14]" />
                <span>Print-to-PDF Studio</span>
              </button>
            </div>
          </div>

          {/* Report Paper Container */}
          <div className="print-area bg-[#151922] border border-[#252A35] rounded-xl p-6 sm:p-8 space-y-6">
            {/* NASA TM Header */}
            <div className="border-b border-[#252A35] pb-6 flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <img 
                  src="/assets/aistudio/image_eed5d808.png" 
                  alt="EARTH TRACE Logo" 
                  className="h-14 sm:h-16 w-auto object-contain shrink-0" 
                />
                <div className="space-y-1">
                  <div className="text-[11px] font-mono text-[#A6B7D4]">
                    NASA TECHNICAL MEMORANDUM · NASA-TM-2026-EARTH-TRACE
                  </div>
                  <h1 className="text-xl sm:text-2xl font-medium text-[#F0EBDD] tracking-tight">
                    {selectedInvestigation.title}
                  </h1>
                  <div className="text-xs font-mono text-[#A3A9B8] pt-1">
                    Location: {selectedInvestigation.locationName} ({selectedInvestigation.lat.toFixed(4)}°N, {selectedInvestigation.lon.toFixed(4)}°E) · Elevation: {selectedInvestigation.elevationMeters}m
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-start md:items-end gap-2 shrink-0 font-mono text-xs text-[#A3A9B8]">
                <img 
                  src="/assets/aistudio/image_0bb54710.png" 
                  alt="NASA Space Apps Challenge" 
                  className="h-8 sm:h-9 w-auto object-contain opacity-90" 
                />
                <div className="text-left md:text-right">
                  <div className="text-[#4CC38A] font-medium">STATUS: PUBLISHED</div>
                  <div>Archived: {new Date(selectedInvestigation.createdAt).toLocaleDateString()}</div>
                </div>
              </div>
            </div>

            {/* Observational Statistics Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[#11141C] border border-[#252A35] rounded-lg p-3">
                <div className="text-[11px] font-mono text-[#7A8296]">Mean Value</div>
                <div className="text-lg font-mono font-medium text-[#F0EBDD] mt-0.5">
                  {selectedInvestigation.stats.mean.toFixed(2)} {selectedInvestigation.units}
                </div>
              </div>
              <div className="bg-[#11141C] border border-[#252A35] rounded-lg p-3">
                <div className="text-[11px] font-mono text-[#7A8296]">Decadal Trend Rate</div>
                <div className="text-lg font-mono font-medium text-[#A6B7D4] mt-0.5">
                  {selectedInvestigation.regression.trendPerDecade > 0 ? '+' : ''}{selectedInvestigation.regression.trendPerDecade.toFixed(2)} {selectedInvestigation.units}/dec
                </div>
              </div>
              <div className="bg-[#11141C] border border-[#252A35] rounded-lg p-3">
                <div className="text-[11px] font-mono text-[#7A8296]">Mann-Kendall p-value</div>
                <div className="text-lg font-mono font-medium text-[#4CC38A] mt-0.5">
                  {selectedInvestigation.mannKendall.pValue.toFixed(4)}
                </div>
              </div>
              <div className="bg-[#11141C] border border-[#252A35] rounded-lg p-3">
                <div className="text-[11px] font-mono text-[#7A8296]">R² Correlation</div>
                <div className="text-lg font-mono font-medium text-[#A3A9B8] mt-0.5">
                  {(selectedInvestigation.regression.r2 * 100).toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Time-Series Chart */}
            <div className="bg-[#11141C] border border-[#252A35] rounded-lg p-4 space-y-2" ref={chartContainerRef}>
              <div className="text-xs font-mono font-medium text-[#F0EBDD]">
                Monthly Observational Time-Series ({selectedInvestigation.startYear}–{selectedInvestigation.endYear})
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={selectedInvestigation.points} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1B1F28" vertical={false} />
                    <XAxis dataKey="dateLabel" stroke="#252A35" tick={{ fill: '#7A8296', fontSize: 10, fontFamily: 'monospace' }} />
                    <YAxis stroke="#252A35" tick={{ fill: '#7A8296', fontSize: 10, fontFamily: 'monospace' }} unit={` ${selectedInvestigation.units}`} />
                    <Tooltip contentStyle={{ backgroundColor: '#11141C', borderColor: '#252A35', color: '#F0EBDD', fontFamily: 'monospace', fontSize: '11px' }} />
                    <Area type="monotone" dataKey="value" stroke="#A6B7D4" strokeWidth={2} fill="#A6B7D4" fillOpacity={0.2} name={selectedInvestigation.parameterName} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Methodology & Source Footnote */}
            <div className="border-t border-[#252A35] pt-4 text-xs font-mono text-[#A3A9B8] space-y-1">
              <div>Source: {selectedInvestigation.source}</div>
              <div>Retrieval Timestamp: {selectedInvestigation.retrievedAt}</div>
              <div>NASA Space Apps Challenge 2026 · Team 404 Err</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: COMPARE MULTI-REPORT */}
      {activeTab === 'compare' && (
        <div className="bg-[#151922] border border-[#252A35] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#252A35] pb-3">
            <h3 className="text-xs font-mono font-medium text-[#F0EBDD] flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-[#A6B7D4]" />
              Cross-Report Comparative Synthesis
            </h3>
            <button
              onClick={() => handleOpenPrintModal(undefined, 'compare')}
              disabled={!invA || !invB}
              className="px-3 py-1.5 bg-[#11141C] hover:bg-[#1A1E28] text-[#A6B7D4] border border-[#252A35] rounded-lg text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40"
            >
              <Printer className="w-3.5 h-3.5 text-[#A6B7D4]" />
              <span>Print Comparative PDF</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-mono text-[#A3A9B8]">Report A:</label>
              <select
                value={compareIdA}
                onChange={(e) => setCompareIdA(e.target.value)}
                className="w-full bg-[#0E1118] border border-[#252A35] rounded px-3 py-2 text-xs font-mono text-[#F0EBDD] mt-1"
              >
                {investigations.map(i => <option key={i.id} value={i.id}>{i.title}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-mono text-[#A3A9B8]">Report B:</label>
              <select
                value={compareIdB}
                onChange={(e) => setCompareIdB(e.target.value)}
                className="w-full bg-[#0E1118] border border-[#252A35] rounded px-3 py-2 text-xs font-mono text-[#F0EBDD] mt-1"
              >
                {investigations.map(i => <option key={i.id} value={i.id}>{i.title}</option>)}
              </select>
            </div>
          </div>

          {invA && invB && (
            <div className="overflow-x-auto pt-3">
              <table className="w-full text-left font-mono text-xs">
                <thead className="bg-[#0E1118] text-[#7A8296] text-[11px]">
                  <tr>
                    <th className="py-2 px-3">Metric</th>
                    <th className="py-2 px-3 text-[#A6B7D4]">{invA.locationName}</th>
                    <th className="py-2 px-3 text-[#A3A9B8]">{invB.locationName}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#252A35]/60 text-[#A3A9B8]">
                  <tr>
                    <td className="py-2 px-3 font-semibold text-[#F0EBDD]">Variable</td>
                    <td className="py-2 px-3 text-[#A6B7D4]">{invA.parameterName}</td>
                    <td className="py-2 px-3 text-[#A3A9B8]">{invB.parameterName}</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-semibold text-[#F0EBDD]">Mean Value</td>
                    <td className="py-2 px-3 font-medium text-[#F0EBDD]">{invA.stats.mean.toFixed(2)} {invA.units}</td>
                    <td className="py-2 px-3 font-medium text-[#F0EBDD]">{invB.stats.mean.toFixed(2)} {invB.units}</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-semibold text-[#F0EBDD]">Decadal Trend</td>
                    <td className="py-2 px-3 text-[#A6B7D4]">{invA.regression.trendPerDecade.toFixed(2)} / dec</td>
                    <td className="py-2 px-3 text-[#A3A9B8]">{invB.regression.trendPerDecade.toFixed(2)} / dec</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-semibold text-[#F0EBDD]">Significance</td>
                    <td className="py-2 px-3">{invA.mannKendall.pValue < 0.05 ? 'Significant' : 'Not Significant'}</td>
                    <td className="py-2 px-3">{invB.mannKendall.pValue < 0.05 ? 'Significant' : 'Not Significant'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: COMPILE NEW REPORT */}
      {activeTab === 'new' && (
        <div className="bg-[#151922] border border-[#252A35] rounded-xl p-5 space-y-4 max-w-3xl mx-auto">
          <div className="flex items-center justify-between border-b border-[#252A35] pb-3">
            <h3 className="text-xs font-mono font-medium text-[#F0EBDD] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#A6B7D4]" />
              Compile New Technical Investigation
            </h3>
          </div>

          <form onSubmit={handleCreateNew} className="space-y-4 font-mono text-xs">
            <div className="space-y-1">
              <label className="text-[#A3A9B8]">Target Geographical Station</label>
              <select
                value={newPresetIdx}
                onChange={(e) => setNewPresetIdx(Number(e.target.value))}
                className="w-full bg-[#0E1118] border border-[#252A35] rounded px-3 py-2 text-[#F0EBDD]"
              >
                {PRESET_LOCATIONS.map((loc, idx) => (
                  <option key={loc.name} value={idx}>{loc.name} ({loc.region})</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[#A3A9B8]">Environmental Parameter</label>
              <select
                value={newParamKey}
                onChange={(e) => setNewParamKey(e.target.value)}
                className="w-full bg-[#0E1118] border border-[#252A35] rounded px-3 py-2 text-[#F0EBDD]"
              >
                {Object.entries(NASA_PARAMETERS).map(([k, p]) => (
                  <option key={k} value={k}>{p.name} ({p.units})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[#A3A9B8]">Start Year</label>
                <select
                  value={newStartYear}
                  onChange={(e) => setNewStartYear(Number(e.target.value))}
                  className="w-full bg-[#0E1118] border border-[#252A35] rounded px-3 py-2 text-[#F0EBDD]"
                >
                  {[2015, 2018, 2020].map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[#A3A9B8]">End Year</label>
                <select
                  value={newEndYear}
                  onChange={(e) => setNewEndYear(Number(e.target.value))}
                  className="w-full bg-[#0E1118] border border-[#252A35] rounded px-3 py-2 text-[#F0EBDD]"
                >
                  {[2022, 2023, 2024, 2025].map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[#A3A9B8]">Custom Title (Optional)</label>
              <input
                type="text"
                placeholder="Leave blank for auto-generated title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-[#0E1118] border border-[#252A35] rounded px-3 py-2 text-[#F0EBDD] placeholder-[#7A8296]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[#A3A9B8]">Scientific Notes / Hypotheses</label>
              <textarea
                rows={3}
                placeholder="Add observational context, localized sensor notes, or meteorology remarks..."
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                className="w-full bg-[#0E1118] border border-[#252A35] rounded px-3 py-2 text-[#F0EBDD] placeholder-[#7A8296]"
              />
            </div>

            {newError && (
              <div className="p-3 bg-[#E5484D]/15 border border-[#E5484D] text-[#E5484D] rounded text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{newError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loadingNew}
              className="w-full py-2.5 bg-[#A6B7D4] hover:bg-[#b8c7e0] text-[#0B0D14] font-medium rounded-lg transition cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loadingNew ? <RotateCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              <span>{loadingNew ? 'Ingesting NASA POWER Data...' : 'Compile & Archive Investigation'}</span>
            </button>
          </form>
        </div>
      )}

      {/* ========================================================= */}
      {/* PRINT-TO-PDF STUDIO & CONFIGURATION MODAL (SCREEN PREVIEW) */}
      {/* ========================================================= */}
      {isPrintModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#0B0D14]/90 backdrop-blur-md flex flex-col no-print animate-in fade-in duration-200">
          {/* Studio Top Control Ribbon */}
          <div className="bg-[#11141C] border-b border-[#252A35] px-4 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#0E1118] border border-[#252A35] flex items-center justify-center">
                <Printer className="w-4 h-4 text-[#A6B7D4]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-medium text-[#F0EBDD]">
                    NASA TECHNICAL MEMORANDUM · PRINT & PDF STUDIO
                  </span>
                  <span className="px-1.5 py-0.5 bg-[#4CC38A]/15 text-[#4CC38A] border border-[#4CC38A]/50 rounded text-[11px] font-mono font-semibold">
                    VECTOR 300+ DPI
                  </span>
                </div>
                <div className="text-[11px] font-mono text-[#A3A9B8]">
                  {printTargetMode === 'compare' 
                    ? `Cross-Station Comparative Memorandum: ${invA?.locationName} vs ${invB?.locationName}`
                    : (printInvestigation?.title || selectedInvestigation?.title)}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {printTargetMode === 'single' && (printInvestigation || selectedInvestigation) && (
                <button
                  onClick={() => exportInvestigationToCsv((printInvestigation || selectedInvestigation)!)}
                  className="px-3 py-1.5 bg-[#0E1118] hover:bg-[#151922] text-[#A3A9B8] hover:text-[#F0EBDD] border border-[#252A35] rounded-lg text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Download Raw Data CSV"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>CSV Dataset</span>
                </button>
              )}

              <button
                onClick={handleTriggerPrint}
                className="px-4 py-1.5 bg-[#A6B7D4] hover:bg-[#b8c7e0] text-[#0B0D14] font-medium rounded-lg text-xs font-mono flex items-center gap-1.5 transition shadow-sm cursor-pointer"
              >
                <Printer className="w-4 h-4 text-[#0B0D14]" />
                <span>Print / Save as PDF</span>
              </button>

              <button
                onClick={() => setIsPrintModalOpen(false)}
                className="p-1.5 bg-[#0E1118] hover:bg-[#151922] text-[#A3A9B8] hover:text-[#F0EBDD] border border-[#252A35] rounded-lg transition-colors cursor-pointer"
                title="Close Studio"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Studio Workspace: Left Controls Sidebar + Right Live A4 Sheet Preview */}
          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
            {/* Left Configuration Panel */}
            <div className="w-full lg:w-96 bg-[#11141C] border-b lg:border-b-0 lg:border-r border-[#252A35] p-4 overflow-y-auto space-y-4 shrink-0 text-xs font-mono">
              <div className="flex items-center gap-1.5 text-[#A6B7D4] font-medium text-[11px] pb-2 border-b border-[#252A35]">
                <Sliders className="w-3.5 h-3.5" />
                <span>Document Parameters & Formatting</span>
              </div>

              {/* Lead Author */}
              <div className="space-y-1">
                <label className="text-[#A3A9B8] text-[11px]">Lead Author / Investigator</label>
                <input
                  type="text"
                  value={printConfig.leadAuthor}
                  onChange={(e) => setPrintConfig(prev => ({ ...prev, leadAuthor: e.target.value }))}
                  className="w-full bg-[#0E1118] border border-[#252A35] focus:border-[#A6B7D4] rounded px-2.5 py-1.5 text-[#F0EBDD] text-xs outline-none"
                  placeholder="e.g. Dr. Elena Vance"
                />
              </div>

              {/* Affiliation */}
              <div className="space-y-1">
                <label className="text-[#A3A9B8] text-[11px]">Institutional Affiliation</label>
                <input
                  type="text"
                  value={printConfig.affiliation}
                  onChange={(e) => setPrintConfig(prev => ({ ...prev, affiliation: e.target.value }))}
                  className="w-full bg-[#0E1118] border border-[#252A35] focus:border-[#A6B7D4] rounded px-2.5 py-1.5 text-[#F0EBDD] text-xs outline-none"
                  placeholder="e.g. NASA Goddard Space Flight Center"
                />
              </div>

              {/* Classification */}
              <div className="space-y-1">
                <label className="text-[#A3A9B8] text-[11px]">Security / Release Marking</label>
                <select
                  value={printConfig.classification}
                  onChange={(e) => setPrintConfig(prev => ({ ...prev, classification: e.target.value }))}
                  className="w-full bg-[#0E1118] border border-[#252A35] focus:border-[#A6B7D4] rounded px-2.5 py-1.5 text-[#F0EBDD] text-xs outline-none"
                >
                  <option value="APPROVED FOR PUBLIC RELEASE · DISTRIBUTION UNLIMITED">Approved for Public Release (NASA Open Data)</option>
                  <option value="TECHNICAL ASSESSMENT · PROVISIONAL WORKING PAPER">Provisional Working Paper</option>
                  <option value="OFFICIAL SCIENTIFIC ARCHIVE · NASA-TM-2026">Official Scientific Archive (NASA-TM)</option>
                </select>
              </div>

              {/* Table Rows Option */}
              <div className="space-y-1">
                <label className="text-[#A3A9B8] text-[11px]">Chronological Data Table</label>
                <select
                  value={printConfig.tableRowsOption}
                  onChange={(e) => setPrintConfig(prev => ({ ...prev, tableRowsOption: e.target.value as any }))}
                  className="w-full bg-[#0E1118] border border-[#252A35] focus:border-[#A6B7D4] rounded px-2.5 py-1.5 text-[#F0EBDD] text-xs outline-none"
                >
                  <option value="all">Full Monthly Dataset (All Observations Table)</option>
                  <option value="sample24">Chronological Baseline Sample (Top 24 Months)</option>
                  <option value="none">Summary Statistics Only (Compact Report)</option>
                </select>
              </div>

              {/* Section Inclusions */}
              <div className="space-y-2 pt-2 border-t border-[#252A35]">
                <div className="text-[11px] text-[#A3A9B8] font-medium">Include Document Sections:</div>
                
                <label className="flex items-center gap-2 cursor-pointer text-[#A3A9B8] hover:text-[#F0EBDD]">
                  <input
                    type="checkbox"
                    checked={printConfig.includeRegression}
                    onChange={(e) => setPrintConfig(prev => ({ ...prev, includeRegression: e.target.checked }))}
                    className="rounded border-[#252A35] accent-[#A6B7D4]"
                  />
                  <span>Statistical Regression Diagnostic Table</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-[#A3A9B8] hover:text-[#F0EBDD]">
                  <input
                    type="checkbox"
                    checked={printConfig.includeAiInsight}
                    onChange={(e) => setPrintConfig(prev => ({ ...prev, includeAiInsight: e.target.checked }))}
                    className="rounded border-[#252A35] accent-[#A6B7D4]"
                  />
                  <span>Planetary Boundary Layer & Physics Notes</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-[#A3A9B8] hover:text-[#F0EBDD]">
                  <input
                    type="checkbox"
                    checked={printConfig.includeMethodology}
                    onChange={(e) => setPrintConfig(prev => ({ ...prev, includeMethodology: e.target.checked }))}
                    className="rounded border-[#252A35] accent-[#A6B7D4]"
                  />
                  <span>Sensor Calibration & Grid Limitations</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-[#A3A9B8] hover:text-[#F0EBDD]">
                  <input
                    type="checkbox"
                    checked={printConfig.includeSignature}
                    onChange={(e) => setPrintConfig(prev => ({ ...prev, includeSignature: e.target.checked }))}
                    className="rounded border-[#252A35] accent-[#A6B7D4]"
                  />
                  <span>Institutional Clearance & Signature Seal</span>
                </label>
              </div>

              {/* Printer PDF Guidance Box */}
              <div className="p-3 bg-[#0E1118] border border-[#252A35] rounded space-y-1.5 text-[11px] text-[#A3A9B8]">
                <div className="font-medium flex items-center gap-1 text-[#A6B7D4]">
                  <Info className="w-3 h-3 text-[#A6B7D4]" />
                  <span>How to Save as Vector PDF:</span>
                </div>
                <p className="text-[#A3A9B8] font-sans leading-relaxed">
                  1. Click <strong className="text-[#F0EBDD]">Print / Save as PDF</strong> above. <br />
                  2. In your browser's print dialog, select <strong className="text-[#F0EBDD]">Save as PDF</strong> under Destination. <br />
                  3. In More Settings, enable <strong className="text-[#F0EBDD]">Background graphics</strong> to preserve vector graph shading and data table rows.
                </p>
              </div>
            </div>

            {/* Right Live Sheet Preview Canvas */}
            <div className="flex-1 bg-[#0E1118] overflow-y-auto p-4 sm:p-8 flex justify-center scrollbar-thin">
              <div className="w-full max-w-[850px] bg-white text-slate-900 rounded border border-slate-300 min-h-[1120px] transition">
                {printTargetMode === 'compare' && invA && invB ? (
                  <ComparativeReportPrintTemplate invA={invA} invB={invB} config={printConfig} />
                ) : (printInvestigation || selectedInvestigation) ? (
                  <SingleReportPrintTemplate 
                    investigation={(printInvestigation || selectedInvestigation)!} 
                    config={printConfig} 
                  />
                ) : (
                  <div className="p-12 text-center text-slate-500 font-mono text-xs">
                    No investigation selected for report staging.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* DEDICATED PRINT DOM ROOT (RENDERED DURING BROWSER PRINT)   */}
      {/* ========================================================= */}
      <div className="hidden print:block">
        {printTargetMode === 'compare' && invA && invB ? (
          <ComparativeReportPrintTemplate invA={invA} invB={invB} config={printConfig} />
        ) : (printInvestigation || selectedInvestigation) ? (
          <SingleReportPrintTemplate 
            investigation={(printInvestigation || selectedInvestigation)!} 
            config={printConfig} 
          />
        ) : null}
      </div>
    </div>
  );
}
