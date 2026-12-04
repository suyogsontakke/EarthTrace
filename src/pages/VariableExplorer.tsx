/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { cardEntranceVariants } from '../lib/animationVariants';
import { 
  Layers, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  ShieldCheck, 
  Sparkles, 
  Activity, 
  MapPin, 
  Search,
  X,
  Compass,
  Radio,
  SlidersHorizontal,
  Bell,
  Volume2,
  VolumeX,
  Flame,
  AlertTriangle,
  Zap,
  Sliders
} from 'lucide-react';
import PageContainer from '../components/PageContainer';
import AtmosphericAlertToast from '../components/AtmosphericAlertToast';
import AtmosphericAlertCenterDrawer from '../components/AtmosphericAlertCenterDrawer';
import { PRESET_LOCATIONS } from '../lib/nasaPowerService';
import {
  AtmosphericRule,
  AtmosphericBreachEvent,
  AtmosphericStationReading
} from '../lib/atmosphericAlertTypes';
import {
  alertManager,
  generateStationTelemetry
} from '../services/atmosphericAlertService';

interface EnvironmentalLayer {
  id: string;
  name: string;
  variableKey: string;
  units: string;
  category: 'Air Quality & Aerosols' | 'Thermal & Boundary Layer' | 'Hydrometeorology & Cleansing';
  sensor: string;
  platform: string;
  resolution: string;
  temporalCoverage: string;
  nominalRange: string;
  thresholds: { label: string; value: string; color: string }[];
  gradient: string;
  legendTicks: string[];
  description: string;
  boundaryPhysics: string;
  healthImpact: string;
  defaultOpacity: number;
  isActive: boolean;
  isGriddedSpatial: boolean;
}

