/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Bell, 
  Sliders, 
  Flame, 
  AlertTriangle, 
  Info, 
  Check, 
  CheckCheck, 
  Trash2, 
  Plus, 
  Volume2, 
  VolumeX, 
  Radio, 
  Download, 
  RotateCcw, 
  Activity, 
  Compass, 
  Zap, 
  SlidersHorizontal,
  Search,
  ExternalLink,
  ShieldCheck,
  MapPin,
  Clock
} from 'lucide-react';
import { 
  AtmosphericRule, 
  AtmosphericBreachEvent, 
  AtmosphericStationReading, 
  AlertSeverity, 
  AlertCondition,
  AlertFilterOptions 
} from '../lib/atmosphericAlertTypes';
import { PRESET_LOCATIONS } from '../lib/nasaPowerService';
import { DEFAULT_ATMOSPHERIC_RULES } from '../services/atmosphericAlertService';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  rules: AtmosphericRule[];
  breaches: AtmosphericBreachEvent[];
  liveReadings: AtmosphericStationReading[];
  onToggleRule: (ruleId: string) => void;
  onUpdateRule: (rule: AtmosphericRule) => void;
  onAddRule: (rule: Omit<AtmosphericRule, 'id'>) => void;
  onDeleteRule: (ruleId: string) => void;
  onResetRules: () => void;
  onAcknowledgeBreach: (breachId: string) => void;
  onAcknowledgeAll: () => void;
  onClearBreaches: () => void;
  onSelectLayer: (variableKey: string) => void;
  onOpenTrend: (variableKey: string) => void;
  onTriggerSimulation: (type: 'pm25_inversion' | 'stagnation_calm' | 'heatwave' | 'dense_smog', stationName?: string) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  isStreaming: boolean;
  onToggleStreaming: () => void;
  onRequestDesktopPermission: () => void;
}

