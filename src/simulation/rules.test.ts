import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FIRE_SAFE_RADIUS_M,
  HIGHWAY_STATIONS,
  LANE_Z,
  MAINTENANCE_ZONE_X,
  computeEnergyGridState,
  computeRescueLaneTargetZ,
  computeSafeFollowSpeed,
  computeSafeHazardSpeed,
  computeSolarTracker,
  computeSunState,
  computeTurbineWakeBoost,
  createAccidentAlerts,
  createFireEmergencyAlerts,
  createRecklessViolationRecord,
  createTruckViolationRecord,
  createViolationRecord,
  evaluateSpeedViolation,
  evaluateTruckLaneViolation,
  findNearestStation,
  formatTimeOfDay,
  sceneXToKm,
} from './rules';

test('extended 4 km highway has 5 smart drone stations spaced every 1 km', () => {
  assert.equal(HIGHWAY_STATIONS.length, 5);
  assert.equal(HIGHWAY_STATIONS[0].kmMarker, 0);
  assert.equal(HIGHWAY_STATIONS[2].kmMarker, 2);
  assert.equal(HIGHWAY_STATIONS[4].kmMarker, 4);
  const gap01 = HIGHWAY_STATIONS[1].x - HIGHWAY_STATIONS[0].x;
  const gap34 = HIGHWAY_STATIONS[4].x - HIGHWAY_STATIONS[3].x;
  assert.equal(gap01, gap34);
  assert.equal(sceneXToKm(HIGHWAY_STATIONS[0].x), 0);
  assert.equal(sceneXToKm(HIGHWAY_STATIONS[4].x), 4);
});

test('expanded highway keeps BRT median centered and right-hand truck lanes outer', () => {
  assert.equal(LANE_Z.brtWest, -3.8);
  assert.equal(LANE_Z.brtEast, 3.8);
  assert.ok(Math.abs(LANE_Z.eastTruck) > Math.abs(LANE_Z.eastMid));
  assert.ok(Math.abs(LANE_Z.eastMid) > Math.abs(LANE_Z.eastFast));
  assert.ok(Math.abs(LANE_Z.eastFast) > Math.abs(LANE_Z.brtEast));
  assert.ok(Math.abs(LANE_Z.westTruck) > Math.abs(LANE_Z.westFast));
});

test('solar tracker includes all 5 stations + bridge PV and zeroes at night', () => {
  const noon = computeSolarTracker(computeSunState(12));
  const night = computeSolarTracker(computeSunState(23));
  assert.equal(noon.isTracking, true);
  assert.ok(noon.bridgeOutputKw > 10);
  assert.ok(noon.totalOutputKw > noon.outputPerStationKw * 5);
  assert.equal(night.isTracking, false);
  assert.equal(night.totalOutputKw, 0);
});

test('slipstream wind turbines gain boost from passing trains and vehicles and feed grid balance', () => {
  const idleBoost = computeTurbineWakeBoost(0, [{ x: 120, speedMs: 25 }], [{ x: 90, speedMs: 28 }]);
  const activeBoost = computeTurbineWakeBoost(0, [{ x: 4, speedMs: 28 }], [{ x: 3, speedMs: 30 }]);
  assert.equal(idleBoost, 0);
  assert.ok(activeBoost > 1.8);

  const dayGrid = computeEnergyGridState({
    solarStationsKw: 75,
    bridgeSolarKw: 18,
    windTotalKw: 26,
    streetLightLevel: 0,
    evLoadKw: 23,
  });
  assert.ok(dayGrid.netGridKw > 50);
  assert.equal(dayGrid.gridFeedStatus, 'فائض للشبكة العامة');

  const nightGrid = computeEnergyGridState({
    solarStationsKw: 0,
    bridgeSolarKw: 0,
    windTotalKw: 12,
    streetLightLevel: 1,
    evLoadKw: 23,
  });
  assert.ok(nightGrid.netGridKw < 0);
  assert.equal(nightGrid.gridFeedStatus, 'سحب من الشبكة العامة');
});

test('drone speed stop, truck deviation, reckless alerts, and BRT congestion coordination', () => {
  assert.equal(evaluateSpeedViolation(170, 120).fineAmount, 1500);
  const speedRec = createViolationRecord({
    id: 's1',
    plate: 'أ ب 1234',
    vehicleLabel: 'رياضية',
    recordedSpeedKmh: 168,
    limitKmh: 120,
    sceneX: 0,
    timeOfDay: 10.5,
  });
  assert.equal(speedRec.status, 'تم الإيقاف بالدرون');

  const deviatedEast = evaluateTruckLaneViolation(LANE_Z.eastFast, 1);
  assert.equal(deviatedEast.isViolation, true);

  const truckRec = createTruckViolationRecord({
    id: 't1',
    plate: 'ن ق ل 8021',
    vehicleLabel: 'شاحنة نقل ثقيل',
    sceneX: -20,
    timeOfDay: 11,
  });
  assert.equal(truckRec.status, 'تم الإيقاف بالدرون');

  const reckRec = createRecklessViolationRecord({
    id: 'r1',
    plate: 'خ ط ر 9910',
    vehicleLabel: 'مركبة متهورة',
    sceneX: 15,
    timeOfDay: 12,
  });
  assert.equal(reckRec.status, 'مُبلَّغ للشرطة');

  const normalAlerts = createAccidentAlerts('acc-1', 28, 14, false);
  assert.equal(normalAlerts.length, 4);

  const brtAlerts = createAccidentAlerts('acc-2', 28, 14, true);
  assert.equal(brtAlerts.length, 5);
  assert.equal(brtAlerts[0].agency, 'إدارة محطة BRT');
});

test('rescue lane clearance and maintenance work-zone diversion protect crews and responders', () => {
  const shiftedRescue = computeRescueLaneTargetZ(LANE_Z.eastFast, 0, 28, true, false);
  assert.ok(shiftedRescue > LANE_Z.eastFast);

  const shiftedWorkZone = computeRescueLaneTargetZ(
    LANE_Z.eastTruck,
    MAINTENANCE_ZONE_X - 5,
    28,
    false,
    true,
  );
  assert.ok(shiftedWorkZone < LANE_Z.eastTruck, 'trucks must move left around active maintenance crew');

  assert.equal(findNearestStation(0).kmMarker, 2);
  assert.equal(formatTimeOfDay(25), '01:00');
  assert.equal(computeSafeFollowSpeed(25, 5), 0);
});

test('hazmat flammable tanker fire enforces safe blast radius stop in both directions', () => {
  const fireX = 48;
  assert.equal(computeSafeHazardSpeed(24, fireX - FIRE_SAFE_RADIUS_M + 10, fireX, 1), 0);
  assert.equal(computeSafeHazardSpeed(24, fireX + FIRE_SAFE_RADIUS_M - 10, fireX, -1), 0);
  const braking = computeSafeHazardSpeed(24, fireX - FIRE_SAFE_RADIUS_M - 17, fireX, 1);
  assert.ok(braking > 0 && braking < 24);
  assert.equal(computeSafeHazardSpeed(24, fireX - FIRE_SAFE_RADIUS_M - 60, fireX, 1), 24);

  const alerts = createFireEmergencyAlerts('fire-1', fireX, 17);
  assert.equal(alerts.length, 4);
  assert.ok(alerts.some((a) => a.agency === 'الحماية المدنية'));
});

