export type CameraPreset =
  | 'overview'
  | 'brt_bridge'
  | 'train_wind'
  | 'emergency_hub'
  | 'maintenance'
  | 'solar'
  | 'drone'
  | 'accident'
  | 'hazmat_fire';

export type DroneMode =
  | 'patrol'
  | 'charging'
  | 'track_speeder'
  | 'track_truck_violation'
  | 'track_reckless'
  | 'track_accident'
  | 'contain_fire';

export type PoliceStatus =
  | 'standby'
  | 'chasing'
  | 'intercepted'
  | 'returning';

export type AccidentStatus =
  | 'none'
  | 'active'
  | 'responding'
  | 'secured';

export type FireStatus =
  | 'none'
  | 'burning'
  | 'contained';

export interface SunState {
  timeOfDay: number; // 0..24
  elevationRad: number; // negative at night
  elevationDeg: number;
  azimuthRad: number;
  x: number;
  y: number;
  z: number;
  isDaytime: boolean;
  dayFactor: number; // 0 at night, 1 at bright day
  twilightFactor: number; // 1 around sunrise/sunset
  streetLightLevel: number; // 0 off, 1 full on
}

export interface SolarTrackerState {
  yawRad: number;
  tiltRad: number;
  tiltDeg: number;
  isTracking: boolean;
  irradianceWm2: number;
  outputPerStationKw: number;
  bridgeOutputKw: number;
  totalOutputKw: number;
}

export interface EnergyGridState {
  solarStationsKw: number;
  bridgeSolarKw: number;
  solarTotalKw: number;
  windTotalKw: number;
  totalGenerationKw: number;
  lightingLoadKw: number;
  evLoadKw: number;
  netGridKw: number; // positive = exporting surplus to public grid, negative = drawing
  gridFeedStatus: 'فائض للشبكة العامة' | 'تغذية ذاتية متوازنة' | 'سحب من الشبكة العامة';
}

export type ViolationKind = 'speed' | 'truck_lane' | 'reckless';

export interface ViolationRecord {
  id: string;
  kind: ViolationKind;
  kindLabel: string;
  plate: string;
  vehicleLabel: string;
  detail: string;
  fineAmount: number;
  kmMarker: number;
  timestamp: string;
  status: 'مُبلَّغ للشرطة' | 'جاري الملاحقة' | 'تم الإيقاف بالدرون' | 'تم الاستيقاف';
}

export interface EmergencyAlert {
  id: string;
  agency:
    | 'الإسعاف'
    | 'الحماية المدنية'
    | 'الدفاع المدني'
    | 'غرفة عمليات المرور'
    | 'دورية الشرطة'
    | 'إدارة محطة BRT';
  message: string;
  kmMarker: number;
  etaSeconds: number;
  status: 'تم الإبلاغ' | 'في الطريق' | 'وصلت للموقع' | 'تم التأمين';
  timestamp: string;
}

export interface MaintenanceScheduleItem {
  id: string;
  zoneLabel: string;
  task: string;
  window: string;
  speedLimitKmh: number;
  safetyLevel: string;
  activeNow: boolean;
}

export interface SimulationTelemetry {
  timeOfDay: number;
  timeFormatted: string;
  sunElevationDeg: number;
  trackerTiltDeg: number;
  trackerYawDeg: number;
  isTrackingSun: boolean;
  streetLightsOn: boolean;
  solarTotalKw: number;
  solarStationKw: number;
  bridgeSolarKw: number;
  windTotalKw: number;
  windAvgRpm: number;
  lightingLoadKw: number;
  evChargingCount: number;
  evLoadKw: number;
  netGridKw: number;
  gridFeedStatus: EnergyGridState['gridFeedStatus'];
  speedLimitKmh: number;
  droneMode: DroneMode;
  droneModeLabel: string;
  droneBatteryPct: number;
  droneKmPosition: number;
  droneWarningActive: boolean;
  policeStatus: PoliceStatus;
  policeStatusLabel: string;
  accidentStatus: AccidentStatus;
  accidentStatusLabel: string;
  accidentUsesBrtLane: boolean;
  congestionMode: boolean;
  rescueLaneOpen: boolean;
  safeRedirectActive: boolean;
  fireStatus: FireStatus;
  fireStatusLabel: string;
  roadClosed: boolean;
  filmMode: boolean;
  brtStatusLabel: string;
  trainStatusLabel: string;
  maintenanceActive: boolean;
  maintenanceSchedule: MaintenanceScheduleItem[];
  totalViolations: number;
  activeCarsCount: number;
  violations: ViolationRecord[];
  emergencyAlerts: EmergencyAlert[];
  lastBanner: {
    kind: 'violation' | 'accident' | 'info' | 'maintenance' | 'fire';
    text: string;
  } | null;
}

export interface HighwayStationDef {
  id: number;
  label: string;
  kmMarker: number;
  x: number;
  z: number;
}
