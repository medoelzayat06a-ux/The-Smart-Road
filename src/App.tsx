import { useEffect, useRef, useState } from 'react';
import { ControlDock } from './components/ControlDock';
import { EventLogDrawer } from './components/EventLogDrawer';
import { TopHud } from './components/TopHud';
import { HighwayScene } from './scene/HighwayScene';
import { DEFAULT_MAINTENANCE_SCHEDULE, DEFAULT_SPEED_LIMIT_KMH } from './simulation/rules';
import type { CameraPreset, SimulationTelemetry } from './simulation/types';

const INITIAL_TELEMETRY: SimulationTelemetry = {
  timeOfDay: 16.75,
  timeFormatted: '16:45',
  sunElevationDeg: 18,
  trackerTiltDeg: 68,
  trackerYawDeg: -52,
  isTrackingSun: true,
  streetLightsOn: false,
  solarTotalKw: 76.4,
  solarStationKw: 12.6,
  bridgeSolarKw: 13.4,
  windTotalKw: 14.2,
  windAvgRpm: 38,
  lightingLoadKw: 4.5,
  evChargingCount: 2,
  evLoadKw: 23.0,
  netGridKw: 63.1,
  gridFeedStatus: 'فائض للشبكة العامة',
  speedLimitKmh: DEFAULT_SPEED_LIMIT_KMH,
  droneMode: 'patrol',
  droneModeLabel: 'درون رايح + درون راجع فوق الدائري',
  droneBatteryPct: 94,
  droneKmPosition: 1.4,
  droneWarningActive: false,
  policeStatus: 'standby',
  policeStatusLabel: 'بمركز الطوارئ الجانبي',
  accidentStatus: 'none',
  accidentStatusLabel: 'الدائري سالك',
  accidentUsesBrtLane: false,
  congestionMode: false,
  rescueLaneOpen: false,
  safeRedirectActive: false,
  fireStatus: 'none',
  fireStatusLabel: 'لا يوجد',
  roadClosed: false,
  filmMode: false,
  brtStatusLabel: 'تشغيل منتظم',
  trainStatusLabel: 'قطاران رايح جاى نشطان',
  maintenanceActive: true,
  maintenanceSchedule: DEFAULT_MAINTENANCE_SCHEDULE.map((m, i) => ({ ...m, activeNow: i === 0 })),
  totalViolations: 0,
  activeCarsCount: 12,
  violations: [],
  emergencyAlerts: [],
  lastBanner: null,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<HighwayScene | null>(null);

  const [telemetry, setTelemetry] = useState<SimulationTelemetry>(INITIAL_TELEMETRY);
  const [autoTimeCycle, setAutoTimeCycle] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
  const [activeCamera, setActiveCamera] = useState<CameraPreset>('overview');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new HighwayScene(container, {
      onTelemetry: (snap) => setTelemetry(snap),
      onWebglError: (msg) => setWebglError(msg),
    });
    sceneRef.current = scene;

    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H' || e.key === 'ا') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === '1') {
        setActiveCamera('overview');
        sceneRef.current?.setCameraPreset('overview');
      } else if (e.key === '2') {
        setActiveCamera('brt_bridge');
        sceneRef.current?.setCameraPreset('brt_bridge');
      } else if (e.key === '3') {
        setActiveCamera('train_wind');
        sceneRef.current?.setCameraPreset('train_wind');
      } else if (e.key === '4') {
        setActiveCamera('emergency_hub');
        sceneRef.current?.setCameraPreset('emergency_hub');
      } else if (e.key === '5') {
        setActiveCamera('maintenance');
        sceneRef.current?.setCameraPreset('maintenance');
      } else if (e.key === '6') {
        setActiveCamera('solar');
        sceneRef.current?.setCameraPreset('solar');
      } else if (e.key === '7') {
        setActiveCamera('drone');
        sceneRef.current?.setCameraPreset('drone');
      } else if (e.key === '8') {
        setActiveCamera('accident');
        sceneRef.current?.setCameraPreset('accident');
      } else if (e.key === '9') {
        setActiveCamera('hazmat_fire');
        sceneRef.current?.setCameraPreset('hazmat_fire');
      } else if (e.code === 'Space') {
        e.preventDefault();
        setIsPaused((prev) => {
          const next = !prev;
          sceneRef.current?.setPaused(next);
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleTriggerViolation = () => {
    sceneRef.current?.triggerSpeedViolation();
    setActiveCamera('drone');
    setDrawerOpen(true);
  };

  const handleTriggerTruckViolation = () => {
    sceneRef.current?.triggerTruckLaneViolation();
    setActiveCamera('drone');
    setDrawerOpen(true);
  };

  const handleTriggerReckless = () => {
    sceneRef.current?.triggerRecklessDriver();
    setActiveCamera('drone');
    setDrawerOpen(true);
  };

  const handleTriggerAccident = () => {
    sceneRef.current?.triggerAccident(false);
    setActiveCamera('accident');
    setDrawerOpen(true);
  };

  const handleTriggerBrtAccident = () => {
    sceneRef.current?.triggerAccident(true);
    setActiveCamera('accident');
    setDrawerOpen(true);
  };

  const handleTriggerHazmatFire = () => {
    sceneRef.current?.triggerHazmatFire();
    setActiveCamera('hazmat_fire');
    setDrawerOpen(true);
  };

  const handleToggleFilmMode = () => {
    sceneRef.current?.setFilmMode(!telemetry.filmMode);
  };

  const handleToggleMaintenance = () => {
    sceneRef.current?.toggleMaintenanceWorkZone();
    setActiveCamera('maintenance');
  };

  const handleReset = () => {
    sceneRef.current?.resetSimulation();
    setActiveCamera('overview');
  };

  return (
    <main className="relative w-full h-screen overflow-hidden bg-[#0e1722]">
      <div
        ref={mountRef}
        data-testid="highway-canvas"
        className="w-full h-full"
        aria-label="مشهد سينمائي ثلاثي الأبعاد للطريق الدائري الذكي بالقاهرة الكبرى"
      />

      {webglError && (
        <div
          role="alert"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 text-slate-100 p-6 text-center"
        >
          <p className="max-w-md text-sm leading-relaxed">{webglError}</p>
        </div>
      )}

      <TopHud
        telemetry={telemetry}
        drawerOpen={drawerOpen}
        onToggleDrawer={() => setDrawerOpen((prev) => !prev)}
      />

      {telemetry.lastBanner && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-[68px] left-1/2 -translate-x-1/2 z-20 max-w-[min(820px,92vw)] px-4 py-2 rounded-lg border text-xs font-semibold text-center pointer-events-none ${
            telemetry.lastBanner.kind === 'fire'
              ? 'border-red-400/70 text-red-50'
              : telemetry.lastBanner.kind === 'accident'
                ? 'border-rose-400/50 text-rose-100'
                : telemetry.lastBanner.kind === 'violation'
                  ? 'border-amber-400/50 text-amber-100'
                  : telemetry.lastBanner.kind === 'maintenance'
                    ? 'border-orange-400/50 text-orange-100'
                    : 'border-emerald-400/40 text-emerald-100'
          }`}
          style={{
            backgroundColor:
              telemetry.lastBanner.kind === 'fire'
                ? 'rgba(153, 27, 27, 0.96)'
                : telemetry.lastBanner.kind === 'accident'
                  ? 'rgba(127, 29, 29, 0.92)'
                  : telemetry.lastBanner.kind === 'violation'
                    ? 'rgba(120, 53, 15, 0.92)'
                    : telemetry.lastBanner.kind === 'maintenance'
                      ? 'rgba(124, 45, 18, 0.92)'
                      : 'rgba(6, 78, 59, 0.92)',
          }}
        >
          {telemetry.lastBanner.text}
        </div>
      )}

      <EventLogDrawer
        open={drawerOpen}
        telemetry={telemetry}
        onClose={() => setDrawerOpen(false)}
      />

      <ControlDock
        telemetry={telemetry}
        autoTimeCycle={autoTimeCycle}
        isPaused={isPaused}
        soundMuted={soundMuted}
        activeCamera={activeCamera}
        collapsed={dockCollapsed}
        onToggleCollapse={() => setDockCollapsed((prev) => !prev)}
        onChangeTime={(h) => sceneRef.current?.setTimeOfDay(h)}
        onToggleAutoTime={() =>
          setAutoTimeCycle((prev) => {
            const next = !prev;
            sceneRef.current?.setAutoTimeCycle(next);
            return next;
          })
        }
        onTogglePaused={() =>
          setIsPaused((prev) => {
            const next = !prev;
            sceneRef.current?.setPaused(next);
            return next;
          })
        }
        onToggleMute={() =>
          setSoundMuted((prev) => {
            const next = !prev;
            sceneRef.current?.setSoundMuted(next);
            return next;
          })
        }
        onChangeSpeedLimit={(kmh) => sceneRef.current?.setSpeedLimit(kmh)}
        onSelectCamera={(preset) => {
          setActiveCamera(preset);
          sceneRef.current?.setCameraPreset(preset);
        }}
        onTriggerViolation={handleTriggerViolation}
        onTriggerTruckViolation={handleTriggerTruckViolation}
        onTriggerReckless={handleTriggerReckless}
        onTriggerAccident={handleTriggerAccident}
        onTriggerBrtAccident={handleTriggerBrtAccident}
        onTriggerHazmatFire={handleTriggerHazmatFire}
        onToggleFilmMode={handleToggleFilmMode}
        onToggleMaintenance={handleToggleMaintenance}
        onReset={handleReset}
      />
    </main>
  );
}
