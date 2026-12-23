import {
  AlertTriangle,
  Bus,
  ChevronDown,
  ChevronUp,
  Construction,
  Film,
  Flame,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Truck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { CameraPreset, SimulationTelemetry } from '../simulation/types';

interface ControlDockProps {
  telemetry: SimulationTelemetry;
  autoTimeCycle: boolean;
  isPaused: boolean;
  soundMuted: boolean;
  activeCamera: CameraPreset;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onChangeTime: (hours: number) => void;
  onToggleAutoTime: () => void;
  onTogglePaused: () => void;
  onToggleMute: () => void;
  onChangeSpeedLimit: (kmh: number) => void;
  onSelectCamera: (preset: CameraPreset) => void;
  onTriggerViolation: () => void;
  onTriggerTruckViolation: () => void;
  onTriggerReckless: () => void;
  onTriggerAccident: () => void;
  onTriggerBrtAccident: () => void;
  onTriggerHazmatFire: () => void;
  onToggleFilmMode: () => void;
  onToggleMaintenance: () => void;
  onReset: () => void;
}

const CAMERA_OPTIONS: Array<{ id: CameraPreset; label: string }> = [
  { id: 'overview', label: 'شامل' },
  { id: 'brt_bridge', label: 'BRT والكوبري' },
  { id: 'train_wind', label: 'القطار والتوربينات' },
  { id: 'emergency_hub', label: 'مركز الطوارئ' },
  { id: 'maintenance', label: 'شاشة الصيانة' },
  { id: 'solar', label: 'محطة شمسية' },
  { id: 'drone', label: 'الدرون' },
  { id: 'accident', label: 'الحادثة' },
  { id: 'hazmat_fire', label: 'الحريق والإغلاق' },
];

const TIME_PRESETS = [
  { label: 'صباح', hour: 8 },
  { label: 'ظهيرة', hour: 12 },
  { label: 'ساعة ذهبية', hour: 16.75 },
  { label: 'غروب', hour: 17.8 },
  { label: 'ليل', hour: 21.8 },
];

export function ControlDock({
  telemetry,
  autoTimeCycle,
  isPaused,
  soundMuted,
  activeCamera,
  collapsed,
  onToggleCollapse,
  onChangeTime,
  onToggleAutoTime,
  onTogglePaused,
  onToggleMute,
  onChangeSpeedLimit,
  onSelectCamera,
  onTriggerViolation,
  onTriggerTruckViolation,
  onTriggerReckless,
  onTriggerAccident,
  onTriggerBrtAccident,
  onTriggerHazmatFire,
  onToggleFilmMode,
  onToggleMaintenance,
  onReset,
}: ControlDockProps) {
  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center w-[min(1260px,97vw)] pointer-events-none">
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-expanded={!collapsed}
        className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 mb-1 text-[11px] font-semibold text-slate-200 rounded-t-lg border border-b-0 border-white/15 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
        style={{ backgroundColor: 'rgba(11, 18, 28, 0.92)' }}
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>إظهار التحكم</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span>إخفاء التحكم</span>
          </>
        )}
      </button>

      {!collapsed && (
        <section
          aria-label="لوحة التحكم بالمحاكاة"
          className="pointer-events-auto w-full px-3.5 py-2.5 rounded-xl border border-white/12 flex flex-col gap-2"
          style={{ backgroundColor: 'rgba(11, 18, 28, 0.92)' }}
        >
          {/* Row 1: Scenario triggers */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={onTriggerViolation}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Gauge className="w-3.5 h-3.5" aria-hidden="true" />
                <span>مخالفة سرعة (درون)</span>
              </button>

              <button
                type="button"
                onClick={onTriggerTruckViolation}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-sky-500 text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>انحراف شاحنة</span>
              </button>

              <button
                type="button"
                onClick={onTriggerReckless}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-orange-600 text-white hover:bg-orange-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                <span>تهور / مطلوب</span>
              </button>

              <button
                type="button"
                onClick={onTriggerAccident}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-rose-600 text-white hover:bg-rose-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>محاكاة حادثة</span>
              </button>

              <button
                type="button"
                onClick={onTriggerBrtAccident}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Bus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>حادثة + زحمة (مسار BRT)</span>
              </button>

              <button
                type="button"
                onClick={onTriggerHazmatFire}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-lg bg-red-700 text-white hover:bg-red-600 border border-red-400/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                <span>حريق مواد مشتعلة</span>
              </button>

              <button
                type="button"
                onClick={onToggleFilmMode}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  telemetry.filmMode
                    ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                    : 'border-white/15 text-slate-200 hover:bg-white/10'
                }`}
              >
                <Film className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{telemetry.filmMode ? 'إيقاف الفيلم' : 'وضع الفيلم'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleMaintenance}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  telemetry.maintenanceActive
                    ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                    : 'border-white/15 text-slate-200 hover:bg-white/10'
                }`}
              >
                <Construction className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{telemetry.maintenanceActive ? 'إنهاء الصيانة' : 'تفعيل الصيانة'}</span>
              </button>

              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-white/15 text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>إعادة ضبط</span>
              </button>
            </div>
          </div>

          {/* Row 2: Camera presets */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-white/10">
            <div
              role="group"
              aria-label="زوايا الكاميرا"
              className="flex flex-wrap items-center gap-1 p-0.5 rounded-lg border border-white/10"
              style={{ backgroundColor: 'rgba(15, 23, 42, 0.7)' }}
            >
              {CAMERA_OPTIONS.map((cam) => {
                const active = activeCamera === cam.id;
                return (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => onSelectCamera(cam.id)}
                    className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-slate-100 text-slate-900'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {cam.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={soundMuted ? 'تفعيل صوت التحذير' : 'كتم صوت التحذير'}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md border border-white/15 text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                {soundMuted ? (
                  <VolumeX className="w-3.5 h-3.5 text-rose-300" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
                )}
                <span>{soundMuted ? 'الصوت مكتوم' : 'صوت الدرون'}</span>
              </button>

              <label htmlFor="speed-limit-select" className="text-[11px] text-slate-300 whitespace-nowrap">
                السرعة:
              </label>
              <select
                id="speed-limit-select"
                value={telemetry.speedLimitKmh}
                onChange={(e) => onChangeSpeedLimit(Number(e.target.value))}
                className="text-[11px] font-mono tabular-nums text-slate-100 bg-slate-800 border border-white/15 rounded-md px-2 py-1 focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                <option value={100}>100 كم/س</option>
                <option value={120}>120 كم/س</option>
                <option value={140}>140 كم/س</option>
              </select>

              <button
                type="button"
                onClick={onTogglePaused}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md border border-white/15 text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                {isPaused ? <Play className="w-3 h-3" aria-hidden="true" /> : <Pause className="w-3 h-3" aria-hidden="true" />}
                <span>{isPaused ? 'استئناف' : 'إيقاف مؤقت'}</span>
              </button>
            </div>
          </div>

          {/* Row 3: Solar time slider */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1.5 border-t border-white/10">
            <button
              type="button"
              onClick={onToggleAutoTime}
              aria-label={autoTimeCycle ? 'إيقاف حركة الشمس التلقائية' : 'تشغيل حركة الشمس التلقائية'}
              className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                autoTimeCycle
                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                  : 'border-white/15 text-slate-200 hover:bg-white/10'
              }`}
            >
              {autoTimeCycle ? <Pause className="w-3 h-3" aria-hidden="true" /> : <Play className="w-3 h-3" aria-hidden="true" />}
              <span>حركة الشمس</span>
            </button>

            <label
              htmlFor="sun-time-slider"
              className="text-[11px] text-slate-300 whitespace-nowrap shrink-0 font-mono tabular-nums"
            >
              {telemetry.timeFormatted}
            </label>

            <input
              id="sun-time-slider"
              type="range"
              min={0}
              max={23.95}
              step={0.05}
              value={telemetry.timeOfDay}
              onChange={(e) => onChangeTime(parseFloat(e.target.value))}
              className="sim-slider flex-1 min-w-[90px]"
              aria-label="وقت اليوم وموقع الشمس"
            />

            <div className="hidden sm:flex items-center gap-1 shrink-0">
              {TIME_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => onChangeTime(p.hour)}
                  className="px-2 py-0.5 text-[11px] text-slate-300 hover:text-amber-300 rounded hover:bg-white/5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
