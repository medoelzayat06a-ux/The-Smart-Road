import { ClipboardList, Sun, Moon, Wind, Zap } from 'lucide-react';
import type { SimulationTelemetry } from '../simulation/types';

interface TopHudProps {
  telemetry: SimulationTelemetry;
  drawerOpen: boolean;
  onToggleDrawer: () => void;
}

export function TopHud({ telemetry, drawerOpen, onToggleDrawer }: TopHudProps) {
  const totalEvents =
    telemetry.violations.length + telemetry.emergencyAlerts.length;

  return (
    <header
      className="fixed top-3 inset-x-4 z-20 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-white/10 pointer-events-auto"
      style={{ backgroundColor: 'rgba(11, 18, 28, 0.90)' }}
    >
      {/* Brand Title + clean unboxed live metrics */}
      <div className="flex items-center gap-3.5 min-w-0">
        <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0">
          الطريق الدائري الذكي — مصر
        </h1>
        <div className="hidden lg:flex items-center gap-2 text-xs text-slate-300 whitespace-nowrap">
          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-amber-300">
            {telemetry.streetLightsOn ? (
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {telemetry.timeFormatted}
          </span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <span>
            شمسية{' '}
            <strong dir="ltr" className="inline-block font-mono tabular-nums text-amber-200 font-semibold">
              {telemetry.solarTotalKw.toFixed(1)} kW
            </strong>
          </span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <span className="inline-flex items-center gap-1">
            <Wind className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
            <strong dir="ltr" className="inline-block font-mono tabular-nums text-cyan-200 font-semibold">
              {telemetry.windTotalKw.toFixed(1)} kW
            </strong>
          </span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <span className="inline-flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
            <strong
              dir="ltr"
              className={`inline-block font-mono tabular-nums font-semibold ${
                telemetry.netGridKw >= 0 ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {telemetry.netGridKw >= 0 ? '+' : ''}
              {telemetry.netGridKw.toFixed(1)} kW
            </strong>
          </span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <span>
            BRT:{' '}
            <strong
              className={`font-semibold ${
                telemetry.roadClosed
                  ? 'text-rose-300'
                  : telemetry.accidentUsesBrtLane
                    ? 'text-amber-300'
                    : 'text-emerald-300'
              }`}
            >
              {telemetry.brtStatusLabel}
            </strong>
          </span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <span>
            الإنارة:{' '}
            <strong
              className={
                telemetry.streetLightsOn
                  ? 'text-amber-300 font-semibold'
                  : 'text-slate-300 font-semibold'
              }
            >
              {telemetry.streetLightsOn ? 'مضاءة' : 'مطفأة'}
            </strong>
          </span>
        </div>
      </div>

      {/* Log toggle button & live alert counts */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-300 whitespace-nowrap">
          <span>
            بلاغات:{' '}
            <strong className="font-mono tabular-nums text-orange-300 font-semibold">
              {telemetry.totalViolations}
            </strong>
          </span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <span
            className={
              telemetry.roadClosed
                ? 'text-rose-300 font-bold'
                : telemetry.accidentStatus !== 'none'
                  ? 'text-amber-300 font-semibold'
                  : 'text-slate-200 font-semibold'
            }
          >
            {telemetry.roadClosed ? 'طريق مغلق — مسافة أمان' : telemetry.accidentStatusLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleDrawer}
          aria-expanded={drawerOpen}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-white/15 text-slate-100 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
          style={{
            backgroundColor: drawerOpen
              ? 'rgba(245, 158, 11, 0.22)'
              : 'rgba(30, 41, 59, 0.75)',
          }}
        >
          <ClipboardList className="w-3.5 h-3.5" aria-hidden="true" />
          <span>السجل والشبكة</span>
          {totalEvents > 0 && (
            <span className="font-mono tabular-nums text-amber-300">
              ({totalEvents})
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
