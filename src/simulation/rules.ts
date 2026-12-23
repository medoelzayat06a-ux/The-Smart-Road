import type {
  DroneMode,
  EmergencyAlert,
  EnergyGridState,
  HighwayStationDef,
  MaintenanceScheduleItem,
  PoliceStatus,
  SolarTrackerState,
  SunState,
  ViolationRecord,
} from './types';

/**
 * Extended 3D coordinate system representing a 4 km smart multi-modal highway corridor:
 * 66 scene meters = 1 km real-world spacing between consecutive smart poles & drone pads.
 * Every kilometer (0, 1, 2, 3, 4 km) has a smart station with solar tracking, EV bay & drone pad.
 */
export const METERS_PER_KM_SCENE = 66;
export const ROAD_HALF_LENGTH = 210;
export const STATION_Z = -23.6;

export const HIGHWAY_STATIONS: readonly HighwayStationDef[] = [
  { id: 0, label: 'الدائري · 0 كم', kmMarker: 0, x: -2 * METERS_PER_KM_SCENE, z: STATION_Z },
  { id: 1, label: 'الدائري · 1 كم', kmMarker: 1, x: -METERS_PER_KM_SCENE, z: STATION_Z },
  { id: 2, label: 'الدائري · 2 كم', kmMarker: 2, x: 0, z: STATION_Z },
  { id: 3, label: 'الدائري · 3 كم', kmMarker: 3, x: METERS_PER_KM_SCENE, z: STATION_Z },
  { id: 4, label: 'الدائري · 4 كم', kmMarker: 4, x: 2 * METERS_PER_KM_SCENE, z: STATION_Z },
];

/**
 * Expanded 10-zone highway cross-section + adjacent Rail & Wind Turbine corridor (along Z):
 * - Railway Eastbound Track: -54.4 | Island Train Platform: -50.2 | Westbound Track: -46.0
 * - Slipstream Wind Turbine Poles (between road & train station): -38.8
 * - North Landscaped Strip: -31.8 | Smart Stations & Drone Pads: -23.6
 * - Westbound Highway (-X): shoulder -18.6, truck -15.2, mid -11.5, fast -7.8
 * - Central BRT: west -3.8 | Island Platform 0 | east +3.8
 * - Eastbound Highway (+X): fast +7.8, mid +11.5, truck +15.2, shoulder +18.6
 * - South Landscaped Strip: +27.6 | Dedicated Emergency Services Hub: +34.5 (at x = -96)
 */
export const LANE_Z = {
  brtWest: -3.8,
  brtEast: 3.8,
  westFast: -7.8,
  westMid: -11.5,
  westTruck: -15.2,
  westShoulder: -18.6,
  eastFast: 7.8,
  eastMid: 11.5,
  eastTruck: 15.2,
  eastShoulder: 18.6,
} as const;

export const RAIL_TRACK_WEST_Z = -46.0;
export const RAIL_PLATFORM_Z = -50.2;
export const RAIL_TRACK_EAST_Z = -54.4;
export const TRAIN_STATION_X = -18;
export const WIND_TURBINE_Z = -38.8;
export const EMERGENCY_HUB_X = -96;
export const EMERGENCY_HUB_Z = 34.5;
export const MAINTENANCE_ZONE_X = 92;
export const HAZMAT_FIRE_X = 48;
export const FIRE_SAFE_RADIUS_M = 62;

export const STATION_PV_CAPACITY_KW = 18;
export const BRIDGE_PV_CAPACITY_KW = 24;
export const TURBINE_RATED_KW = 4.2;
export const TOTAL_STATIONS = HIGHWAY_STATIONS.length;
export const SUN_DISTANCE = 195;
export const DEFAULT_SPEED_LIMIT_KMH = 120;
export const BRT_STATION_X = 0;