const INITIAL_LAYERS: EnvironmentalLayer[] = [
  {
    id: 'pm25',
    name: 'PM2.5 Surface Particulate Matter Column',
    variableKey: 'PM25',
    units: 'µg/m³',
    category: 'Air Quality & Aerosols',
    sensor: 'MODIS Aqua/Terra & Ground Photometer Assimilation',
    platform: 'NASA MERRA-2 Atmospheric Reanalysis',
    resolution: '0.5° × 0.625° Grid (~50 km)',
    temporalCoverage: '2001–2025 Daily Continuous',
    nominalRange: '0 to 350+ µg/m³',
    thresholds: [
      { label: 'Good (WHO Target)', value: '0 - 15 µg/m³', color: '#4CC38A' },
      { label: 'Moderate', value: '15 - 35 µg/m³', color: '#F0B44D' },
      { label: 'Unhealthy', value: '35 - 75 µg/m³', color: '#D28B71' },
      { label: 'Severe Inversion', value: '> 75 µg/m³', color: '#E5484D' }
    ],
    gradient: 'linear-gradient(to right, #10b981 0%, #84cc16 20%, #eab308 40%, #f97316 60%, #ef4444 80%, #7e22ce 100%)',
    legendTicks: ['0', '15', '35', '75', '150+'],
    description: 'Fine respirable particulate matter with aerodynamic diameter ≤ 2.5 µm. Penetrates deeply into pulmonary alveoli and systemic arterial circulation.',
    boundaryPhysics: 'Accumulation is heavily controlled by thermal boundary layer dynamics. Nocturnal radiation cooling creates strong temperature inversion lids, trapping emissions in a shallow 150m surface layer.',
    healthImpact: 'WHO Guideline: 5 µg/m³ annual mean; 15 µg/m³ 24-hr mean. Extended exposure induces chronic cardiopulmonary mortality and systemic inflammation.',
    defaultOpacity: 85,
    isActive: true,
    isGriddedSpatial: true
  },
  {
    id: 'aod',
    name: 'Aerosol Optical Depth (AOD at 550nm)',
    variableKey: 'AOD550',
    units: 'Index (0.0 to 2.5)',
    category: 'Air Quality & Aerosols',
    sensor: 'MODIS, VIIRS, MISR & AERONET Sunphotometers',
    platform: 'NASA GMAO Atmospheric Aerosol Group',
    resolution: '0.5° × 0.625° Grid',
    temporalCoverage: '2001–2025 Daily',
    nominalRange: '0.02 to 2.50',
    thresholds: [
      { label: 'Clean Atmosphere', value: '< 0.10', color: '#A6B7D4' },
      { label: 'Moderate Haze', value: '0.10 - 0.35', color: '#F0B44D' },
      { label: 'Dense Smog / Dust', value: '0.35 - 0.70', color: '#D28B71' },
      { label: 'Extreme Smoke Plume', value: '> 0.70', color: '#E5484D' }
    ],
    gradient: 'linear-gradient(to right, #06b6d4 0%, #3b82f6 30%, #eab308 60%, #f97316 80%, #dc2626 100%)',
    legendTicks: ['0.0', '0.2', '0.5', '1.0', '2.5'],
    description: 'Dimensionless integral extinction coefficient of solar radiation at 550 nm across the entire vertical atmospheric column from ground to top-of-atmosphere.',
    boundaryPhysics: 'Direct proxy for total columnar particulate loading. High AOD combined with low boundary layer height signals hazardous ground-level PM2.5 concentrations.',
    healthImpact: 'Values above 0.40 correlate with substantial visibility reduction (< 3 km) and acute respiratory discomfort across urban basins.',
    defaultOpacity: 70,
    isActive: true,
    isGriddedSpatial: true
  },
  {
    id: 't2m',
    name: 'Near-Surface Air Temperature (T2M)',
    variableKey: 'T2M',
    units: '°C',
    category: 'Thermal & Boundary Layer',
    sensor: 'AIRS / CERES Sounders & Radiosonde In-Situ Array',
    platform: 'NASA POWER MERRA-2 Modern Assimilation',
    resolution: '0.5° × 0.625° Grid (~50 km)',
    temporalCoverage: '1981–2025 Daily Continuous',
    nominalRange: '-40 °C to +52 °C',
    thresholds: [
      { label: 'Sub-Zero', value: '< 0 °C', color: '#A6B7D4' },
      { label: 'Temperate', value: '10 - 24 °C', color: '#4CC38A' },
      { label: 'Warm Subtropical', value: '25 - 34 °C', color: '#F0B44D' },
      { label: 'Extreme Heatwave', value: '> 40 °C', color: '#E5484D' }
    ],
    gradient: 'linear-gradient(to right, #0284c7 0%, #06b6d4 25%, #10b981 50%, #f59e0b 75%, #ef4444 100%)',
    legendTicks: ['-10°', '5°', '20°', '32°', '45°+'],
    description: 'Ambient kinetic temperature at 2 meters above terrain surface, representing the thermodynamic baseline of surface-atmosphere energy exchange.',
    boundaryPhysics: 'Drives thermal buoyancy convection and diurnal planetary boundary layer (PBL) expansion. In inland basins (Nagpur), extreme summer heating elevates PBL to 3,000m while winter cooling suppresses it to <200m.',
    healthImpact: 'Heat stress and thermal exhaustion indices scale exponentially when T2M exceeds 38°C with concurrent relative humidity > 50%.',
    defaultOpacity: 80,
    isActive: true,
    isGriddedSpatial: true
  },
  {
    id: 'ws10m',
    name: 'Atmospheric Wind Speed & Horizontal Dispersion (WS10M)',
    variableKey: 'WS10M',
    units: 'm/s',
    category: 'Thermal & Boundary Layer',
    sensor: 'Scatterometer Satellite Array & Coastal Doppler Radars',
    platform: 'MERRA-2 Planetary Boundary Layer Turbulence Module',
    resolution: '0.5° × 0.625° Grid',
    temporalCoverage: '2001–2025 Daily',
    nominalRange: '0.2 to 28.0 m/s',
    thresholds: [
      { label: 'Stagnant Calm (Hazardous)', value: '< 2.0 m/s', color: '#E5484D' },
      { label: 'Light Breeze', value: '2.0 - 4.5 m/s', color: '#F0B44D' },
      { label: 'Moderate Ventilation', value: '4.5 - 8.0 m/s', color: '#4CC38A' },
      { label: 'High Atmospheric Advection', value: '> 8.0 m/s', color: '#A6B7D4' }
    ],
    gradient: 'linear-gradient(to right, #ef4444 0%, #f59e0b 30%, #10b981 65%, #06b6d4 100%)',
    legendTicks: ['0', '2', '5', '8', '15+'],
    description: 'Horizontal wind velocity magnitude 10 meters above surface. The primary meteorological driver of horizontal particulate advection and ventilation.',
    boundaryPhysics: 'Wind speeds below 2.0 m/s induce atmospheric stagnation crises. When horizontal transport is muted and vertical mixing is blocked, local PM2.5 accumulates at over 15 µg/m³ per hour.',
    healthImpact: 'Stagnant winds (<2 m/s) coincide with 84% of extreme particulate pollution emergencies recorded across continental plains.',
    defaultOpacity: 65,
    isActive: true,
    isGriddedSpatial: true
  },
  {
    id: 'prectotcorr',
    name: 'Precipitation Scavenging & Wet Deposition (PRECTOTCORR)',
    variableKey: 'PRECTOTCORR',
    units: 'mm/day',
    category: 'Hydrometeorology & Cleansing',
    sensor: 'GPM (Global Precipitation Measurement) & TRMM Ku/Ka Radar',
    platform: 'MERRA-2 Bias-Corrected GPCP V2.3 Assimilation',
    resolution: '0.5° × 0.625° Grid',
    temporalCoverage: '2001–2025 Daily',
    nominalRange: '0.0 to 95.0 mm/day',
    thresholds: [
      { label: 'Zero Rain (Dry Atmosphere)', value: '0 mm/day', color: '#7A8296' },
      { label: 'Light Shower', value: '0.1 - 5 mm/day', color: '#A6B7D4' },
      { label: 'Moderate Rain (Washout Active)', value: '5 - 20 mm/day', color: '#8296B5' },
      { label: 'Intense Monsoonal Deluge', value: '> 25 mm/day', color: '#D28B71' }
    ],
    gradient: 'linear-gradient(to right, #334155 0%, #38bdf8 30%, #0284c7 65%, #6366f1 100%)',
    legendTicks: ['0', '2', '10', '25', '50+'],
    description: 'Daily precipitation rate representing the most effective natural tropospheric scrubbing mechanism for water-soluble aerosols and fine particulate matter.',
    boundaryPhysics: 'Wet scavenging (rainout within clouds and washout below clouds) removes up to 75% of atmospheric PM2.5 mass within 4 hours of convective precipitation onset.',
    healthImpact: 'Post-monsoon seasonal transitions frequently see air quality improve from Severe to Good within 24 hours of sustained rainfall.',
    defaultOpacity: 75,
    isActive: true,
    isGriddedSpatial: true
  },
  {
    id: 'rh2m',
    name: 'Relative Humidity & Hygroscopic Aerosol Growth (RH2M)',
    variableKey: 'RH2M',
    units: '%',
    category: 'Hydrometeorology & Cleansing',
    sensor: 'AIRS Sounder Infrared Profiler',
    platform: 'NASA MERRA-2 Humidity Engine',
    resolution: '0.5° × 0.625° Grid',
    temporalCoverage: '2001–2025 Daily',
    nominalRange: '8% to 100%',
    thresholds: [
      { label: 'Arid / Dry', value: '< 30%', color: '#F0B44D' },
      { label: 'Optimal Human Comfort', value: '40 - 60%', color: '#4CC38A' },
      { label: 'High Moisture (Hygroscopic Swelling)', value: '70 - 85%', color: '#A6B7D4' },
      { label: 'Saturated Fog / Smog Formation', value: '> 90%', color: '#D28B71' }
    ],
    gradient: 'linear-gradient(to right, #f59e0b 0%, #10b981 35%, #06b6d4 70%, #8b5cf6 100%)',
    legendTicks: ['10%', '35%', '60%', '80%', '100%'],
    description: 'Ratio of water vapor partial pressure to saturation vapor pressure at 2m height.',
    boundaryPhysics: 'When RH exceeds 70%, deliquescent sulfate and nitrate particles absorb atmospheric moisture, swelling rapidly in diameter and transitioning from PM1.0 into light-scattering PM2.5.',
    healthImpact: 'High humidity combined with elevated PM2.5 produces toxic acidic aerosol droplets that aggravate bronchial asthma and COPD.',
    defaultOpacity: 60,
    isActive: true,
    isGriddedSpatial: true
  },
  {
    id: 'allsky_kt',
    name: 'Atmospheric Clearness Index (ALLSKY_KT)',
    variableKey: 'ALLSKY_KT',
    units: 'Fraction (0.0 to 1.0)',
    category: 'Air Quality & Aerosols',
    sensor: 'CERES Satellite Radiometer & Solar Pyranometer Grid',
    platform: 'NASA POWER Surface Radiation Budget (SRB)',
    resolution: '0.5° × 0.625° Grid',
    temporalCoverage: '2001–2025 Daily',
    nominalRange: '0.08 to 0.82',
    thresholds: [
      { label: 'Opaque Smog / Overcast', value: '< 0.30', color: '#7A8296' },
      { label: 'Moderate Transmissivity', value: '0.30 - 0.55', color: '#F0B44D' },
      { label: 'Clear Sky Irradiance', value: '> 0.65', color: '#4CC38A' }
    ],
    gradient: 'linear-gradient(to right, #475569 0%, #64748b 30%, #eab308 70%, #facc15 100%)',
    legendTicks: ['0.1', '0.3', '0.5', '0.7', '0.8+'],
    description: 'Ratio of downwelling surface global solar irradiance to extraterrestrial solar irradiance at the top of the atmospheric column.',
    boundaryPhysics: 'Directly sensitive to aerosol extinction and cloud optical depth. Persistent drops in Kt under cloud-free conditions confirm heavy aerosol pollution.',
    healthImpact: 'Dimming of surface ultraviolet radiation alters photo-chemical smog generation and reduces natural vitamin D synthesis.',
    defaultOpacity: 50,
    isActive: false,
    isGriddedSpatial: true
  },
  {
    id: 'gwettop',
    name: 'Top-Layer Soil Moisture & Dust Resuspension (GWETTOP)',
    variableKey: 'GWETTOP',
    units: 'Fraction (0.0 to 1.0)',
    category: 'Hydrometeorology & Cleansing',
    sensor: 'SMAP (Soil Moisture Active Passive) & AMSR-2',
    platform: 'MERRA-2 Catchment Land Surface Model',
    resolution: '0.5° × 0.625° Grid',
    temporalCoverage: '2001–2025 Daily',
    nominalRange: '0.02 to 0.98',
    thresholds: [
      { label: 'Hyper-Arid (Dust Risk High)', value: '< 0.15', color: '#E5484D' },
      { label: 'Dry Surface', value: '0.15 - 0.35', color: '#F0B44D' },
      { label: 'Adequate Moisture', value: '0.35 - 0.70', color: '#4CC38A' },
      { label: 'Saturated Soil', value: '> 0.70', color: '#A6B7D4' }
    ],
    gradient: 'linear-gradient(to right, #b45309 0%, #d97706 30%, #10b981 70%, #06b6d4 100%)',
    legendTicks: ['0.0', '0.2', '0.4', '0.7', '1.0'],
    description: 'Volumetric soil moisture in top 5 cm surface crust, dictating aeolian dust emission thresholds and surface latent heat flux.',
    boundaryPhysics: 'When topsoil moisture drops below 0.15, aerodynamic shear stress easily lofts mineral dust into the boundary layer, massively spiking local PM10 and PM2.5.',
    healthImpact: 'Mineral dust plumes carry silica and trace fungal spores, triggering severe allergic rhinitis and desert lung syndrome.',
    defaultOpacity: 50,
    isActive: false,
    isGriddedSpatial: true
  }
];

