/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertTriangle, 
  Flame, 
  Info, 
  X, 
  Check, 
  ArrowRight, 
  Activity, 
  Compass,
  Volume2,
  VolumeX,
  Bell
} from 'lucide-react';
import { AtmosphericBreachEvent } from '../lib/atmosphericAlertTypes';

interface Props {
  breaches: AtmosphericBreachEvent[];
  onAcknowledge: (id: string) => void;
  onDismiss: (id: string) => void;
  onSelectLayer: (variableKey: string) => void;
  onOpenTrend: (variableKey: string) => void;
  onOpenCenter: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export default function AtmosphericAlertToast({
  breaches,
  onAcknowledge,
  onDismiss,
  onSelectLayer,
  onOpenTrend,
  onOpenCenter,
  isMuted,
  onToggleMute
}: Props) {
  // One toast at a time; the rest wait in the alert center
  const pending = breaches.filter(b => !b.acknowledged && !b.dismissedFromToast);
  const visibleBreaches = pending.slice(0, 1);
  const moreCount = pending.length - visibleBreaches.length;

  if (visibleBreaches.length === 0) return null;

  return (
    <aside 
      aria-label="Real-time atmospheric breach notifications"
      className="fixed top-20 right-4 z-50 flex flex-col gap-3 max-w-[420px] w-full pointer-events-none"
    >
      <AnimatePresence>
        {visibleBreaches.map((breach) => {
          const isCritical = breach.severity === 'critical';
          const isWarning = breach.severity === 'warning';

          const borderColor = isCritical
            ? 'border-[#E5484D]/40'
            : isWarning
              ? 'border-[#F0B44D]/30'
              : 'border-[#252A35]';

          const badgeBg = isCritical
            ? 'bg-[#E5484D]/10 text-[#E5484D] border-transparent'
            : isWarning
              ? 'bg-[#F0B44D]/10 text-[#F0B44D] border-transparent'
              : 'bg-[#A6B7D4]/10 text-[#A6B7D4] border-transparent';

          return (
            <motion.div
              key={breach.id}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={`pointer-events-auto bg-[#11141C] border rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.4)] p-4 overflow-hidden relative ${borderColor}`}
            >
              {/* Top Severity Strip */}
              <div 
                className={`absolute top-0 left-0 right-0 h-1 ${
                  isCritical 
                    ? 'bg-[#E5484D]' 
                    : isWarning 
                      ? 'bg-[#F0B44D]' 
                      : 'bg-[#A6B7D4]'
                }`}
              />

              {/* Header: Severity Badge + Station + Sound + Close */}
              <div className="flex items-center justify-between gap-2 mb-2 pt-0.5">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 text-[11px] font-mono font-medium  rounded border flex items-center gap-1 ${badgeBg}`}>
                    {isCritical ? (
                      <Flame className="w-3 h-3 text-[#E5484D]" />
                    ) : isWarning ? (
                      <AlertTriangle className="w-3 h-3 text-[#F0B44D]" />
                    ) : (
                      <Info className="w-3 h-3 text-[#A6B7D4]" />
                    )}
                    <span>{breach.severity.charAt(0).toUpperCase() + breach.severity.slice(1)} breach</span>
                  </span>

                  <span className="text-[11px] font-mono text-[#A3A9B8] font-medium truncate max-w-[150px]">
                    {breach.locationName}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-[#A3A9B8]">
                  <span className="text-[11px] font-mono text-[#7A8296]">
                    {breach.formattedTime}
                  </span>
                  <button
                    onClick={onToggleMute}
                    title={isMuted ? "Unmute alerts" : "Mute alerts"}
                    className="p-1 hover:text-[#F0EBDD] rounded transition-colors"
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5 text-[#7A8296]" /> : <Volume2 className="w-3.5 h-3.5 text-[#A6B7D4]" />}
                  </button>
                  <button
                    onClick={() => onDismiss(breach.id)}
                    className="p-1 hover:text-[#F0EBDD] text-[#A3A9B8] rounded transition-colors"
                    title="Dismiss"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Title & Breach Metric Display */}
              <div className="space-y-1 mb-2.5">
                <h4 className="text-sm font-medium text-[#F0EBDD] flex items-center justify-between gap-2">
                  <span>{breach.title}</span>
                  <span className="font-mono text-xs px-1.5 py-0.5 bg-[#0E1118] rounded border border-[#252A35] text-[#A6B7D4]">
                    {breach.variableKey}
                  </span>
                </h4>

                {/* Telemetry Numbers HUD */}
                <div className="flex items-baseline gap-2 font-mono text-xs pt-0.5">
                  <span className="text-[#A3A9B8]">Observed:</span>
                  <span className={`text-sm font-medium ${isCritical ? 'text-[#E5484D]' : isWarning ? 'text-[#F0B44D]' : 'text-[#A6B7D4]'}`}>
                    {breach.currentValue} {breach.units}
                  </span>
                  <span className="text-[#7A8296] font-medium">
                    {breach.condition} {breach.thresholdValue} {breach.units}
                  </span>
                </div>
              </div>

              {/* Atmospheric Physics Explanation */}
              <p className="text-[11px] text-[#A3A9B8] leading-relaxed font-sans line-clamp-2 bg-[#0E1118] p-2 rounded-lg border border-[#1B1F28] mb-3">
                {breach.boundaryPhysicsExplanation}
              </p>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#1B1F28] text-xs font-mono">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onSelectLayer(breach.variableKey)}
                    className="px-2.5 py-1 bg-[#151922] hover:bg-[#252A35] text-[#F0EBDD] border border-[#252A35] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Compass className="w-3 h-3 text-[#A6B7D4]" />
                    <span>View layer</span>
                  </button>
                  <button
                    onClick={() => onOpenTrend(breach.variableKey)}
                    className="px-2.5 py-1 bg-[#0E1118] hover:bg-[#1A1E28] text-[#A3A9B8] hover:text-[#F0EBDD] border border-[#252A35] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Activity className="w-3 h-3 text-[#A3A9B8]" />
                    <span>Trend</span>
                  </button>
                </div>

                <button
                  onClick={() => onAcknowledge(breach.id)}
                  className="px-2.5 py-1 bg-[#4CC38A]/10 hover:bg-[#4CC38A]/30 text-[#4CC38A] border border-transparent rounded-lg transition-colors flex items-center gap-1 font-medium cursor-pointer"
                >
                  <Check className="w-3 h-3" />
                  <span>Acknowledge</span>
                </button>
              </div>

            </motion.div>
          );
        })}
      </AnimatePresence>
      {moreCount > 0 && (
        <button
          onClick={onOpenCenter}
          className="pointer-events-auto self-end text-xs text-[#A3A9B8] hover:text-[#F0EBDD] transition-colors cursor-pointer"
        >
          {moreCount} more in alert center
        </button>
      )}
    </aside>
  );
}