export const DEFAULT_MAINTENANCE_SCHEDULE: readonly MaintenanceScheduleItem[] = [
  {
    id: 'mnt-1',
    zoneLabel: '3.2 — 3.6 كم (الكتف والحارة اليمنى)',
    task: 'صيانة أسفلت وفحص كابلات شحن السيارات والإنارة',
    window: 'الثلاثاء 23:00 — 04:00 ص',
    speedLimitKmh: 60,
    safetyLevel: 'أقماع مضيئة + حواجز خرسانية + لوحة سهم تحذيرية',
    activeNow: false,
  },
  {
    id: 'mnt-2',
    zoneLabel: 'محطة 2 كم — كوبري المشاة الشمسي',
    task: 'تنظيف الألواح الشمسية وفحص مستشعرات التتبع',
    window: 'الخميس 06:00 — 09:00 ص',
    speedLimitKmh: 90,
    safetyLevel: 'أحزمة أمان مرتفعات + غلق جزئي للممر الجانبي',
    activeNow: false,
  },
  {
    id: 'mnt-3',
    zoneLabel: 'ممر توربينات الرياح ومحطة القطار',
    task: 'تشحيم محاور التوربينات ومعايرة الربط مع الشبكة العامة',
    window: 'الجمعة 01:00 — 05:00 ص',
    speedLimitKmh: 80,
    safetyLevel: 'فصل مؤقت للدائرة + خوذات وسترات عاكسة للعمال',
    activeNow: false,
  },
];

/**
 * Wraps time of day into [0, 24).
 */
export function normalizeTimeOfDay(hours: number): number {
  const mod = hours % 24;
  return mod < 0 ? mod + 24 : mod;
}

/**
 * Formats fractional hours (0..24) into HH:MM string.
 */