export default function VariableExplorer() {
  const navigate = useNavigate();
  const [layers, setLayers] = useState<EnvironmentalLayer[]>(INITIAL_LAYERS);
  const [selectedLayerId, setSelectedLayerId] = useState<string>('pm25');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [testLocation, setTestLocation] = useState(PRESET_LOCATIONS[0]); // Nagpur default

  // --- Real-time Notification & Threshold Monitoring State ---
  const [rules, setRules] = useState<AtmosphericRule[]>(() => alertManager.getRules());
  const [breaches, setBreaches] = useState<AtmosphericBreachEvent[]>(() => alertManager.getBreaches());
  const [isAlertCenterOpen, setIsAlertCenterOpen] = useState(false);
  const [isSoundMuted, setIsSoundMuted] = useState<boolean>(() => alertManager.isMuted());
  const [isStreaming, setIsStreaming] = useState<boolean>(true);
  const [streamTick, setStreamTick] = useState<number>(0);
  
  // Real-time live readings across reference stations
  const [liveReadings, setLiveReadings] = useState<AtmosphericStationReading[]>(() => 
    PRESET_LOCATIONS.map(station => generateStationTelemetry(station))
  );

  const activeLayer = layers.find(l => l.id === selectedLayerId) || layers[0];
  const activeCount = layers.filter(l => l.isActive).length;

  // Active breach counts
  const unreadBreachesCount = breaches.filter(b => !b.acknowledged).length;
  const criticalBreachesCount = breaches.filter(b => !b.acknowledged && b.severity === 'critical').length;

  // Check if active layer currently has an unacknowledged breach
  const activeLayerBreach = breaches.find(
    b => !b.acknowledged && b.variableKey === activeLayer.variableKey
  );

  // Real-Time Telemetry Stream Loop (runs every 2.5s)
  useEffect(() => {
    if (!isStreaming) return;

    const interval = setInterval(() => {
      setStreamTick(t => t + 1);

      // Generate new readings for preset stations
      const updatedReadings = PRESET_LOCATIONS.map(station => 
        generateStationTelemetry(station)
      );
      setLiveReadings(updatedReadings);

      // Evaluate each station's reading against configured threshold rules
      let detectedAny = false;
      for (const reading of updatedReadings) {
        const newEvents = alertManager.evaluateReading(reading);
        if (newEvents.length > 0) {
          detectedAny = true;
        }
      }

      if (detectedAny) {
        setBreaches([...alertManager.getBreaches()]);
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [isStreaming]);

  // Current live metric for active layer at testLocation
  const currentStationReading = liveReadings.find(r => r.locationName === testLocation.name) || liveReadings[0];
  const currentMetricValue = currentStationReading 
    ? (currentStationReading.metrics as any)[activeLayer.variableKey] ?? 0
    : 0;

  // Handlers for Alert Management
  const handleAcknowledgeBreach = useCallback((id: string) => {
    alertManager.acknowledgeBreach(id);
    setBreaches([...alertManager.getBreaches()]);
  }, []);

  const handleAcknowledgeAll = useCallback(() => {
    alertManager.acknowledgeAll();
    setBreaches([...alertManager.getBreaches()]);
  }, []);

  const handleDismissToast = useCallback((id: string) => {
    alertManager.dismissToast(id);
    setBreaches([...alertManager.getBreaches()]);
  }, []);

  const handleClearBreaches = useCallback(() => {
    alertManager.clearBreachHistory();
    setBreaches([]);
  }, []);

  const handleToggleRule = useCallback((ruleId: string) => {
    alertManager.toggleRule(ruleId);
    setRules([...alertManager.getRules()]);
  }, []);

  const handleUpdateRule = useCallback((rule: AtmosphericRule) => {
    alertManager.updateRule(rule);
    setRules([...alertManager.getRules()]);
  }, []);

  const handleAddRule = useCallback((ruleData: Omit<AtmosphericRule, 'id'>) => {
    alertManager.addRule(ruleData);
    setRules([...alertManager.getRules()]);
  }, []);

  const handleDeleteRule = useCallback((ruleId: string) => {
    alertManager.deleteRule(ruleId);
    setRules([...alertManager.getRules()]);
  }, []);

  const handleResetRules = useCallback(() => {
    const defaultRules = alertManager.resetRulesToDefault();
    setRules([...defaultRules]);
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextState = !isSoundMuted;
    alertManager.setMuted(nextState);
    setIsSoundMuted(nextState);
  }, [isSoundMuted]);

  const handleTriggerSimulation = useCallback((type: 'pm25_inversion' | 'stagnation_calm' | 'heatwave' | 'dense_smog', stationName?: string) => {
    alertManager.triggerSimulatedBreach(type, stationName || testLocation.name);
    setBreaches([...alertManager.getBreaches()]);
  }, [testLocation.name]);

  const handleSelectLayerByVarKey = useCallback((variableKey: string) => {
    const layer = layers.find(l => l.variableKey === variableKey);
    if (layer) {
      setSelectedLayerId(layer.id);
    }
  }, [layers]);

  const handleOpenTrend = useCallback((variableKey: string) => {
    navigate(`/trend-detective?param=${variableKey}`);
  }, [navigate]);

  // Toggle layer visibility
  const toggleLayerActive = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setLayers(prev => prev.map(l => l.id === id ? { ...l, isActive: !l.isActive } : l));
  };

  // Update layer opacity
  const setLayerOpacity = (id: string, opacity: number) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, defaultOpacity: opacity } : l));
  };

  // Reset all layers
  const clearAllLayers = () => {
    setLayers(prev => prev.map(l => ({ ...l, isActive: false })));
  };

  const activateAllLayers = () => {
    setLayers(prev => prev.map(l => ({ ...l, isActive: true })));
  };

  // Filtered layers
  const filteredLayers = layers.filter(l => {
    const matchesCat = categoryFilter === 'ALL' || l.category === categoryFilter;
    const matchesQuery = !searchQuery.trim() || 
      l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.variableKey.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.sensor.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  return (
    <PageContainer title="Environmental layers">
      <div className="space-y-5 relative">

        {/* FLOATING HUD TOAST NOTIFICATIONS FOR REAL-TIME BREACHES */}
        <AtmosphericAlertToast
          breaches={breaches}
          onAcknowledge={handleAcknowledgeBreach}
          onDismiss={handleDismissToast}
          onSelectLayer={handleSelectLayerByVarKey}
          onOpenTrend={handleOpenTrend}
          onOpenCenter={() => setIsAlertCenterOpen(true)}
          isMuted={isSoundMuted}
          onToggleMute={handleToggleMute}
        />

        {/* 1. TOP TELEMETRY CONTROL BAR & NOTIFICATION HUB TRIGGER */}
        <motion.div 
          variants={cardEntranceVariants}
          initial="hidden"
          animate="visible"
          className="bg-[#11141C] border border-[#252A35] rounded-xl p-4 relative overflow-hidden"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
            {/* Left: Window Dots & Header */}
            <div className="flex items-center gap-3">
              {/* Mac Traffic Lights */}
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-3 h-3 rounded-full bg-[#E5484D] inline-block shadow-sm"></span>
                <span className="w-3 h-3 rounded-full bg-[#F0B44D] inline-block shadow-sm"></span>
                <span className="w-3 h-3 rounded-full bg-[#4CC38A] inline-block shadow-sm"></span>
              </div>

              <div className="h-5 w-px bg-[#252A35] hidden sm:block"></div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-mono text-[#A6B7D4] font-medium flex items-center gap-1.5">
                    <Radio className="w-3 h-3 text-[#A6B7D4]" />
                    NASA Earth Observing System (EOS)
                  </span>
                  <span className="px-1.5 py-0.5 bg-[#0E1118] text-[#A6B7D4] text-[11px] font-mono rounded border border-[#252A35] font-semibold">
                    ACTIVE LAYERS: {activeCount} / {layers.length}
                  </span>
                  {/* Live Stream Ticker Indicator */}
                  <span className={`px-2 py-0.5 text-[11px] font-mono rounded border flex items-center gap-1 font-medium ${
                    isStreaming 
                      ? 'bg-[#4CC38A]/10 border-[#4CC38A]/40 text-[#4CC38A]' 
                      : 'bg-[#0E1118] border-[#252A35] text-[#7A8296]'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${isStreaming ? 'bg-[#4CC38A] animate-pulse' : 'bg-[#7A8296]'}`}></span>
                    <span>{isStreaming ? `LIVE STREAM (2.5s · #${streamTick})` : 'STREAM PAUSED'}</span>
                  </span>
                </div>
                <h1 className="text-lg sm:text-xl font-medium text-[#F0EBDD] tracking-tight flex items-center gap-2 mt-0.5">
                  <span>Environmental & Atmospheric Layers Deck</span>
                  <span className="text-xs font-mono font-normal text-[#A3A9B8] hidden sm:inline">
                    · Real-Time Threshold Detection Engine
                  </span>
                </h1>
              </div>
            </div>

            {/* Right: Notification Center Trigger & Quick Actions */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              
              {/* PRIMARY NOTIFICATION SYSTEM BUTTON */}
              <button
                onClick={() => setIsAlertCenterOpen(true)}
                className={`px-3 py-1.5 rounded-lg border font-medium flex items-center gap-2 transition cursor-pointer relative  ${
                  unreadBreachesCount > 0
                    ? criticalBreachesCount > 0
                      ? 'bg-[#E5484D]/15 text-[#E5484D] border-[#E5484D] ring-1 ring-[#E5484D]/30'
                      : 'bg-[#F0B44D]/15 text-[#F0B44D] border-[#F0B44D] ring-1 ring-[#F0B44D]/30'
                    : 'bg-[#0E1118] text-[#A6B7D4] border-[#252A35] hover:bg-[#151922]'
                }`}
                title="Open Atmospheric Breach Notification Center"
              >
                <div className="relative">
                  <Bell className={`w-4 h-4 ${unreadBreachesCount > 0 ? 'text-[#E5484D] ' : 'text-[#A6B7D4]'}`} />
                  {unreadBreachesCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-2 h-2 rounded-full bg-[#E5484D]"></span>
                  )}
                </div>
                <span>
                  {unreadBreachesCount > 0 
                    ? `${unreadBreachesCount} Threshold ${unreadBreachesCount === 1 ? 'Alert' : 'Alerts'}` 
                    : 'Alerts & Rules'}
                </span>
                {unreadBreachesCount > 0 && (
                  <span className="px-1.5 py-0.5 bg-[#E5484D] text-[#0B0D14] rounded text-[11px] font-medium">
                    {unreadBreachesCount}
                  </span>
                )}
              </button>

              {/* Quick Breach Simulation Test Trigger */}
              <button
                onClick={() => handleTriggerSimulation('pm25_inversion')}
                title="Test real-time alert trigger: inject simulated PM2.5 inversion spike"
                className="px-2.5 py-1.5 bg-[#0E1118] hover:bg-[#151922] text-[#E5484D] border border-[#E5484D]/40 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5 text-[#E5484D]" />
                <span className="hidden sm:inline">Test Inversion Alert</span>
                <span className="sm:hidden">Test Alert</span>
              </button>

              {/* Sound Toggle */}
              <button
                onClick={handleToggleMute}
                title={isSoundMuted ? "Unmute alert chime" : "Mute alert chime"}
                className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                  !isSoundMuted 
                    ? 'bg-[#151922] border-[#A6B7D4]/50 text-[#A6B7D4] hover:bg-[#1A1E28]' 
                    : 'bg-[#0E1118] border-[#1B1F28] text-[#7A8296] hover:text-[#F0EBDD]'
                }`}
              >
                {isSoundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <button
                onClick={activateAllLayers}
                className="px-2.5 py-1.5 bg-[#0E1118] hover:bg-[#151922] text-[#A6B7D4] border border-[#252A35] rounded-lg transition-colors cursor-pointer"
              >
                Enable All
              </button>
              <button
                onClick={clearAllLayers}
                className="px-2.5 py-1.5 bg-[#0E1118] hover:bg-[#151922] text-[#A3A9B8] hover:text-[#F0EBDD] border border-[#252A35] rounded-lg transition-colors cursor-pointer"
              >
                Clear All
              </button>
              <Link
                to="/earth-explorer"
                className="px-3.5 py-1.5 bg-[#A6B7D4] hover:bg-[#b8c7e0] text-[#0B0D14] font-medium rounded-lg transition shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5 text-[#0B0D14]" />
                <span>Geospatial Map</span>
              </Link>
            </div>
          </div>

          {/* Sub-toolbar: Search & Category Tabs */}
          <div className="mt-4 pt-3 border-t border-[#252A35] flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#7A8296]" />
              <input
                type="text"
                placeholder="Search atmospheric layers, sensors, or units..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#0E1118] border border-[#252A35] rounded-lg pl-9 pr-3 py-1.5 text-xs font-mono text-[#F0EBDD] placeholder-[#7A8296] focus:outline-none focus:border-[#A6B7D4] transition-colors"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A8296] hover:text-[#F0EBDD]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              {[
                { id: 'ALL', label: 'All Layers (8)' },
                { id: 'Air Quality & Aerosols', label: 'Air Quality & PM2.5' },
                { id: 'Thermal & Boundary Layer', label: 'Thermal & Winds' },
                { id: 'Hydrometeorology & Cleansing', label: 'Hydrology & Rain' },
              ].map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`px-3 py-1 text-xs font-mono rounded-lg transition cursor-pointer whitespace-nowrap ${
                    categoryFilter === cat.id
                      ? 'bg-[#A6B7D4] text-[#0B0D14] font-medium shadow-sm'
                      : 'bg-[#0E1118] text-[#A3A9B8] hover:text-[#F0EBDD] hover:bg-[#151922] border border-[#252A35]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* 2. MAIN WORKSPACE: DUAL SPLIT (LAYER CARDS DECK & DEEP DIVE TELEMETRY) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          
          {/* LEFT COLUMN: INTERACTIVE LAYER STACK */}
          <motion.div 
            variants={cardEntranceVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-5 space-y-3"
          >
            <div className="flex items-center justify-between text-xs font-mono text-[#A3A9B8] px-1">
              <span className="font-medium text-[#A6B7D4] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#A6B7D4]" />
                <span>Selectable Layer Deck</span>
              </span>
              <span>{filteredLayers.length} Available</span>
            </div>

            <div className="space-y-2.5 max-h-[calc(100vh-250px)] overflow-y-auto pr-1">
              {filteredLayers.map((layer) => {
                const isSelected = layer.id === activeLayer.id;
                const layerBreach = breaches.find(b => !b.acknowledged && b.variableKey === layer.variableKey);

                return (
                  <div
                    key={layer.id}
                    onClick={() => setSelectedLayerId(layer.id)}
                    className={`rounded-xl border p-3.5 transition cursor-pointer relative overflow-hidden ${
                      isSelected
                        ? 'bg-[#151922] border-[#A6B7D4]  ring-1 ring-[#A6B7D4]/30'
                        : 'bg-[#11141C] border-[#252A35] hover:border-[#343A47] hover:bg-[#1A1E28]'
                    }`}
                  >
                    {/* Active Layer Side Accent Strip */}
                    {layer.isActive && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#A6B7D4]"></div>
                    )}

                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-medium text-[#A6B7D4] bg-[#0E1118] px-1.5 py-0.5 rounded border border-[#252A35]">
                            {layer.variableKey}
                          </span>
                          <span className="text-[11px] font-mono text-[#7A8296] truncate">
                            {layer.category}
                          </span>
                          
                          {/* Live Breach Alert Badge on Card if active */}
                          {layerBreach && (
                            <span className="px-1.5 py-0.5 bg-[#E5484D]/15 text-[#E5484D] border border-[#E5484D] rounded font-mono text-[11px] font-medium flex items-center gap-1">
                              <AlertTriangle className="w-2.5 h-2.5 text-[#E5484D]" />
                              <span>BREACH DETECTED</span>
                            </span>
                          )}
                        </div>

                        <h3 className="text-sm font-semibold text-[#F0EBDD] tracking-tight mt-1 truncate">
                          {layer.name}
                        </h3>
                        <div className="flex items-center gap-3 text-[11px] font-mono text-[#A3A9B8] mt-1">
                          <span>Unit: <strong className="text-[#F0EBDD]">{layer.units}</strong></span>
                          <span>·</span>
                          <span className="text-[#4CC38A] font-semibold">{layer.platform.split(' ')[0]} L3</span>
                        </div>
                      </div>

                      {/* On/Off Toggle Switch */}
                      <button
                        onClick={(e) => toggleLayerActive(layer.id, e)}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 border ${
                          layer.isActive
                            ? 'bg-[#4CC38A]/15 text-[#4CC38A] border-[#4CC38A]/50 hover:bg-[#4CC38A]/25'
                            : 'bg-[#0E1118] text-[#7A8296] border-[#1B1F28] hover:text-[#F0EBDD]'
                        }`}
                        title={layer.isActive ? "Hide Layer" : "Show Layer"}
                      >
                        {layer.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Gradient Color Ramp Bar Preview */}
                    <div className="mt-3 space-y-1">
                      <div 
                        className="h-2 rounded-full w-full opacity-90 shadow-inner"
                        style={{ background: layer.gradient }}
                      ></div>
                      <div className="flex justify-between text-[11px] font-mono text-[#7A8296]">
                        <span>{layer.legendTicks[0]}</span>
                        <span>{layer.legendTicks[Math.floor(layer.legendTicks.length / 2)]}</span>
                        <span>{layer.legendTicks[layer.legendTicks.length - 1]}</span>
                      </div>
                    </div>

                    {/* Opacity Control Slider */}
                    {layer.isActive && (
                      <div className="mt-2.5 pt-2 border-t border-[#252A35] flex items-center justify-between gap-3 text-[11px] font-mono text-[#A3A9B8]">
                        <span className="flex items-center gap-1 text-[#F0EBDD]">
                          <SlidersHorizontal className="w-3 h-3 text-[#A6B7D4]" />
                          <span>Opacity</span>
                        </span>
                        <div className="flex items-center gap-2 flex-1 max-w-[140px]">
                          <input
                            type="range"
                            min="10"
                            max="100"
                            value={layer.defaultOpacity}
                            onChange={(e) => setLayerOpacity(layer.id, parseInt(e.target.value))}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full accent-[#A6B7D4] h-1 bg-[#0E1118] rounded-lg cursor-pointer"
                          />
                          <span className="font-medium text-[#F0EBDD] w-7 text-right">
                            {layer.defaultOpacity}%
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* RIGHT COLUMN: DEEP DIVE SPECIFICATION & REAL-TIME THRESHOLD MONITOR */}
          <motion.div 
            variants={cardEntranceVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-7 space-y-4"
          >
            
            {/* Active Layer Dossier Card */}
            <div className="bg-[#151922] border border-[#252A35] rounded-xl p-5 space-y-5 relative">
              
              {/* Header with Title & Quick Investigation Button */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#252A35] pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-[#A6B7D4] bg-[#11141C] px-2 py-0.5 rounded border border-[#252A35]">
                      {activeLayer.category}
                    </span>
                    <span className="text-xs font-mono text-[#7A8296]">
                      IDENTIFIER: {activeLayer.variableKey}
                    </span>
                  </div>
                  <h2 className="text-xl font-medium text-[#F0EBDD] tracking-tight">
                    {activeLayer.name}
                  </h2>
                  <p className="text-xs text-[#A3A9B8] leading-relaxed pt-0.5">
                    {activeLayer.description}
                  </p>
                </div>

                <div className="flex flex-col gap-2 shrink-0">
                  <button
                    onClick={() => navigate(`/trend-detective?param=${activeLayer.variableKey}`)}
                    className="px-4 py-2 bg-[#A6B7D4] hover:bg-[#b8c7e0] text-[#0B0D14] font-medium text-xs rounded-lg transition shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Activity className="w-3.5 h-3.5 text-[#0B0D14]" />
                    <span>Investigate Trend</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#0B0D14]" />
                  </button>

                  <button
                    onClick={() => navigate(`/ai-insights?param=${activeLayer.variableKey}`)}
                    className="px-3.5 py-1.5 bg-[#11141C] hover:bg-[#1A1E28] text-[#A3A9B8] border border-[#252A35] font-mono text-[11px] rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3 text-[#A3A9B8]" />
                    <span>AI Climate Intelligence</span>
                  </button>
                </div>
              </div>

              {/* TECHNICAL SPECIFICATIONS MATRIX */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-xs">
                <div className="bg-[#11141C] p-3 rounded-lg border border-[#252A35]">
                  <div className="text-[11px] text-[#7A8296]">Physical Unit</div>
                  <div className="text-sm font-medium text-[#F0EBDD] mt-0.5">{activeLayer.units}</div>
                </div>
                <div className="bg-[#11141C] p-3 rounded-lg border border-[#252A35]">
                  <div className="text-[11px] text-[#7A8296]">Nominal Range</div>
                  <div className="text-sm font-medium text-[#F0B44D] mt-0.5">{activeLayer.nominalRange}</div>
                </div>
                <div className="bg-[#11141C] p-3 rounded-lg border border-[#252A35]">
                  <div className="text-[11px] text-[#7A8296]">Native Resolution</div>
                  <div className="text-xs font-medium text-[#A6B7D4] mt-1 truncate">{activeLayer.resolution}</div>
                </div>
                <div className="bg-[#11141C] p-3 rounded-lg border border-[#252A35]">
                  <div className="text-[11px] text-[#7A8296]">Observing Sensors</div>
                  <div className="text-xs text-[#A3A9B8] mt-0.5 font-sans truncate">{activeLayer.sensor}</div>
                </div>
                <div className="bg-[#11141C] p-3 rounded-lg border border-[#252A35]">
                  <div className="text-[11px] text-[#7A8296]">Assimilation Engine</div>
                  <div className="text-xs text-[#A3A9B8] mt-0.5 font-sans truncate">{activeLayer.platform}</div>
                </div>
                <div className="bg-[#11141C] p-3 rounded-lg border border-[#252A35]">
                  <div className="text-[11px] text-[#7A8296]">Temporal Period</div>
                  <div className="text-xs text-[#4CC38A] mt-0.5">{activeLayer.temporalCoverage}</div>
                </div>
              </div>

              {/* REAL-TIME THRESHOLD & TELEMETRY MONITOR FOR ACTIVE LAYER */}
              <div className="bg-[#11141C] border border-[#252A35] rounded-xl p-4 space-y-3.5 relative overflow-hidden">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-[#0E1118] border border-[#252A35] text-[#A6B7D4]">
                      <Radio className="w-4 h-4 text-[#A6B7D4]" />
                    </div>
                    <div>
                      <h4 className="text-xs font-mono font-medium text-[#F0EBDD] flex items-center gap-1.5">
                        <span>Real-Time Atmospheric Threshold Monitor</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-[#4CC38A]"></span>
                      </h4>
                      <p className="text-[11px] font-mono text-[#A3A9B8]">
                        Station: <strong className="text-[#A6B7D4]">{testLocation.name}</strong> ({testLocation.region})
                      </p>
                    </div>
                  </div>

                  {/* Actions for this layer's thresholds */}
                  <div className="flex items-center gap-1.5 text-xs font-mono">
                    <button
                      onClick={() => {
                        if (activeLayer.variableKey === 'PM25') handleTriggerSimulation('pm25_inversion');
                        else if (activeLayer.variableKey === 'WS10M') handleTriggerSimulation('stagnation_calm');
                        else if (activeLayer.variableKey === 'T2M') handleTriggerSimulation('heatwave');
                        else handleTriggerSimulation('dense_smog');
                      }}
                      className="px-2.5 py-1 bg-[#E5484D]/15 hover:bg-[#E5484D]/25 border border-[#E5484D]/50 text-[#E5484D] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Flame className="w-3 h-3 text-[#E5484D]" />
                      <span>Test Breach</span>
                    </button>
                    <button
                      onClick={() => setIsAlertCenterOpen(true)}
                      className="px-2.5 py-1 bg-[#0E1118] hover:bg-[#151922] border border-[#252A35] text-[#A6B7D4] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Sliders className="w-3 h-3" />
                      <span>Manage Rules</span>
                    </button>
                  </div>
                </div>

                {/* Telemetry Gauge & Threshold Comparison */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center bg-[#0E1118] p-3 rounded-lg border border-[#1B1F28]">
                  
                  {/* Left: Current Live Telemetry */}
                  <div className="sm:col-span-5 space-y-1">
                    <span className="text-[11px] font-mono text-[#7A8296]">Current In-Situ Stream:</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-medium font-mono text-[#A6B7D4] tracking-tight">
                        {currentMetricValue}
                      </span>
                      <span className="text-xs font-mono text-[#A3A9B8] font-medium">{activeLayer.units}</span>
                    </div>
                    <span className="text-[11px] font-mono text-[#7A8296] flex items-center gap-1">
                      <Zap className="w-3 h-3 text-[#4CC38A]" />
                      <span>Updated 2.5s ago · MERRA-2 L3</span>
                    </span>
                  </div>

                  {/* Middle / Right: Active Thresholds Status */}
                  <div className="sm:col-span-7 space-y-1.5 border-t sm:border-t-0 sm:border-l border-[#252A35] pt-2 sm:pt-0 sm:pl-3">
                    <span className="text-[11px] font-mono text-[#A3A9B8] font-semibold block">
                      Active Breach Rules for {activeLayer.variableKey}:
                    </span>

                    {rules.filter(r => r.variableKey === activeLayer.variableKey && r.enabled).length === 0 ? (
                      <div className="text-[11px] font-mono text-[#7A8296]">
                        No active threshold rules set for this variable.
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {rules
                          .filter(r => r.variableKey === activeLayer.variableKey && r.enabled)
                          .map(rule => {
                            const isBreached = 
                              (rule.condition === '>' && currentMetricValue > rule.thresholdValue) ||
                              (rule.condition === '<' && currentMetricValue < rule.thresholdValue) ||
                              (rule.condition === '>=' && currentMetricValue >= rule.thresholdValue) ||
                              (rule.condition === '<=' && currentMetricValue <= rule.thresholdValue);

                            return (
                              <div 
                                key={rule.id}
                                className={`flex items-center justify-between text-xs font-mono p-1.5 rounded border transition-colors ${
                                  isBreached
                                    ? 'bg-[#E5484D]/15 border-[#E5484D] text-[#E5484D]'
                                    : 'bg-[#11141C] border-[#252A35] text-[#F0EBDD]'
                                }`}
                              >
                                <div className="flex items-center gap-1.5 truncate">
                                  <span className={`w-2 h-2 rounded-full ${
                                    isBreached 
                                      ? 'bg-[#E5484D]' 
                                      : rule.severity === 'critical' 
                                        ? 'bg-[#E5484D]' 
                                        : rule.severity === 'warning' 
                                          ? 'bg-[#F0B44D]' 
                                          : 'bg-[#A6B7D4]'
                                  }`}></span>
                                  <span className="truncate">{rule.title}</span>
                                </div>
                                <span className="font-medium shrink-0 ml-2">
                                  {isBreached ? '⚠️ BREACHED' : `Limit: ${rule.condition} ${rule.thresholdValue} ${rule.units}`}
                                </span>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Status Notice */}
                {activeLayerBreach && (
                  <div className="bg-[#E5484D]/15 border border-[#E5484D]/60 p-3 rounded-lg flex items-start gap-2.5 text-xs text-[#F0EBDD]">
                    <AlertTriangle className="w-4 h-4 text-[#E5484D] shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-mono text-[#F0EBDD] block">Active Threshold Warning: {activeLayerBreach.title}</strong>
                      <p className="text-[11px] text-[#A3A9B8] mt-0.5 leading-relaxed">
                        {activeLayerBreach.boundaryPhysicsExplanation}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Spectral Legend & Severity Scale Bar */}
              <div className="bg-[#11141C] p-4 rounded-lg border border-[#252A35] space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-medium text-[#F0EBDD] flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#A6B7D4]"></span>
                    <span>Spectral Measurement Color Ramp</span>
                  </span>
                  <span className="text-[#A3A9B8]">Scale: {activeLayer.units}</span>
                </div>

                <div className="space-y-1.5">
                  <div 
                    className="h-3.5 rounded-lg w-full"
                    style={{ background: activeLayer.gradient }}
                  ></div>
                  <div className="flex justify-between text-[11px] font-mono text-[#A3A9B8] font-semibold px-0.5">
                    {activeLayer.legendTicks.map((tick, i) => (
                      <span key={i}>{tick}</span>
                    ))}
                  </div>
                </div>

                {/* Level Categorization Tiles */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {activeLayer.thresholds.map((t, idx) => (
                    <div 
                      key={idx}
                      className="bg-[#0E1118] border border-[#1B1F28] p-2 rounded text-left font-mono"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: t.color }}></span>
                        <span className="text-[11px] text-[#A3A9B8] font-medium truncate">{t.label}</span>
                      </div>
                      <div className="text-[11px] font-medium text-[#F0EBDD] mt-0.5">{t.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Atmospheric Boundary Layer Dynamics Callout */}
              <div className="space-y-2">
                <h4 className="text-xs font-mono text-[#A6B7D4] font-semibold flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-[#A6B7D4]" />
                  <span>Boundary Layer Dynamics & Atmospheric Physics</span>
                </h4>
                <div className="bg-[#11141C] p-4 rounded-lg border border-[#252A35] text-xs text-[#A3A9B8] leading-relaxed font-sans">
                  {activeLayer.boundaryPhysics}
                </div>
              </div>

              {/* Public Health & Scientific Guidance */}
              <div className="bg-[#11141C] border border-[#4CC38A]/40 p-4 rounded-lg flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#4CC38A] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-xs font-medium text-[#4CC38A] font-mono">
                    Scientific & Public Health Benchmark
                  </div>
                  <p className="text-xs text-[#A3A9B8] leading-relaxed">
                    {activeLayer.healthImpact}
                  </p>
                </div>
              </div>

            </div>

            {/* Quick Test Station Inspector (Nagpur vs Global) */}
            <div className="bg-[#11141C] border border-[#252A35] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#F0EBDD] font-medium flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#A6B7D4]" />
                  <span>Probe Layer at Reference Atmospheric Stations</span>
                </span>
                <span className="text-[#7A8296] text-[11px]">NASA POWER In-Situ Grid</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PRESET_LOCATIONS.slice(0, 4).map(loc => {
                  const stationReading = liveReadings.find(r => r.locationName === loc.name);
                  const metricVal = stationReading ? (stationReading.metrics as any)[activeLayer.variableKey] : undefined;

                  return (
                    <button
                      key={loc.name}
                      onClick={() => setTestLocation(loc)}
                      className={`p-2.5 rounded-lg border text-left font-mono transition cursor-pointer ${
                        testLocation.name === loc.name
                          ? 'bg-[#151922] border-[#A6B7D4] text-[#F0EBDD] shadow-sm'
                          : 'bg-[#0E1118] border-[#1B1F28] text-[#A3A9B8] hover:text-[#F0EBDD]'
                      }`}
                    >
                      <div className="text-[11px] text-[#A6B7D4] font-medium">{loc.region}</div>
                      <div className="text-xs font-medium text-[#F0EBDD] truncate">{loc.name}</div>
                      {typeof metricVal === 'number' && (
                        <div className="text-[11px] font-medium text-[#A3A9B8] mt-0.5">
                          {metricVal} {activeLayer.units}
                        </div>
                      )}
                      <div className="text-[11px] text-[#7A8296] mt-1">
                        {loc.lat.toFixed(2)}°N, {loc.lon.toFixed(2)}°E
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

          </motion.div>

        </div>

        {/* NOTIFICATION HUB & THRESHOLD RULES DRAWER */}
        <AtmosphericAlertCenterDrawer
          isOpen={isAlertCenterOpen}
          onClose={() => setIsAlertCenterOpen(false)}
          rules={rules}
          breaches={breaches}
          liveReadings={liveReadings}
          onToggleRule={handleToggleRule}
          onUpdateRule={handleUpdateRule}
          onAddRule={handleAddRule}
          onDeleteRule={handleDeleteRule}
          onResetRules={handleResetRules}
          onAcknowledgeBreach={handleAcknowledgeBreach}
          onAcknowledgeAll={handleAcknowledgeAll}
          onClearBreaches={handleClearBreaches}
          onSelectLayer={handleSelectLayerByVarKey}
          onOpenTrend={handleOpenTrend}
          onTriggerSimulation={handleTriggerSimulation}
          isMuted={isSoundMuted}
          onToggleMute={handleToggleMute}
          isStreaming={isStreaming}
          onToggleStreaming={() => setIsStreaming(!isStreaming)}
          onRequestDesktopPermission={() => alertManager.requestDesktopPermission()}
        />

      </div>
    </PageContainer>
  );
}