export default function AtmosphericAlertCenterDrawer({
  isOpen,
  onClose,
  rules,
  breaches,
  liveReadings,
  onToggleRule,
  onUpdateRule,
  onAddRule,
  onDeleteRule,
  onResetRules,
  onAcknowledgeBreach,
  onAcknowledgeAll,
  onClearBreaches,
  onSelectLayer,
  onOpenTrend,
  onTriggerSimulation,
  isMuted,
  onToggleMute,
  isStreaming,
  onToggleStreaming,
  onRequestDesktopPermission
}: Props) {
  const [activeTab, setActiveTab] = useState<'breaches' | 'rules' | 'probes'>('breaches');
  const [filter, setFilter] = useState<AlertFilterOptions>({
    severity: 'ALL',
    status: 'ALL',
    variableKey: 'ALL',
    search: ''
  });
  const [showAddRuleModal, setShowAddRuleModal] = useState(false);

  // New Rule Form State
  const [newRuleVar, setNewRuleVar] = useState('PM25');
  const [newRuleCondition, setNewRuleCondition] = useState<AlertCondition>('>');
  const [newRuleThreshold, setNewRuleThreshold] = useState<number>(55);
  const [newRuleSeverity, setNewRuleSeverity] = useState<AlertSeverity>('warning');
  const [newRuleTitle, setNewRuleTitle] = useState('');
  const [newRuleRationale, setNewRuleRationale] = useState('');
  const [newRuleStation, setNewRuleStation] = useState('ALL');

  if (!isOpen) return null;

  // Filter breaches
  const filteredBreaches = breaches.filter(b => {
    if (filter.severity !== 'ALL' && b.severity !== filter.severity) return false;
    if (filter.status === 'active' && b.acknowledged) return false;
    if (filter.status === 'acknowledged' && !b.acknowledged) return false;
    if (filter.variableKey !== 'ALL' && b.variableKey !== filter.variableKey) return false;
    if (filter.search.trim()) {
      const q = filter.search.toLowerCase();
      return (
        b.title.toLowerCase().includes(q) ||
        b.locationName.toLowerCase().includes(q) ||
        b.variableKey.toLowerCase().includes(q) ||
        b.boundaryPhysicsExplanation.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const unacknowledgedCount = breaches.filter(b => !b.acknowledged).length;
  const criticalCount = breaches.filter(b => !b.acknowledged && b.severity === 'critical').length;

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    const varMeta: Record<string, { name: string; units: string }> = {
      PM25: { name: 'PM2.5 Surface Particulate Matter', units: 'µg/m³' },
      AOD550: { name: 'Aerosol Optical Depth (550nm)', units: 'Index' },
      T2M: { name: 'Near-Surface Air Temperature', units: '°C' },
      WS10M: { name: 'Atmospheric Wind Speed', units: 'm/s' },
      PRECTOTCORR: { name: 'Precipitation Scavenging', units: 'mm/day' },
      RH2M: { name: 'Relative Humidity', units: '%' },
      ALLSKY_KT: { name: 'Atmospheric Clearness Index', units: 'Fraction' },
      GWETTOP: { name: 'Top-Layer Soil Moisture', units: 'Fraction' }
    };

    const meta = varMeta[newRuleVar] || { name: newRuleVar, units: '' };

    onAddRule({
      variableKey: newRuleVar,
      variableName: meta.name,
      condition: newRuleCondition,
      thresholdValue: Number(newRuleThreshold),
      units: meta.units,
      severity: newRuleSeverity,
      title: newRuleTitle.trim() || `${newRuleVar} Threshold Exceedance (${newRuleCondition} ${newRuleThreshold} ${meta.units})`,
      rationale: newRuleRationale.trim() || `Real-time atmospheric telemetry breached empirical safety baseline at ${newRuleStation === 'ALL' ? 'monitored stations' : newRuleStation}.`,
      enabled: true,
      soundEnabled: true,
      desktopNotification: newRuleSeverity === 'critical',
      targetStation: newRuleStation,
      cooldownSeconds: 25
    });

    // Reset and close
    setNewRuleTitle('');
    setNewRuleRationale('');
    setShowAddRuleModal(false);
  };

  const handleExportCSV = () => {
    if (breaches.length === 0) return;
    const headers = ['ID', 'Timestamp', 'Formatted Time', 'Severity', 'Station', 'Variable', 'Observed Value', 'Condition', 'Threshold', 'Unit', 'Status', 'Physics Explanation'];
    const rows = breaches.map(b => [
      b.id,
      b.timestamp,
      `"${b.formattedTime}"`,
      b.severity,
      `"${b.locationName}"`,
      b.variableKey,
      b.currentValue,
      b.condition,
      b.thresholdValue,
      `"${b.units}"`,
      b.acknowledged ? 'ACKNOWLEDGED' : 'ACTIVE',
      `"${b.boundaryPhysicsExplanation.replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `EARTH_TRACE_Atmospheric_Breaches_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div 
      role="dialog"
      aria-modal="true"
      aria-label="Real-time atmospheric breach notification hub"
      className="fixed inset-0 z-50 overflow-hidden flex justify-end bg-black/60 backdrop-blur-sm transition-opacity"
    >
      {/* Sliding HUD Panel */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 220 }}
        className="w-full max-w-2xl bg-[#0B0D14] border-l border-[#252A35] h-full flex flex-col shadow-2xl relative text-[#F0EBDD]"
      >
        
        {/* TOP HUD BAR */}
        <div className="p-4 bg-[#11141C] border-b border-[#252A35] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#151922] border border-[#343A47] text-[#A6B7D4] relative">
              <Bell className="w-5 h-5" />
              {unacknowledgedCount > 0 && (
                <span className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-[#E5484D] text-[#0B0D14] font-mono text-[11px] font-medium rounded-full animate-pulse border border-[#E5484D]">
                  {unacknowledgedCount}
                </span>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-[#A6B7D4] font-medium flex items-center gap-1">
                  <Radio className={`w-3 h-3 ${isStreaming ? 'text-[#4CC38A] animate-pulse' : 'text-[#7A8296]'}`} />
                  {isStreaming ? 'Live telemetry stream' : 'Stream paused'}
                </span>
                <span className="text-[#7A8296] font-mono text-[11px]">· MERRA-2 L3</span>
              </div>
              <h2 className="text-base font-medium text-[#F0EBDD] flex items-center gap-2">
                <span>Atmospheric breach notification center</span>
              </h2>
            </div>
          </div>

          {/* Quick HUD Controls */}
          <div className="flex items-center gap-1.5 text-xs font-mono">
            <button
              onClick={onToggleStreaming}
              title={isStreaming ? "Pause live stream" : "Resume live stream"}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                isStreaming 
                  ? 'bg-[#4CC38A]/10 border-transparent text-[#4CC38A]' 
                  : 'bg-[#0E1118] border-[#252A35] text-[#A3A9B8]'
              }`}
            >
              <Zap className="w-4 h-4" />
            </button>

            <button
              onClick={onToggleMute}
              title={isMuted ? "Unmute alert sound" : "Mute alert sound"}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                !isMuted 
                  ? 'bg-[#151922] border-[#343A47] text-[#A6B7D4]' 
                  : 'bg-[#0E1118] border-[#252A35] text-[#7A8296]'
              }`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              onClick={onClose}
              className="p-1.5 bg-[#0E1118] hover:bg-[#151922] border border-[#252A35] text-[#A3A9B8] hover:text-[#F0EBDD] rounded-lg transition-colors cursor-pointer ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* TAB NAVIGATION & SIMULATION TRIGGER STRIP */}
        <div className="bg-[#11141C] border-b border-[#1B1F28] px-4 pt-3 pb-2 shrink-0 space-y-3">
          <div className="flex items-center justify-between gap-2 overflow-x-auto">
            <div className="flex items-center gap-1 bg-[#0E1118] p-1 rounded-xl border border-[#252A35]">
              <button
                onClick={() => setActiveTab('breaches')}
                className={`px-3 py-1.5 text-xs font-mono rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'breaches'
                    ? 'bg-[#1A1E28] text-[#F0EBDD] shadow-[inset_0_1px_0_rgba(240,235,221,0.06)]'
                    : 'text-[#A3A9B8] hover:text-[#F0EBDD]'
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Breach feed</span>
                {unacknowledgedCount > 0 && (
                  <span className={`px-1.5 py-0.5 rounded text-[11px] font-medium ${
                    activeTab === 'breaches' ? 'bg-[#0B0D14] text-[#F0EBDD]' : 'bg-[#E5484D]/30 text-[#E5484D]'
                  }`}>
                    {unacknowledgedCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('rules')}
                className={`px-3 py-1.5 text-xs font-mono rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'rules'
                    ? 'bg-[#1A1E28] text-[#F0EBDD] shadow-[inset_0_1px_0_rgba(240,235,221,0.06)]'
                    : 'text-[#A3A9B8] hover:text-[#F0EBDD]'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Threshold rules</span>
                <span className={`px-1.5 py-0.5 rounded text-[11px] font-medium ${
                  activeTab === 'rules' ? 'bg-[#0B0D14] text-[#F0EBDD]' : 'bg-[#151922] text-[#A3A9B8]'
                }`}>
                  {rules.filter(r => r.enabled).length}/{rules.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('probes')}
                className={`px-3 py-1.5 text-xs font-mono rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'probes'
                    ? 'bg-[#1A1E28] text-[#F0EBDD] shadow-[inset_0_1px_0_rgba(240,235,221,0.06)]'
                    : 'text-[#A3A9B8] hover:text-[#F0EBDD]'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>Live probes</span>
                <span className="w-2 h-2 rounded-full bg-[#4CC38A] animate-pulse"></span>
              </button>
            </div>

            {/* Test Simulation Quick Triggers */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-mono text-[#A3A9B8] hidden sm:inline">
                Simulate:
              </span>
              <button
                onClick={() => onTriggerSimulation('pm25_inversion')}
                title="Inject Inversion PM2.5 Spike (>85 µg/m³)"
                className="px-2 py-1 bg-[#E5484D]/10 hover:bg-[#E5484D]/10 border border-transparent text-[#E5484D] font-mono text-[11px] rounded transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Flame className="w-3 h-3 text-[#E5484D]" />
                <span>PM2.5 Spike</span>
              </button>
              <button
                onClick={() => onTriggerSimulation('stagnation_calm')}
                title="Inject Calm Stagnation (<1.5 m/s)"
                className="px-2 py-1 bg-[#F0B44D]/10 hover:bg-[#F0B44D]/10 border border-transparent text-[#F0B44D] font-mono text-[11px] rounded transition-colors flex items-center gap-1 cursor-pointer"
              >
                <AlertTriangle className="w-3 h-3 text-[#F0B44D]" />
                <span>Wind stagnation</span>
              </button>
            </div>
          </div>
        </div>

        {/* TAB 1: BREACHES FEED */}
        {activeTab === 'breaches' && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            
            {/* Filter & Action Toolbar */}
            <div className="bg-[#11141C] border border-[#252A35] rounded-xl p-3 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                {/* Search */}
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-[#7A8296] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search breaches by station, variable, or physics..."
                    value={filter.search}
                    onChange={(e) => setFilter(prev => ({ ...prev, search: e.target.value }))}
                    className="w-full bg-[#0E1118] border border-[#252A35] rounded-lg pl-8 pr-3 py-1 text-xs font-mono text-[#F0EBDD] placeholder-[#7A8296] focus:outline-none focus:border-[#A6B7D4]"
                  />
                </div>

                {/* Bulk Actions */}
                <div className="flex items-center gap-1.5 shrink-0 text-xs font-mono">
                  {unacknowledgedCount > 0 && (
                    <button
                      onClick={onAcknowledgeAll}
                      className="px-2.5 py-1 bg-[#4CC38A]/10 hover:bg-[#4CC38A]/30 border border-transparent text-[#4CC38A] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Acknowledge all</span>
                    </button>
                  )}
                  <button
                    onClick={handleExportCSV}
                    disabled={breaches.length === 0}
                    className="px-2.5 py-1 bg-[#151922] hover:bg-[#252A35] border border-[#252A35] text-[#F0EBDD] rounded-lg transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-40"
                    title="Export Breaches CSV"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export</span>
                  </button>
                  {breaches.length > 0 && (
                    <button
                      onClick={onClearBreaches}
                      className="p-1 hover:text-[#E5484D] text-[#7A8296] transition-colors"
                      title="Clear breach history"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Pills Filters */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#1B1F28] text-[11px] font-mono">
                <span className="text-[#7A8296]">Severity:</span>
                {(['ALL', 'critical', 'warning', 'advisory'] as const).map(sev => (
                  <button
                    key={sev}
                    onClick={() => setFilter(prev => ({ ...prev, severity: sev }))}
                    className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                      filter.severity === sev 
                        ? 'bg-[#1A1E28] text-[#F0EBDD] shadow-[inset_0_1px_0_rgba(240,235,221,0.06)]' 
                        : 'bg-[#0E1118] text-[#A3A9B8] hover:text-[#F0EBDD] border border-[#1B1F28]'
                    }`}
                  >
                    {sev.toUpperCase()}
                  </button>
                ))}

                <span className="text-[#7A8296] ml-2">Status:</span>
                {(['ALL', 'active', 'acknowledged'] as const).map(st => (
                  <button
                    key={st}
                    onClick={() => setFilter(prev => ({ ...prev, status: st }))}
                    className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                      filter.status === st 
                        ? 'bg-[#1A1E28] text-[#F0EBDD] shadow-[inset_0_1px_0_rgba(240,235,221,0.06)]' 
                        : 'bg-[#0E1118] text-[#A3A9B8] hover:text-[#F0EBDD] border border-[#1B1F28]'
                    }`}
                  >
                    {st.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Breaches List */}
            {filteredBreaches.length === 0 ? (
              <div className="bg-[#11141C] border border-[#252A35] rounded-xl p-8 text-center space-y-3">
                <ShieldCheck className="w-10 h-10 text-[#4CC38A] mx-auto opacity-70" />
                <h4 className="text-sm font-medium text-[#F0EBDD]">No atmospheric breaches recorded</h4>
                <p className="text-xs text-[#A3A9B8] max-w-md mx-auto">
                  All active satellite telemetry readings are currently within nominal thresholds. You can trigger a simulated breach using the quick actions above to test alert firing.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredBreaches.map((breach) => {
                  const isCritical = breach.severity === 'critical';
                  const isWarning = breach.severity === 'warning';

                  return (
                    <div
                      key={breach.id}
                      className={`bg-[#11141C] border rounded-xl p-4 transition relative overflow-hidden ${
                        !breach.acknowledged
                          ? isCritical
                            ? 'border-[#E5484D]/70 shadow-lg ring-1 ring-[#E5484D]/20'
                            : isWarning
                              ? 'border-[#F0B44D]/70 shadow-lg ring-1 ring-[#F0B44D]/20'
                              : 'border-[#A6B7D4]/70 shadow-lg ring-1 ring-[#A6B7D4]/20'
                          : 'border-[#1B1F28] opacity-80'
                      }`}
                    >
                      {/* Left Accent Bar */}
                      <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                        isCritical ? 'bg-[#E5484D]' : isWarning ? 'bg-[#F0B44D]' : 'bg-[#A6B7D4]'
                      }`} />

                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-medium  border ${
                              isCritical 
                                ? 'bg-[#E5484D]/10 text-[#E5484D] border-transparent' 
                                : isWarning 
                                  ? 'bg-[#F0B44D]/10 text-[#F0B44D] border-transparent' 
                                  : 'bg-[#A6B7D4]/10 text-[#A6B7D4] border-transparent'
                            }`}>
                              {breach.severity}
                            </span>

                            <span className="font-mono text-xs font-medium text-[#A6B7D4] bg-[#0E1118] px-1.5 py-0.5 rounded border border-[#252A35]">
                              {breach.variableKey}
                            </span>

                            <span className="text-xs font-medium text-[#F0EBDD] flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#A3A9B8]" />
                              <span>{breach.locationName}</span>
                            </span>

                            <span className="text-[11px] font-mono text-[#7A8296] flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>{breach.formattedTime}</span>
                            </span>
                          </div>

                          <h4 className="text-sm font-medium text-[#F0EBDD] pt-1">
                            {breach.title}
                          </h4>

                          {/* Measured Metric vs Threshold */}
                          <div className="flex items-baseline gap-2 font-mono text-xs">
                            <span className="text-[#A3A9B8]">Observed Value:</span>
                            <span className={`font-medium text-sm ${
                              isCritical ? 'text-[#E5484D]' : isWarning ? 'text-[#F0B44D]' : 'text-[#A6B7D4]'
                            }`}>
                              {breach.currentValue} {breach.units}
                            </span>
                            <span className="text-[#7A8296]">
                              (Limit: {breach.condition} {breach.thresholdValue} {breach.units})
                            </span>
                          </div>

                          {/* Physics Commentary */}
                          <p className="text-xs text-[#A3A9B8] leading-relaxed font-sans bg-[#0E1118] p-2.5 rounded-lg border border-[#1B1F28] mt-2">
                            {breach.boundaryPhysicsExplanation}
                          </p>
                        </div>

                        {/* Status / Acknowledge */}
                        <div className="shrink-0 flex flex-col items-end gap-2">
                          {!breach.acknowledged ? (
                            <button
                              onClick={() => onAcknowledgeBreach(breach.id)}
                              className="px-2.5 py-1 bg-[#4CC38A]/10 hover:bg-[#4CC38A]/30 border border-transparent text-[#4CC38A] rounded-lg text-xs font-mono font-medium transition-colors flex items-center gap-1 cursor-pointer shadow"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Acknowledge</span>
                            </button>
                          ) : (
                            <span className="text-[11px] font-mono text-[#7A8296] bg-[#0E1118] px-2 py-0.5 rounded border border-[#1B1F28] flex items-center gap-1">
                              <Check className="w-3 h-3 text-[#4CC38A]" />
                              <span>Acknowledged</span>
                            </span>
                          )}

                          <div className="flex items-center gap-1 text-[11px] font-mono">
                            <button
                              onClick={() => {
                                onSelectLayer(breach.variableKey);
                                onClose();
                              }}
                              className="text-[#A6B7D4] hover:text-[#F0EBDD] underline underline-offset-2 flex items-center gap-1 cursor-pointer"
                            >
                              <span>Layer</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </button>
                            <span className="text-[#7A8296]">·</span>
                            <button
                              onClick={() => {
                                onOpenTrend(breach.variableKey);
                                onClose();
                              }}
                              className="text-[#A3A9B8] hover:text-[#F0EBDD] underline underline-offset-2 flex items-center gap-1 cursor-pointer"
                            >
                              <span>Trend</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

        {/* TAB 2: THRESHOLD RULES CONFIGURATION */}
        {activeTab === 'rules' && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            
            {/* Header with New Rule & Reset Actions */}
            <div className="bg-[#11141C] border border-[#252A35] rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-xs font-medium text-[#F0EBDD]">
                  Configured atmospheric threshold rules
                </h4>
                <p className="text-[11px] text-[#A3A9B8]">
                  Rules actively evaluated against real-time MERRA-2 sensor streams.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono">
                <button
                  onClick={() => setShowAddRuleModal(true)}
                  className="px-3 py-1.5 bg-[#A6B7D4] hover:bg-[#B8C6DF] text-[#0B0D14] font-medium rounded-lg transition flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add custom rule</span>
                </button>
                <button
                  onClick={onResetRules}
                  className="px-2.5 py-1.5 bg-[#0E1118] hover:bg-[#151922] border border-[#252A35] text-[#A3A9B8] hover:text-[#F0EBDD] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                  title="Restore NASA & WHO Default Rules"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset defaults</span>
                </button>
              </div>
            </div>

            {/* Desktop Notification Banner */}
            <div className="bg-[#151922] border border-[#343A47] rounded-xl p-3 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#A6B7D4] shrink-0" />
                <span className="text-[#F0EBDD]">
                  Enable OS Desktop Notifications for critical atmospheric alerts.
                </span>
              </div>
              <button
                onClick={onRequestDesktopPermission}
                className="px-2.5 py-1 bg-[#A6B7D4] hover:bg-[#B8C6DF] text-[#0B0D14] font-medium font-mono rounded-lg transition-colors shrink-0 cursor-pointer"
              >
                Request permission
              </button>
            </div>

            {/* Rules List */}
            <div className="space-y-3">
              {rules.map((rule) => {
                const isCritical = rule.severity === 'critical';
                const isWarning = rule.severity === 'warning';

                return (
                  <div
                    key={rule.id}
                    className={`border rounded-xl p-4 transition ${
                      rule.enabled 
                        ? 'border-[#252A35] bg-[#11141C]' 
                        : 'border-[#1B1F28] opacity-60 bg-[#0E1118]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          {/* Enable/Disable Toggle */}
                          <label className="relative inline-flex items-center cursor-pointer mr-1">
                            <input
                              type="checkbox"
                              checked={rule.enabled}
                              onChange={() => onToggleRule(rule.id)}
                              className="sr-only peer"
                            />
                            <div className="w-8 h-4 bg-[#0E1118] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-[#F0EBDD] after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-[#F0EBDD] after:border-[#A3A9B8] after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-[#A6B7D4]"></div>
                          </label>

                          <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-medium  border ${
                            isCritical 
                              ? 'bg-[#E5484D]/10 text-[#E5484D] border-transparent' 
                              : isWarning 
                                ? 'bg-[#F0B44D]/10 text-[#F0B44D] border-transparent' 
                                : 'bg-[#A6B7D4]/10 text-[#A6B7D4] border-transparent'
                          }`}>
                            {rule.severity}
                          </span>

                          <span className="font-mono text-xs font-medium text-[#A6B7D4] bg-[#0E1118] px-1.5 py-0.5 rounded border border-[#252A35]">
                            {rule.variableKey}
                          </span>

                          <span className="text-[11px] font-mono text-[#A3A9B8]">
                            Station: <strong className="text-[#F0EBDD]">{rule.targetStation}</strong>
                          </span>
                        </div>

                        <h4 className="text-sm font-medium text-[#F0EBDD] pt-1">
                          {rule.title}
                        </h4>

                        {/* Interactive Threshold Number Adjuster */}
                        <div className="flex items-center gap-2 font-mono text-xs pt-1">
                          <span className="text-[#A3A9B8]">Trigger Threshold:</span>
                          <span className="font-medium text-[#F0EBDD]">{rule.condition}</span>
                          <input
                            type="number"
                            step={rule.variableKey === 'AOD550' || rule.variableKey === 'ALLSKY_KT' ? '0.05' : '1'}
                            value={rule.thresholdValue}
                            onChange={(e) => onUpdateRule({
                              ...rule,
                              thresholdValue: parseFloat(e.target.value) || 0
                            })}
                            className="w-20 bg-[#0E1118] border border-[#252A35] rounded px-2 py-0.5 text-[#A6B7D4] font-medium focus:outline-none focus:border-[#A6B7D4] text-center"
                          />
                          <span className="text-[#A3A9B8]">{rule.units}</span>
                        </div>

                        <p className="text-xs text-[#A3A9B8] leading-relaxed font-sans pt-1">
                          {rule.rationale}
                        </p>
                      </div>

                      {/* Rule Settings Toggles (Sound & Desktop & Delete) */}
                      <div className="flex items-center gap-2 text-xs font-mono self-end sm:self-start">
                        <button
                          onClick={() => onUpdateRule({ ...rule, soundEnabled: !rule.soundEnabled })}
                          title={rule.soundEnabled ? "Mute alert chime for this rule" : "Enable chime for this rule"}
                          className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                            rule.soundEnabled 
                              ? 'bg-[#151922] border-[#343A47] text-[#A6B7D4]' 
                              : 'bg-[#0E1118] border-[#1B1F28] text-[#7A8296]'
                          }`}
                        >
                          {rule.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                        </button>

                        <button
                          onClick={() => onUpdateRule({ ...rule, desktopNotification: !rule.desktopNotification })}
                          title={rule.desktopNotification ? "Disable desktop popups" : "Enable desktop popups"}
                          className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                            rule.desktopNotification 
                              ? 'bg-[#1A1E28] border-[#252A35] text-[#A3A9B8]' 
                              : 'bg-[#0E1118] border-[#1B1F28] text-[#7A8296]'
                          }`}
                        >
                          <Bell className="w-3.5 h-3.5" />
                        </button>

                        {rule.id.startsWith('rule-') && !DEFAULT_ATMOSPHERIC_RULES.some(d => d.id === rule.id) && (
                          <button
                            onClick={() => onDeleteRule(rule.id)}
                            className="p-1.5 bg-[#E5484D]/10 hover:bg-[#E5484D]/10 border border-transparent text-[#E5484D] rounded-lg transition-colors cursor-pointer"
                            title="Delete rule"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        )}

        {/* TAB 3: LIVE SENSOR PROBES TABLE */}
        {activeTab === 'probes' && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            
            <div className="bg-[#11141C] border border-[#252A35] rounded-xl p-3 flex items-center justify-between gap-3 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4CC38A] animate-pulse"></span>
                <span className="font-medium text-[#F0EBDD]">Live multi-sensor atmospheric grid</span>
              </div>
              <span className="text-[#A3A9B8] text-[11px]">Continuous MERRA-2 Fluctuation Tick</span>
            </div>

            <div className="bg-[#11141C] border border-[#252A35] rounded-xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="bg-[#0E1118] border-b border-[#252A35] text-[#A3A9B8] text-[11px]">
                    <tr>
                      <th className="p-3">Reference station</th>
                      <th className="p-3 text-right">PM2.5 (µg/m³)</th>
                      <th className="p-3 text-right">AOD (550nm)</th>
                      <th className="p-3 text-right">Temp (°C)</th>
                      <th className="p-3 text-right">Wind (m/s)</th>
                      <th className="p-3 text-right">RH (%)</th>
                      <th className="p-3 text-right">Rain (mm)</th>
                      <th className="p-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1B1F28]">
                    {liveReadings.map((reading) => {
                      const m = reading.metrics;
                      const hasPMSpike = m.PM25 > 75;
                      const hasWindStagnation = m.WS10M < 2.0;
                      const hasHeatwave = m.T2M > 40;
                      const isBreached = hasPMSpike || hasWindStagnation || hasHeatwave;

                      return (
                        <tr 
                          key={reading.locationName}
                          className={`hover:bg-[#1A1E28] transition-colors ${
                            isBreached ? 'bg-[#E5484D]/10' : ''
                          }`}
                        >
                          <td className="p-3">
                            <div className="font-medium text-[#F0EBDD]">{reading.locationName}</div>
                            <div className="text-[11px] text-[#7A8296]">{reading.region}</div>
                          </td>

                          {/* PM2.5 */}
                          <td className={`p-3 text-right font-medium ${
                            m.PM25 > 75 ? 'text-[#E5484D]' : m.PM25 > 35 ? 'text-[#F0B44D]' : 'text-[#4CC38A]'
                          }`}>
                            {m.PM25.toFixed(1)}
                          </td>

                          {/* AOD */}
                          <td className={`p-3 text-right ${m.AOD550 > 0.7 ? 'text-[#F0B44D] font-medium' : 'text-[#F0EBDD]'}`}>
                            {m.AOD550.toFixed(2)}
                          </td>

                          {/* Temp */}
                          <td className={`p-3 text-right ${m.T2M > 40 ? 'text-[#E5484D] font-medium' : 'text-[#F0EBDD]'}`}>
                            {m.T2M.toFixed(1)}°
                          </td>

                          {/* Wind */}
                          <td className={`p-3 text-right ${m.WS10M < 2.0 ? 'text-[#E5484D] font-medium' : 'text-[#A6B7D4]'}`}>
                            {m.WS10M.toFixed(1)}
                          </td>

                          {/* RH */}
                          <td className={`p-3 text-right ${m.RH2M > 88 ? 'text-[#A3A9B8] font-medium' : 'text-[#F0EBDD]'}`}>
                            {m.RH2M}%
                          </td>

                          {/* Rain */}
                          <td className="p-3 text-right text-[#F0EBDD]">
                            {m.PRECTOTCORR.toFixed(1)}
                          </td>

                          {/* Status */}
                          <td className="p-3 text-center">
                            {isBreached ? (
                              <span className="px-1.5 py-0.5 bg-[#E5484D]/10 text-[#E5484D] border border-transparent rounded text-[11px] font-medium">
                                BREACH
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.5 bg-[#4CC38A]/10 text-[#4CC38A] border border-transparent rounded text-[11px] font-medium">
                                NOMINAL
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* MODAL: ADD CUSTOM THRESHOLD RULE */}
        {showAddRuleModal && (
          <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md p-6 flex items-center justify-center">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-[#11141C] border border-[#343A47] rounded-xl max-w-lg w-full p-5 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#252A35] pb-3">
                <h3 className="text-sm font-medium text-[#F0EBDD] flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#A6B7D4]" />
                  <span>Create custom atmospheric rule</span>
                </h3>
                <button 
                  onClick={() => setShowAddRuleModal(false)}
                  className="text-[#A3A9B8] hover:text-[#F0EBDD]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateRule} className="space-y-3.5 text-xs font-mono">
                {/* Variable Selector */}
                <div>
                  <label className="text-[#A3A9B8] block mb-1">Target atmospheric variable</label>
                  <select
                    value={newRuleVar}
                    onChange={(e) => setNewRuleVar(e.target.value)}
                    className="w-full bg-[#0E1118] border border-[#252A35] rounded-lg p-2 text-[#F0EBDD] focus:outline-none focus:border-[#A6B7D4]"
                  >
                    <option value="PM25">PM2.5 Surface Particulate Matter (µg/m³)</option>
                    <option value="AOD550">Aerosol Optical Depth AOD (Index)</option>
                    <option value="T2M">Near-Surface Air Temperature (°C)</option>
                    <option value="WS10M">Atmospheric Wind Speed (m/s)</option>
                    <option value="PRECTOTCORR">Precipitation Scavenging (mm/day)</option>
                    <option value="RH2M">Relative Humidity (%)</option>
                    <option value="ALLSKY_KT">Atmospheric Clearness Index (Fraction)</option>
                    <option value="GWETTOP">Top-Layer Soil Moisture (Fraction)</option>
                  </select>
                </div>

                {/* Condition & Numerical Threshold */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[#A3A9B8] block mb-1">Condition</label>
                    <select
                      value={newRuleCondition}
                      onChange={(e) => setNewRuleCondition(e.target.value as AlertCondition)}
                      className="w-full bg-[#0E1118] border border-[#252A35] rounded-lg p-2 text-[#F0EBDD] focus:outline-none focus:border-[#A6B7D4]"
                    >
                      <option value=">">Exceeds (&gt;)</option>
                      <option value="<">Falls Below (&lt;)</option>
                      <option value=">=">Greater or Equal (&gt;=)</option>
                      <option value="<=">Less or Equal (&lt;=)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[#A3A9B8] block mb-1">Threshold value</label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={newRuleThreshold}
                      onChange={(e) => setNewRuleThreshold(parseFloat(e.target.value))}
                      className="w-full bg-[#0E1118] border border-[#252A35] rounded-lg p-2 text-[#F0EBDD] focus:outline-none focus:border-[#A6B7D4]"
                    />
                  </div>
                </div>

                {/* Severity & Target Station */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[#A3A9B8] block mb-1">Alert severity</label>
                    <select
                      value={newRuleSeverity}
                      onChange={(e) => setNewRuleSeverity(e.target.value as AlertSeverity)}
                      className="w-full bg-[#0E1118] border border-[#252A35] rounded-lg p-2 text-[#F0EBDD] focus:outline-none focus:border-[#A6B7D4]"
                    >
                      <option value="critical">Critical Hazard (Red)</option>
                      <option value="warning">Warning / Elevated (Amber)</option>
                      <option value="advisory">Advisory Notice (Powder Blue)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[#A3A9B8] block mb-1">Target station</label>
                    <select
                      value={newRuleStation}
                      onChange={(e) => setNewRuleStation(e.target.value)}
                      className="w-full bg-[#0E1118] border border-[#252A35] rounded-lg p-2 text-[#F0EBDD] focus:outline-none focus:border-[#A6B7D4]"
                    >
                      <option value="ALL">All Stations (Global)</option>
                      {PRESET_LOCATIONS.map(l => (
                        <option key={l.name} value={l.name}>{l.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="text-[#A3A9B8] block mb-1">Alert headline</label>
                  <input
                    type="text"
                    placeholder="e.g. Urban Basin High PM2.5 Accumulation"
                    value={newRuleTitle}
                    onChange={(e) => setNewRuleTitle(e.target.value)}
                    className="w-full bg-[#0E1118] border border-[#252A35] rounded-lg p-2 text-[#F0EBDD] placeholder-[#7A8296] focus:outline-none focus:border-[#A6B7D4]"
                  />
                </div>

                {/* Rationale */}
                <div>
                  <label className="text-[#A3A9B8] block mb-1">Atmospheric physics rationale</label>
                  <textarea
                    rows={2}
                    placeholder="Scientific explanation of the boundary layer or meteorological mechanism..."
                    value={newRuleRationale}
                    onChange={(e) => setNewRuleRationale(e.target.value)}
                    className="w-full bg-[#0E1118] border border-[#252A35] rounded-lg p-2 text-[#F0EBDD] placeholder-[#7A8296] focus:outline-none focus:border-[#A6B7D4] font-sans"
                  />
                </div>

                {/* Submit Buttons */}
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#252A35]">
                  <button
                    type="button"
                    onClick={() => setShowAddRuleModal(false)}
                    className="px-3 py-1.5 bg-[#0E1118] hover:bg-[#151922] text-[#A3A9B8] rounded-lg transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-[#A6B7D4] hover:bg-[#B8C6DF] text-[#0B0D14] font-medium rounded-lg transition-colors cursor-pointer shadow-sm"
                  >
                    Save rule
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

      </motion.div>
    </div>
  );
}