export function formatTimeOfDay(hours: number): string {
  const hNorm = normalizeTimeOfDay(hours);
  const totalMinutes = Math.round(hNorm * 60) % (24 * 60);
  const hh = Math.floor(totalMinutes / 60);
  const mm = totalMinutes % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/**
 * Maps a 3D X position along the extended 4 km corridor to a real-world KM marker (0..4+).
 */
export function sceneXToKm(x: number): number {
  const km = (x + 2 * METERS_PER_KM_SCENE) / METERS_PER_KM_SCENE;
  return Math.max(0, Math.min(4.8, Math.round(km * 10) / 10));
}

/**
 * Computes sun 3D position and atmospheric daylight factors from timeOfDay.
 */
export function computeSunState(timeOfDay: number): SunState {
  const t = normalizeTimeOfDay(timeOfDay);
  const dayPhase = ((t - 6) / 12) * Math.PI;
  const maxElevationRad = (62 * Math.PI) / 180;
  const sinArc = Math.sin(dayPhase);
  const elevationRad = sinArc * maxElevationRad;
  const cosArc = Math.cos(dayPhase);

  const y = Math.sin(elevationRad) * SUN_DISTANCE;
  const horizontal = Math.cos(elevationRad) * SUN_DISTANCE;
  const x = cosArc * horizontal * 0.96;
  const z =
    Math.max(0.28, Math.sin(dayPhase) * 0.42 + 0.18) *
    horizontal *
    (sinArc >= 0 ? 1 : -0.6);

  const isDaytime = elevationRad > 0.015;
  const dayFactor = clamp01((elevationRad + 0.06) / 0.48);
  const twilightFactor = clamp01(1 - Math.abs(elevationRad - 0.08) / 0.28);
  const streetLightLevel = clamp01((0.2 - elevationRad) / 0.24);
  const azimuthRad = Math.atan2(x, z);

  return {
    timeOfDay: t,
    elevationRad,
    elevationDeg: (elevationRad * 180) / Math.PI,
    azimuthRad,
    x,
    y,
    z,
    isDaytime,
    dayFactor,
    twilightFactor,
    streetLightLevel,
  };
}

/**
 * Computes dual-axis solar panel tracker angles + PV generation across all 5 km stations
 * plus the solar-roofed pedestrian overpass bridge above the BRT station.
 */
export function computeSolarTracker(sun: SunState): SolarTrackerState {
  if (!sun.isDaytime) {
    return {
      yawRad: 0,
      tiltRad: 0.08,
      tiltDeg: Math.round((0.08 * 180) / Math.PI),
      isTracking: false,
      irradianceWm2: 0,
      outputPerStationKw: 0,
      bridgeOutputKw: 0,
      totalOutputKw: 0,
    };
  }

  const horiz = Math.hypot(sun.x, sun.z);
  const yawRad = Math.atan2(sun.x, sun.z);
  const rawTilt = Math.atan2(horiz, Math.max(sun.y, 1e-3));
  const maxTilt = (62 * Math.PI) / 180;
  const tiltRad = Math.min(maxTilt, Math.max(0, rawTilt));

  const sinElev = Math.max(0, Math.sin(sun.elevationRad));
  const irradianceWm2 = Math.round(1020 * Math.pow(sinElev, 0.72));

  const trackingDelta = Math.abs(rawTilt - tiltRad);
  const cosIncidence = Math.max(0, Math.cos(trackingDelta));

  const outputPerStationKw =
    Math.round(
      STATION_PV_CAPACITY_KW * (irradianceWm2 / 1000) * cosIncidence * 0.94 * 10,
    ) / 10;

  const bridgeProj = Math.max(0.28, sinElev);
  const bridgeOutputKw =
    Math.round(
      BRIDGE_PV_CAPACITY_KW * (irradianceWm2 / 1000) * bridgeProj * 0.88 * 10,
    ) / 10;

  const totalOutputKw =
    Math.round((outputPerStationKw * TOTAL_STATIONS + bridgeOutputKw) * 10) / 10;

  return {
    yawRad,
    tiltRad,
    tiltDeg: Math.round((tiltRad * 180) / Math.PI),
    isTracking: true,
    irradianceWm2,
    outputPerStationKw,
    bridgeOutputKw,
    totalOutputKw,
  };
}

/**
 * Computes slipstream turbine energy output (kW) driven by nearby speeding trains & highway cars.
 */
export function computeTurbineWakeBoost(
  turbineX: number,
  trainPositions: ReadonlyArray<{ x: number; speedMs: number }>,
  carPositions: ReadonlyArray<{ x: number; speedMs: number }>,
): number {
  let boost = 0;
  for (const t of trainPositions) {
    const dist = Math.abs(t.x - turbineX);
    if (dist < 42 && t.speedMs > 2) {
      const proximity = 1 - dist / 42;
      boost += proximity * (t.speedMs / 28) * 2.4;
    }
  }
  for (const c of carPositions) {
    const dist = Math.abs(c.x - turbineX);
    if (dist < 22 && c.speedMs > 4) {
      const proximity = 1 - dist / 22;
      boost += proximity * (c.speedMs / 32) * 0.55;
    }
  }
  return Math.min(3.4, boost);
}

/**
 * Balances solar + slipstream wind generation against highway lighting + EV charger load
 * and computes export/import against the main public electrical grid.
 */
export function computeEnergyGridState(params: {
  solarStationsKw: number;
  bridgeSolarKw: number;
  windTotalKw: number;
  streetLightLevel: number;
  evLoadKw: number;
}): EnergyGridState {
  const solarTotalKw =
    Math.round((params.solarStationsKw + params.bridgeSolarKw) * 10) / 10;
  const totalGenerationKw =
    Math.round((solarTotalKw + params.windTotalKw) * 10) / 10;
  // 5 km corridor lighting poles + train station/platform + VMS gantry lights
  const lightingLoadKw = Math.round((4.5 + params.streetLightLevel * 24.5) * 10) / 10;
  const netGridKw =
    Math.round((totalGenerationKw - lightingLoadKw - params.evLoadKw) * 10) / 10;

  let gridFeedStatus: EnergyGridState['gridFeedStatus'] = 'تغذية ذاتية متوازنة';
  if (netGridKw > 4) {
    gridFeedStatus = 'فائض للشبكة العامة';
  } else if (netGridKw < -2) {
    gridFeedStatus = 'سحب من الشبكة العامة';
  }

  return {
    solarStationsKw: params.solarStationsKw,
    bridgeSolarKw: params.bridgeSolarKw,
    solarTotalKw,
    windTotalKw: params.windTotalKw,
    totalGenerationKw,
    lightingLoadKw,
    evLoadKw: params.evLoadKw,
    netGridKw,
    gridFeedStatus,
  };
}

/**
 * Determines whether a vehicle speed violates the limit and computes tiered fine amount.
 */
export function evaluateSpeedViolation(
  speedKmh: number,
  limitKmh: number = DEFAULT_SPEED_LIMIT_KMH,
): { isViolation: boolean; overByKmh: number; fineAmount: number } {
  const overByKmh = Math.round(speedKmh - limitKmh);
  if (overByKmh <= 5) {
    return { isViolation: false, overByKmh: Math.max(0, overByKmh), fineAmount: 0 };
  }
  let fineAmount = 300;
  if (overByKmh > 40) fineAmount = 1500;
  else if (overByKmh > 25) fineAmount = 900;
  else if (overByKmh > 15) fineAmount = 500;
  return { isViolation: true, overByKmh, fineAmount };
}

/**
 * Checks whether a heavy freight truck has deviated out of its mandatory right lane.
 */
export function evaluateTruckLaneViolation(
  truckZ: number,
  dir: 1 | -1,
  tolerance: number = 1.4,
): { isViolation: boolean; expectedLaneZ: number; deviationMeters: number } {
  const expectedLaneZ = dir === 1 ? LANE_Z.eastTruck : LANE_Z.westTruck;
  const deviationMeters = Math.abs(truckZ - expectedLaneZ);
  return {
    isViolation: deviationMeters > tolerance,
    expectedLaneZ,
    deviationMeters: Math.round(deviationMeters * 10) / 10,
  };
}

/**
 * Builds a structured Arabic speed violation record — intercepted directly by the Drone with audible warning!
 */
export function createViolationRecord(params: {
  id: string;
  plate: string;
  vehicleLabel: string;
  recordedSpeedKmh: number;
  limitKmh: number;
  sceneX: number;
  timeOfDay: number;
}): ViolationRecord {
  const evalResult = evaluateSpeedViolation(
    params.recordedSpeedKmh,
    params.limitKmh,
  );
  return {
    id: params.id,
    kind: 'speed',
    kindLabel: 'تجاوز سرعة (إيقاف بالدرون)',
    plate: params.plate,
    vehicleLabel: params.vehicleLabel,
    detail: `${Math.round(params.recordedSpeedKmh)} كم/س (الحد ${Math.round(params.limitKmh)}) — الدرون أطلق إنذاراً صوتياً وأوقفها دون تعطيل الشرطة`,
    fineAmount: Math.max(300, evalResult.fineAmount),
    kmMarker: sceneXToKm(params.sceneX),
    timestamp: formatTimeOfDay(params.timeOfDay),
    status: 'تم الإيقاف بالدرون',
  };
}

/**
 * Builds a mandatory right-lane violation record for a freight truck.
 */
export function createTruckViolationRecord(params: {
  id: string;
  plate: string;
  vehicleLabel: string;
  sceneX: number;
  timeOfDay: number;
}): ViolationRecord {
  return {
    id: params.id,
    kind: 'truck_lane',
    kindLabel: 'مخالفة حارة النقل',
    plate: params.plate,
    vehicleLabel: params.vehicleLabel,
    detail: 'خروج شاحنة نقل عن الحارة اليمنى المخصصة — تنبيه صوتي من الدرون وإرجاع فوري للحارة',
    fineAmount: 2000,
    kmMarker: sceneXToKm(params.sceneX),
    timestamp: formatTimeOfDay(params.timeOfDay),
    status: 'تم الإيقاف بالدرون',
  };
}

/**
 * Builds a high-priority reckless driving / wanted vehicle alert transmitted to Police Hub.
 */
export function createRecklessViolationRecord(params: {
  id: string;
  plate: string;
  vehicleLabel: string;
  sceneX: number;
  timeOfDay: number;
}): ViolationRecord {
  return {
    id: params.id,
    kind: 'reckless',
    kindLabel: 'تهور / مطلوب أمنياً',
    plate: params.plate,
    vehicleLabel: params.vehicleLabel,
    detail: 'تغيير مسارات عشوائي ومطابقة لوحة مطلوب أمنياً — بث لحظي وخروج الدورية من مركز الطوارئ',
    fineAmount: 3500,
    kmMarker: sceneXToKm(params.sceneX),
    timestamp: formatTimeOfDay(params.timeOfDay),
    status: 'مُبلَّغ للشرطة',
  };
}

/**
 * Generates emergency agency dispatch alerts for a highway accident.
 * When `useBrtLane` is true (heavy congestion), coordinates emergency transit with the BRT station!
 */
export function createAccidentAlerts(
  accidentId: string,
  sceneX: number,
  timeOfDay: number,
  useBrtLane: boolean = false,
): EmergencyAlert[] {
  const kmMarker = sceneXToKm(sceneX);
  const timestamp = formatTimeOfDay(timeOfDay);
  const alerts: EmergencyAlert[] = [
    {
      id: `${accidentId}-ops`,
      agency: 'غرفة عمليات المرور',
      message: useBrtLane
        ? `حادثة عند ${kmMarker.toFixed(1)} كم مع ازدحام شديد — تحويل فرق الإنقاذ لمسار الأتوبيس الترددي BRT فوراً`
        : `رصد تصادم عند ${kmMarker.toFixed(1)} كم — إبعاد المركبات وفتح حارة إنقاذ إلزامية فوراً`,
      kmMarker,
      etaSeconds: 3,
      status: 'تم الإبلاغ',
      timestamp,
    },
    {
      id: `${accidentId}-amb`,
      agency: 'الإسعاف',
      message: useBrtLane
        ? `خروج من مركز الطوارئ والعبور عبر مسار BRT السريع نحو ${kmMarker.toFixed(1)} كم`
        : `خروج من مركز الطوارئ عبر حارة الطوارئ المفتوحة نحو ${kmMarker.toFixed(1)} كم`,
      kmMarker,
      etaSeconds: useBrtLane ? 7 : 9,
      status: 'في الطريق',
      timestamp,
    },
    {
      id: `${accidentId}-cd`,
      agency: 'الدفاع المدني',
      message: useBrtLane
        ? `تحريك عربة الإنقاذ عبر مسار BRT بالتنسيق مع المحطة لتخطي الزحام عند ${kmMarker.toFixed(1)} كم`
        : `تحريك عربة إطفاء وإنقاذ عبر الحارة المخصصة لتأمين الموقع عند ${kmMarker.toFixed(1)} كم`,
      kmMarker,
      etaSeconds: useBrtLane ? 10 : 12,
      status: 'في الطريق',
      timestamp,
    },
    {
      id: `${accidentId}-pol`,
      agency: 'دورية الشرطة',
      message: `تأمين محيط الحادث وتنظيم التحويلة ومنع التكدس خلف ${kmMarker.toFixed(1)} كم`,
      kmMarker,
      etaSeconds: 6,
      status: 'تم الإبلاغ',
      timestamp,
    },
  ];

  if (useBrtLane) {
    alerts.unshift({
      id: `${accidentId}-brt`,
      agency: 'إدارة محطة BRT',
      message: `تفعيل أولوية الطوارئ: إيقاف مؤقت للأتوبيسات بالمحطة وإخلاء مسار BRT بالكامل لسيارات الإنقاذ`,
      kmMarker: 2.0,
      etaSeconds: 1,
      status: 'تم الإبلاغ',
      timestamp,
    });
  }

  return alerts;
}

/**
 * Computes lateral target Z for an eastbound vehicle when opening a mandatory emergency rescue lane.
 */
export function computeRescueLaneTargetZ(
  normalZ: number,
  carX: number,
  accidentX: number,
  isAccidentActive: boolean,
  maintenanceActive: boolean = false,
): number {
  if (isAccidentActive && carX < accidentX + 26 && carX > accidentX - 135) {
    if (normalZ <= LANE_Z.eastFast + 1.5) {
      return LANE_Z.eastMid + 0.6;
    }
    if (normalZ <= LANE_Z.eastMid + 1.5) {
      return LANE_Z.eastTruck;
    }
    return LANE_Z.eastShoulder;
  }
  // Keep right shoulder/outer edge clear around the road maintenance crew work zone
  if (
    maintenanceActive &&
    carX > MAINTENANCE_ZONE_X - 32 &&
    carX < MAINTENANCE_ZONE_X + 26 &&
    normalZ >= LANE_Z.eastTruck - 1.2
  ) {
    return LANE_Z.eastMid + 0.4;
  }
  return normalZ;
}

/**
 * Finds the nearest 1 km drone charging pad station for a given X coordinate.
 */
export function findNearestStation(x: number): HighwayStationDef {
  let best = HIGHWAY_STATIONS[0];
  let bestDist = Math.abs(x - best.x);
  for (let i = 1; i < HIGHWAY_STATIONS.length; i++) {
    const d = Math.abs(x - HIGHWAY_STATIONS[i].x);
    if (d < bestDist) {
      best = HIGHWAY_STATIONS[i];
      bestDist = d;
    }
  }
  return best;
}

/**
 * Computes safe following target speed when a vehicle approaches an obstacle or slower car ahead.
 */
export function computeSafeFollowSpeed(
  baseSpeed: number,
  gapMeters: number,
  safeGap: number = 14,
  stopGap: number = 6.5,
): number {
  if (gapMeters >= safeGap) return baseSpeed;
  if (gapMeters <= stopGap) return 0;
  const factor = (gapMeters - stopGap) / (safeGap - stopGap);
  return baseSpeed * factor;
}

/**
 * Computes mandatory safe speed for vehicles approaching a closed hazmat flammable tanker fire.
 * Vehicles approaching within FIRE_SAFE_RADIUS_M must halt completely behind the safe perimeter!
 */
export function computeSafeHazardSpeed(
  baseSpeed: number,
  carX: number,
  fireX: number,
  dir: 1 | -1,
  safeRadius: number = FIRE_SAFE_RADIUS_M,
): number {
  const distAhead = (fireX - carX) * dir;
  // Already past fire moving away — let it clear the scene safely
  if (distAhead < -safeRadius * 0.45) return baseSpeed;
  // Inside or right at the blast perimeter — full mandatory stop!
  if (distAhead <= safeRadius) return 0;
  // Smooth braking zone 34 m prior to safe perimeter
  const brakeSpan = 34;
  if (distAhead < safeRadius + brakeSpan) {
    return baseSpeed * ((distAhead - safeRadius) / brakeSpan);
  }
  return baseSpeed;
}

/**
 * Generates emergency agency dispatch alerts for a flammable tanker fire closing the Cairo Ring Road.
 */
export function createFireEmergencyAlerts(
  fireId: string,
  sceneX: number,
  timeOfDay: number,
): EmergencyAlert[] {
  const kmMarker = sceneXToKm(sceneX);
  const timestamp = formatTimeOfDay(timeOfDay);
  return [
    {
      id: `${fireId}-ops`,
      agency: 'غرفة عمليات المرور',
      message: `إغلاق كامل للطريق الدائري في الاتجاهين عند ${kmMarker.toFixed(1)} كم — حريق صهريج مواد مشتعلة وفرض حرم أمان ${FIRE_SAFE_RADIUS_M} م`,
      kmMarker,
      etaSeconds: 1,
      status: 'تم الإبلاغ',
      timestamp,
    },
    {
      id: `${fireId}-cd`,
      agency: 'الحماية المدنية',
      message: `فتح بوابة الطوارئ لسيارة الإطفاء للوصول مباشرة للصهريج المشتعل وبدء ضخ الرغوة عند ${kmMarker.toFixed(1)} كم`,
      kmMarker,
      etaSeconds: 5,
      status: 'في الطريق',
      timestamp,
    },
    {
      id: `${fireId}-amb`,
      agency: 'الإسعاف',
      message: `سماح خاص للإسعاف بالعبور خلف الإطفاء للوصول الفوري لموقع الحريق عند ${kmMarker.toFixed(1)} كم`,
      kmMarker,
      etaSeconds: 6,
      status: 'في الطريق',
      timestamp,
    },
    {
      id: `${fireId}-pol`,
      agency: 'دورية الشرطة',
      message: `إغلاق مداخل ومخارج الدائري وتحويل الحركة بالكامل بالتنسيق مع الدرونات وأجهزة الإنذار الصوتي`,
      kmMarker,
      etaSeconds: 4,
      status: 'تم الإبلاغ',
      timestamp,
    },
  ];
}

export function getDroneModeLabel(mode: DroneMode): string {
  switch (mode) {
    case 'patrol':
      return 'درون رايح + درون راجع فوق الدائري';
    case 'charging':
      return 'شحن سريع على منصة 1 كم';
    case 'track_speeder':
      return 'إيقاف سرعة بالدرون + إنذار صوتي';
    case 'track_truck_violation':
      return 'رصد انحراف شاحنة + إنذار صوتي';
    case 'track_reckless':
      return 'مراقبة تهور وإرسال للشرطة';
    case 'track_accident':
      return 'توجيه السيارات لمسار آمن ومنع الزحام';
    case 'contain_fire':
      return 'إغلاق كامل للطريق + إنذار حريق مواد مشتعلة';
  }
}

export function getPoliceStatusLabel(status: PoliceStatus): string {
  switch (status) {
    case 'standby':
      return 'بمركز الطوارئ الجانبي';
    case 'chasing':
      return 'ملاحقة فورية';
    case 'intercepted':
      return 'تم الاستيقاف';
    case 'returning':
      return 'عودة لمركز الطوارئ';
  }
}

export function clamp01(v: number): number {
  if (v <= 0) return 0;
  if (v >= 1) return 1;
  return v;
}
