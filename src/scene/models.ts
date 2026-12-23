import * as THREE from 'three';

export interface SceneMaterialLibrary {
  galvanizedSteel: THREE.MeshStandardMaterial;
  darkAnodized: THREE.MeshStandardMaterial;
  brushedAluminum: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  asphalt: THREE.MeshStandardMaterial;
  desert: THREE.MeshStandardMaterial;
  solarPanel: THREE.MeshPhysicalMaterial;
  solarBack: THREE.MeshStandardMaterial;
  glassCanopy: THREE.MeshPhysicalMaterial;
  dronePadDeck: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  lampEmitter: THREE.MeshStandardMaterial;
  lampCone: THREE.MeshBasicMaterial;
  chargeGlow: THREE.MeshStandardMaterial;
  padBeacon: THREE.MeshStandardMaterial;
  tireRubber: THREE.MeshStandardMaterial;
  alloyRim: THREE.MeshStandardMaterial;
  carGlass: THREE.MeshPhysicalMaterial;
  headlightMat: THREE.MeshStandardMaterial;
  headlightConeMat: THREE.MeshBasicMaterial;
  taillightMat: THREE.MeshStandardMaterial;
  coneOrange: THREE.MeshStandardMaterial;
  hazardYellow: THREE.MeshStandardMaterial;
  droneCarbon: THREE.MeshStandardMaterial;
  droneAccent: THREE.MeshStandardMaterial;
  lawn: THREE.MeshStandardMaterial;
  brtTeal: THREE.MeshStandardMaterial;
}

export interface SmartStationRig {
  group: THREE.Group;
  yawGroup: THREE.Group;
  tiltGroup: THREE.Group;
  padPosition: THREE.Vector3;
  stationX: number;
  kmMarker: number;
  chargeBarMesh?: THREE.Mesh;
}

export interface DroneRig {
  group: THREE.Group;
  rotors: THREE.Object3D[];
  gimbal: THREE.Object3D;
  scanCone: THREE.Mesh;
  scanConeMat: THREE.MeshBasicMaterial;
  strobeLeft: THREE.MeshStandardMaterial;
  strobeRight: THREE.MeshStandardMaterial;
}

export type VehicleKind =
  | 'sedan'
  | 'suv'
  | 'sports'
  | 'van'
  | 'ev'
  | 'police'
  | 'ambulance'
  | 'bus'
  | 'truck'
  | 'rescue';

export interface VehicleRig {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  redBeaconMat?: THREE.MeshStandardMaterial;
  blueBeaconMat?: THREE.MeshStandardMaterial;
  brakeLightMat: THREE.MeshStandardMaterial;
  hazardLeftMat?: THREE.MeshStandardMaterial;
  headlightCones: THREE.Mesh[];
  kind: VehicleKind;
}

/**
 * Builds the shared studio/outdoor PBR material library once.
 */
export function createMaterialLibrary(textures: {
  asphalt: THREE.CanvasTexture;
  solar: THREE.CanvasTexture;
  desert: THREE.CanvasTexture;
  dronePad: THREE.CanvasTexture;
  concrete: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  lightBeam: THREE.CanvasTexture;
  lawn: THREE.CanvasTexture;
}): SceneMaterialLibrary {
  return {
    galvanizedSteel: new THREE.MeshStandardMaterial({
      color: 0xb8c0c8,
      metalness: 0.78,
      roughness: 0.34,
    }),
    darkAnodized: new THREE.MeshStandardMaterial({
      color: 0x26303c,
      metalness: 0.65,
      roughness: 0.42,
    }),
    brushedAluminum: new THREE.MeshStandardMaterial({
      color: 0xd4dbe2,
      metalness: 0.85,
      roughness: 0.25,
    }),
    concrete: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.concrete,
      metalness: 0.05,
      roughness: 0.88,
    }),
    asphalt: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.asphalt,
      metalness: 0.04,
      roughness: 0.82,
    }),
    desert: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.desert,
      metalness: 0.0,
      roughness: 0.94,
    }),
    solarPanel: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: textures.solar,
      metalness: 0.35,
      roughness: 0.16,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
    }),
    solarBack: new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.4,
      roughness: 0.65,
    }),
    glassCanopy: new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      metalness: 0.1,
      roughness: 0.12,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    }),
    dronePadDeck: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.dronePad,
      metalness: 0.18,
      roughness: 0.62,
    }),
    contactShadow: new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.42,
    }),
    lampEmitter: new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xffd580,
      emissiveIntensity: 0.2,
      roughness: 0.2,
    }),
    lampCone: new THREE.MeshBasicMaterial({
      color: 0xffd27d,
      alphaMap: textures.lightBeam,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.FrontSide,
    }),
    chargeGlow: new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.4,
      roughness: 0.25,
    }),
    padBeacon: new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    }),
    tireRubber: new THREE.MeshStandardMaterial({
      color: 0x1b1d21,
      metalness: 0.05,
      roughness: 0.9,
    }),
    alloyRim: new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.88,
      roughness: 0.22,
    }),
    carGlass: new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      metalness: 0.2,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    }),
    headlightMat: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff4cc,
      emissiveIntensity: 0.4,
      roughness: 0.15,
    }),
    headlightConeMat: new THREE.MeshBasicMaterial({
      color: 0xffeeb0,
      alphaMap: textures.lightBeam,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.FrontSide,
    }),
    taillightMat: new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0xef4444,
      emissiveIntensity: 0.55,
      roughness: 0.25,
    }),
    coneOrange: new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.55,
      metalness: 0.05,
    }),
    hazardYellow: new THREE.MeshStandardMaterial({
      color: 0xeab308,
      roughness: 0.45,
      metalness: 0.1,
    }),
    droneCarbon: new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      metalness: 0.45,
      roughness: 0.42,
    }),
    droneAccent: new THREE.MeshStandardMaterial({
      color: 0xf97316,
      metalness: 0.2,
      roughness: 0.36,
    }),
    lawn: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.lawn,
      metalness: 0.0,
      roughness: 0.92,
    }),
    brtTeal: new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      metalness: 0.25,
      roughness: 0.32,
    }),
  };
}

/**
 * Builds a complete composite Smart Highway Pole Station containing:
 * 1) Stepped concrete foundation & tapered LED street light pole with cantilevered arms
 * 2) Dual-axis sun-tracking PV solar array (yaw + tilt actuated)
 * 3) Elevated 1 km Drone Charging Pad ("H") with beacons
 * 4) EV Fast-Charging bay canopy, dual charger pedestals & parked EV on stations 0 and 1
 * 5) Readable Arabic KM marker sign
 */
export function buildSmartPoleStation(
  stationX: number,
  stationZ: number,
  kmMarker: number,
  signTexture: THREE.CanvasTexture,
  mats: SceneMaterialLibrary,
  castShadow: boolean,
): SmartStationRig {
  const group = new THREE.Group();
  group.position.set(stationX, 0, stationZ);

  // Concrete station pad apron (offset y=0.04 to prevent Z-fighting)
  const apron = new THREE.Mesh(new THREE.BoxGeometry(22, 0.08, 10.5), mats.concrete);
  apron.position.set(0, 0.04, 0.5);
  apron.receiveShadow = true;
  group.add(apron);

  // Subtle contact shadow under whole station
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(24, 13), mats.contactShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, 0.015, 0.5);
  group.add(shadow);

  // ── 1) Smart Lighting Pole (center-front, reaches toward highway +Z) ──
  const poleGroup = new THREE.Group();
  poleGroup.position.set(0, 0.08, 3.3);
  group.add(poleGroup);

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.76, 0.9, 8), mats.concrete);
  plinth.position.y = 0.45;
  plinth.castShadow = castShadow;
  poleGroup.add(plinth);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 0.7, 12), mats.darkAnodized);
  collar.position.y = 1.25;
  collar.castShadow = castShadow;
  poleGroup.add(collar);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 10.8, 12), mats.galvanizedSteel);
  mast.position.y = 6.9;
  mast.castShadow = castShadow;
  poleGroup.add(mast);

  // Cantilevered twin LED street light arm reaching out over the westbound lanes (+Z)
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 11.4, 0),
    new THREE.Vector3(0, 12.25, 1.8),
    new THREE.Vector3(0, 12.45, 5.2),
  ]);
  const armGeo = new THREE.TubeGeometry(armCurve, 12, 0.11, 8, false);
  const arm = new THREE.Mesh(armGeo, mats.galvanizedSteel);
  arm.castShadow = castShadow;
  poleGroup.add(arm);

  // Rear counter-balance arm lighting the EV charging bay (-Z)
  const rearArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 2.8), mats.galvanizedSteel);
  rearArm.position.set(0, 11.75, -1.35);
  poleGroup.add(rearArm);

  // Main highway LED luminaire housing + emitter + additive beam cone
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.18, 1.65), mats.darkAnodized);
  head.position.set(0, 12.42, 5.65);
  head.castShadow = castShadow;
  poleGroup.add(head);

  const emitter = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.42), mats.lampEmitter);
  emitter.rotation.x = Math.PI / 2;
  emitter.position.set(0, 12.31, 5.65);
  poleGroup.add(emitter);

  const cone = new THREE.Mesh(new THREE.ConeGeometry(7.2, 12.3, 18, 1, true), mats.lampCone);
  cone.position.set(0, 6.18, 5.65);
  poleGroup.add(cone);

  // Rear bay luminaire
  const rearHead = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 1.05), mats.darkAnodized);
  rearHead.position.set(0, 11.72, -2.55);
  poleGroup.add(rearHead);

  const rearEmitter = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.88), mats.lampEmitter);
  rearEmitter.rotation.x = Math.PI / 2;
  rearEmitter.position.set(0, 11.63, -2.55);
  poleGroup.add(rearEmitter);

  // Battery energy storage cabinet next to pole base
  const batteryCab = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.0, 0.85), mats.darkAnodized);
  batteryCab.position.set(-1.35, 1.0, 0.1);
  batteryCab.castShadow = castShadow;
  poleGroup.add(batteryCab);

  const chargeLed = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.06), mats.chargeGlow);
  chargeLed.position.set(-1.35, 1.72, 0.54);
  poleGroup.add(chargeLed);

  // ── 2) Dual-Axis Sun-Tracking PV Solar Array (right side of station: +X) ──
  const trackerBase = new THREE.Group();
  trackerBase.position.set(6.2, 0.08, 0.1);
  group.add(trackerBase);

  const tFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.05, 0.6, 8), mats.concrete);
  tFoot.position.y = 0.3;
  tFoot.castShadow = castShadow;
  trackerBase.add(tFoot);

  const tColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 4.1, 14), mats.galvanizedSteel);
  tColumn.position.y = 2.65;
  tColumn.castShadow = castShadow;
  trackerBase.add(tColumn);

  // Yaw slew-drive ring (rotates around Y to follow sun azimuth)
  const yawGroup = new THREE.Group();
  yawGroup.position.set(0, 4.8, 0);
  trackerBase.add(yawGroup);

  const slewRing = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.38, 16), mats.darkAnodized);
  slewRing.castShadow = castShadow;
  yawGroup.add(slewRing);

  const yokeL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.9, 0.4), mats.galvanizedSteel);
  yokeL.position.set(-0.52, 0.35, 0);
  yawGroup.add(yokeL);
  const yokeR = yokeL.clone();
  yokeR.position.x = 0.52;
  yawGroup.add(yokeR);

  // Tilt cradle (pitches around X so local +Y faces the sun!)
  const tiltGroup = new THREE.Group();
  tiltGroup.position.set(0, 0.68, 0);
  yawGroup.add(tiltGroup);

  // Structural rear spine & cross ribs
  const spine = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.22, 0.28), mats.darkAnodized);
  spine.position.y = -0.18;
  tiltGroup.add(spine);

  for (const xOff of [-2.4, 0, 2.4]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 4.2), mats.galvanizedSteel);
    rib.position.set(xOff, -0.12, 0);
    tiltGroup.add(rib);
  }

  // Aluminum outer frame
  const panelFrame = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.18, 4.8), mats.brushedAluminum);
  panelFrame.castShadow = castShadow;
  panelFrame.receiveShadow = true;
  tiltGroup.add(panelFrame);

  // Top monocrystalline solar glass deck
  const panelTop = new THREE.Mesh(new THREE.PlaneGeometry(7.92, 4.52), mats.solarPanel);
  panelTop.rotation.x = -Math.PI / 2;
  panelTop.position.y = 0.1;
  tiltGroup.add(panelTop);

  // Rear dark backsheet so orbit underneath looks authentic
  const panelBottom = new THREE.Mesh(new THREE.PlaneGeometry(7.92, 4.52), mats.solarBack);
  panelBottom.rotation.x = Math.PI / 2;
  panelBottom.position.y = -0.1;
  tiltGroup.add(panelBottom);

  // ── 3) Elevated Drone Inductive Charging Pad ("H") ──
  const padGroup = new THREE.Group();
  padGroup.position.set(-5.6, 0.08, 2.1);
  group.add(padGroup);

  const padBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.4, 2.6), mats.concrete);
  padBase.position.y = 0.2;
  padGroup.add(padBase);

  const padMast = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 5.8, 12), mats.galvanizedSteel);
  padMast.position.y = 3.1;
  padMast.castShadow = castShadow;
  padGroup.add(padMast);

  // Diagonal collar gussets under pad deck
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.5, 0.14), mats.darkAnodized);
    strut.position.set(Math.cos(a) * 0.85, 5.45, Math.sin(a) * 0.85);
    strut.rotation.z = Math.cos(a) * 0.55;
    strut.rotation.x = -Math.sin(a) * 0.55;
    padGroup.add(strut);
  }

  const padDeckBody = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.55, 0.34, 8), mats.darkAnodized);
  padDeckBody.position.y = 6.08;
  padDeckBody.castShadow = castShadow;
  padDeckBody.receiveShadow = true;
  padGroup.add(padDeckBody);

  const padSurface = new THREE.Mesh(new THREE.CircleGeometry(2.55, 32), mats.dronePadDeck);
  padSurface.rotation.x = -Math.PI / 2;
  padSurface.position.y = 6.27;
  padGroup.add(padSurface);

  // 4 corner aviation beacons on the pad rim
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.22, 8), mats.padBeacon);
    beacon.position.set(Math.cos(angle) * 2.48, 6.32, Math.sin(angle) * 2.48);
    padGroup.add(beacon);
  }

  // World position where drones dock & recharge
  const padPosition = new THREE.Vector3(stationX - 5.6, 6.62, stationZ + 2.1);

  // ── 4) EV Fast-Charging Bay Canopy (left rear: -X, -Z) ──
  const bayGroup = new THREE.Group();
  bayGroup.position.set(-5.6, 0.08, -2.5);
  group.add(bayGroup);

  const bayCol1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.6, 0.26), mats.darkAnodized);
  bayCol1.position.set(-2.6, 1.8, -1.2);
  bayCol1.castShadow = castShadow;
  bayGroup.add(bayCol1);

  const bayCol2 = bayCol1.clone();
  bayCol2.position.x = 2.6;
  bayGroup.add(bayCol2);

  // Cantilevered canopy roof
  const canopyFrame = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.22, 4.1), mats.darkAnodized);
  canopyFrame.position.set(0, 3.68, 0.2);
  canopyFrame.rotation.x = 0.08;
  canopyFrame.castShadow = castShadow;
  bayGroup.add(canopyFrame);

  const canopyGlass = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.08, 3.7), mats.glassCanopy);
  canopyGlass.position.set(0, 3.78, 0.2);
  canopyGlass.rotation.x = 0.08;
  bayGroup.add(canopyGlass);

  // Dual DC Fast Charger Pedestals
  let chargeBarMesh: THREE.Mesh | undefined;
  for (const px of [-1.45, 1.45]) {
    const charger = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.75, 0.42), mats.brushedAluminum);
    charger.position.set(px, 0.88, -1.1);
    charger.castShadow = castShadow;
    bayGroup.add(charger);

    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.05), mats.darkAnodized);
    screen.position.set(px, 1.28, -0.87);
    bayGroup.add(screen);

    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.09, 0.06), mats.chargeGlow);
    bar.position.set(px, 1.56, -0.87);
    bayGroup.add(bar);
    if (!chargeBarMesh) chargeBarMesh = bar;

    // Hanging charging hose curve
    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(px + 0.3, 1.25, -1.05),
      new THREE.Vector3(px + 0.55, 0.72, -0.6),
      new THREE.Vector3(px + 0.42, 0.92, -0.05),
    ]);
    const cable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 10, 0.032, 6, false), mats.tireRubber);
    bayGroup.add(cable);
  }

  // Painted EV parking bay markings
  const bayPaintMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.7 });
  const bayStripeL = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 3.6), bayPaintMat);
  bayStripeL.rotation.x = -Math.PI / 2;
  bayStripeL.position.set(-2.9, 0.02, 0.5);
  bayGroup.add(bayStripeL);
  const bayStripeR = bayStripeL.clone();
  bayStripeR.position.x = 2.9;
  bayGroup.add(bayStripeR);

  // ── 5) Highway KM Distance Marker Sign ──
  const signGroup = new THREE.Group();
  signGroup.position.set(1.5, 0.08, 4.4);
  group.add(signGroup);

  for (const sx of [-1.45, 1.45]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.1, 8), mats.galvanizedSteel);
    post.position.set(sx, 1.55, 0);
    signGroup.add(post);
  }

  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.65, 0.12), mats.darkAnodized);
  signBoard.position.set(0, 3.05, 0);
  signBoard.castShadow = castShadow;
  signGroup.add(signBoard);

  const signFaceMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: signTexture,
    roughness: 0.42,
    metalness: 0.1,
  });
  const signFront = new THREE.Mesh(new THREE.PlaneGeometry(3.68, 1.55), signFaceMat);
  signFront.position.set(0, 3.05, 0.068);
  signGroup.add(signFront);

  // Also print on back so orbiting behind shows the sign
  const signBack = new THREE.Mesh(new THREE.PlaneGeometry(3.68, 1.55), signFaceMat);
  signBack.rotation.y = Math.PI;
  signBack.position.set(0, 3.05, -0.068);
  signGroup.add(signBack);

  return {
    group,
    yawGroup,
    tiltGroup,
    padPosition,
    stationX,
    kmMarker,
    chargeBarMesh,
  };
}

/**
 * Builds slender auxiliary street lighting poles placed along the south edge (+Z)
 * to create a balanced highway illumination corridor without obstructing camera view.
 */
export function buildSouthLightPole(
  x: number,
  mats: SceneMaterialLibrary,
  castShadow: boolean,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, 21.4);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.7, 8), mats.concrete);
  base.position.y = 0.35;
  g.add(base);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 9.8, 10), mats.galvanizedSteel);
  mast.position.y = 5.5;
  mast.castShadow = castShadow;
  g.add(mast);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 3.4), mats.galvanizedSteel);
  arm.position.set(0, 10.2, -1.65);
  g.add(arm);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 1.15), mats.darkAnodized);
  head.position.set(0, 10.16, -3.2);
  g.add(head);

  const emitter = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.96), mats.lampEmitter);
  emitter.rotation.x = Math.PI / 2;
  emitter.position.set(0, 10.07, -3.2);
  g.add(emitter);

  const cone = new THREE.Mesh(new THREE.ConeGeometry(5.8, 10.0, 14, 1, true), mats.lampCone);
  cone.position.set(0, 5.05, -3.2);
  g.add(cone);

  return g;
}

/**
 * Builds a detailed quadcopter autonomous patrol drone with spinning rotors,
 * gimbal camera, strobe beacons, and dynamic scanner beam cone.
 */
export function buildDrone(mats: SceneMaterialLibrary, castShadow: boolean): DroneRig {
  const group = new THREE.Group();

  // Primary body hull
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.36, 1.35), mats.droneCarbon);
  body.castShadow = castShadow;
  group.add(body);

  // Sculpted upper shell dome with orange patrol accent
  const shell = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.18, 1.05), mats.droneAccent);
  shell.position.set(0, 0.25, -0.04);
  group.add(shell);

  // Dual landing skids
  for (const sx of [-0.46, 0.46]) {
    const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 6), mats.galvanizedSteel);
    legF.position.set(sx, -0.34, 0.35);
    legF.rotation.z = sx > 0 ? -0.2 : 0.2;
    group.add(legF);
    const legR = legF.clone();
    legR.position.z = -0.35;
    group.add(legR);

    const skid = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 1.2), mats.darkAnodized);
    skid.position.set(sx * 1.12, -0.6, 0);
    group.add(skid);
  }

  // 4 diagonal arms, guards, motors & spinning twin-blade rotors
  const rotors: THREE.Object3D[] = [];
  const strobeLeft = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 2.0,
  });
  const strobeRight = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x22c55e,
    emissiveIntensity: 2.0,
  });

  const armOffsets: Array<[number, number]> = [
    [-1.08, 0.92],
    [1.08, 0.92],
    [-1.08, -0.92],
    [1.08, -0.92],
  ];

  for (let i = 0; i < armOffsets.length; i++) {
    const [ax, az] = armOffsets[i];
    const len = Math.hypot(ax, az);
    const angle = Math.atan2(ax, az);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, len), mats.droneCarbon);
    arm.position.set(ax * 0.5, 0.06, az * 0.5);
    arm.rotation.y = angle;
    group.add(arm);

    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.22, 10), mats.brushedAluminum);
    motor.position.set(ax, 0.16, az);
    group.add(motor);

    const guard = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.03, 6, 18), mats.droneAccent);
    guard.rotation.x = Math.PI / 2;
    guard.position.set(ax, 0.22, az);
    group.add(guard);

    const rotor = new THREE.Group();
    rotor.position.set(ax, 0.29, az);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.02, 0.09), mats.darkAnodized);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, 1.12), mats.darkAnodized);
    rotor.add(blade1, blade2);
    group.add(rotor);
    rotors.push(rotor);

    const strobe = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 8, 8),
      ax < 0 ? strobeLeft : strobeRight,
    );
    strobe.position.set(ax, -0.02, az);
    group.add(strobe);
  }

  // Underslung 2-axis optical gimbal camera
  const gimbal = new THREE.Group();
  gimbal.position.set(0, -0.34, 0.28);
  const camBody = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), mats.darkAnodized);
  gimbal.add(camBody);
  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.12, 0.14, 12),
    mats.chargeGlow,
  );
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, -0.04, 0.16);
  gimbal.add(lens);
  group.add(gimbal);

  // Dynamic downward scanning/radar beam cone (smooth alpha fade, no white blowout)
  const scanConeMat = new THREE.MeshBasicMaterial({
    color: 0x0ea5e9,
    alphaMap: mats.lampCone.alphaMap,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  const scanCone = new THREE.Mesh(new THREE.ConeGeometry(4.4, 12.6, 24, 1, true), scanConeMat);
  scanCone.position.set(0, -6.55, 0);
  group.add(scanCone);

  return {
    group,
    rotors,
    gimbal,
    scanCone,
    scanConeMat,
    strobeLeft,
    strobeRight,
  };
}

/**
 * Builds a composite multi-part vehicle oriented facing +X (local forward = +X).
 */
export function buildVehicle(
  kind: VehicleKind,
  bodyHex: number,
  mats: SceneMaterialLibrary,
  castShadow: boolean,
): VehicleRig {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];
  const headlightCones: THREE.Mesh[] = [];

  const dims = {
    sedan: { l: 4.5, w: 1.9, lowerH: 0.68, cabinL: 2.35, cabinH: 0.62, cabinX: -0.15, wheelR: 0.36 },
    suv: { l: 4.85, w: 2.08, lowerH: 0.84, cabinL: 3.1, cabinH: 0.78, cabinX: -0.25, wheelR: 0.42 },
    sports: { l: 4.65, w: 2.0, lowerH: 0.56, cabinL: 1.95, cabinH: 0.48, cabinX: -0.22, wheelR: 0.35 },
    van: { l: 5.5, w: 2.15, lowerH: 1.15, cabinL: 4.4, cabinH: 0.95, cabinX: -0.35, wheelR: 0.4 },
    ev: { l: 4.4, w: 1.9, lowerH: 0.66, cabinL: 2.55, cabinH: 0.62, cabinX: -0.1, wheelR: 0.36 },
    police: { l: 4.7, w: 1.96, lowerH: 0.72, cabinL: 2.45, cabinH: 0.64, cabinX: -0.12, wheelR: 0.37 },
    ambulance: { l: 5.7, w: 2.25, lowerH: 1.25, cabinL: 4.0, cabinH: 1.08, cabinX: -0.6, wheelR: 0.42 },
    bus: { l: 10.6, w: 2.48, lowerH: 1.38, cabinL: 10.2, cabinH: 1.32, cabinX: 0, wheelR: 0.48 },
    truck: { l: 9.2, w: 2.5, lowerH: 1.1, cabinL: 2.2, cabinH: 1.65, cabinX: 3.1, wheelR: 0.5 },
    rescue: { l: 7.4, w: 2.4, lowerH: 1.32, cabinL: 2.35, cabinH: 1.18, cabinX: 2.2, wheelR: 0.46 },
  }[kind];

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: bodyHex,
    metalness: kind === 'ambulance' || kind === 'van' ? 0.15 : 0.45,
    roughness: kind === 'ambulance' || kind === 'van' ? 0.42 : 0.28,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });

  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0xef4444,
    emissiveIntensity: 0.5,
    roughness: 0.25,
  });

  // Soft contact shadow disc directly underneath vehicle
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(dims.l + 1.1, dims.w + 1.0),
    mats.contactShadow,
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  group.add(shadow);

  // Lower body chassis
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(dims.l, dims.lowerH, dims.w),
    paintMat,
  );
  chassis.position.y = dims.wheelR + dims.lowerH * 0.44;
  chassis.castShadow = castShadow;
  chassis.receiveShadow = true;
  group.add(chassis);

  // Dark rocker bumpers (front + rear)
  const bumperF = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, dims.lowerH * 0.45, dims.w + 0.04),
    mats.darkAnodized,
  );
  bumperF.position.set(dims.l * 0.5 - 0.02, dims.wheelR + 0.14, 0);
  group.add(bumperF);

  const bumperR = bumperF.clone();
  bumperR.position.x = -dims.l * 0.5 + 0.02;
  group.add(bumperR);

  // Upper cabin
  const cabinColorMat =
    kind === 'police'
      ? new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, metalness: 0.2, roughness: 0.25, clearcoat: 0.9 })
      : paintMat;
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(dims.cabinL, dims.cabinH, dims.w * 0.86),
    cabinColorMat,
  );
  cabin.position.set(
    dims.cabinX,
    dims.wheelR + dims.lowerH * 0.88 + dims.cabinH * 0.46,
    0,
  );
  cabin.castShadow = castShadow;
  group.add(cabin);

  // Glass band wrap around cabin
  const glassBand = new THREE.Mesh(
    new THREE.BoxGeometry(dims.cabinL + 0.06, dims.cabinH * 0.62, dims.w * 0.88),
    mats.carGlass,
  );
  glassBand.position.set(dims.cabinX, cabin.position.y + 0.02, 0);
  group.add(glassBand);

  // Ambulance cab front windshield & medical cross stripes
  if (kind === 'ambulance') {
    const cabFront = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.85, dims.w * 0.92),
      paintMat,
    );
    cabFront.position.set(dims.l * 0.5 - 0.85, dims.wheelR + dims.lowerH * 0.98, 0);
    group.add(cabFront);

    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 });
    for (const sz of [-dims.w * 0.5 - 0.015, dims.w * 0.5 + 0.015]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(dims.l * 0.72, 0.24, 0.03), stripeMat);
      stripe.position.set(-0.35, dims.wheelR + 0.78, sz);
      group.add(stripe);

      // Red cross badge
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.04), stripeMat);
      vBar.position.set(-0.7, dims.wheelR + 1.55, sz);
      group.add(vBar);
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.04), stripeMat);
      hBar.position.set(-0.7, dims.wheelR + 1.55, sz);
      group.add(hBar);
    }
  }

  // Police door panels + push bar
  if (kind === 'police') {
    const whiteDoor = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, dims.lowerH * 0.82, dims.w + 0.03),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.15 }),
    );
    whiteDoor.position.set(-0.08, chassis.position.y + 0.02, 0);
    group.add(whiteDoor);

    const pushBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.52, 1.15),
      mats.darkAnodized,
    );
    pushBar.position.set(dims.l * 0.5 + 0.08, dims.wheelR + 0.32, 0);
    group.add(pushBar);
  }

  // BRT Electric Bus rooftop battery pods, side teal stripe & destination LED
  if (kind === 'bus') {
    const stripeMat = mats.brtTeal;
    for (const sz of [-dims.w * 0.5 - 0.02, dims.w * 0.5 + 0.02]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(dims.l * 0.96, 0.44, 0.04), stripeMat);
      band.position.set(0, dims.wheelR + 0.48, sz);
      group.add(band);
    }
    const roofPod1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.36, 1.55), mats.darkAnodized);
    roofPod1.position.set(2.0, dims.wheelR + dims.lowerH + dims.cabinH + 0.14, 0);
    const roofPod2 = roofPod1.clone();
    roofPod2.position.x = -2.0;
    group.add(roofPod1, roofPod2);

    const destSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.28, 1.55),
      mats.chargeGlow,
    );
    destSign.position.set(dims.l * 0.5 + 0.02, dims.wheelR + dims.lowerH + dims.cabinH * 0.58, 0);
    group.add(destSign);
  }

  // Heavy Freight Truck container box, chassis & exhaust
  if (kind === 'truck') {
    const boxMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.48,
      metalness: 0.22,
    });
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(6.35, 2.55, dims.w * 0.98), boxMat);
    cargo.position.set(-1.35, dims.wheelR + 1.88, 0);
    cargo.castShadow = castShadow;
    cargo.receiveShadow = true;
    group.add(cargo);

    const ribMat = mats.galvanizedSteel;
    for (const rx of [-3.9, -2.6, -1.3, 0.0, 1.25]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.58, dims.w * 1.01), ribMat);
      rib.position.set(rx, dims.wheelR + 1.88, 0);
      group.add(rib);
    }
    const fuelTank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 1.4, 10),
      mats.brushedAluminum,
    );
    fuelTank.rotation.z = Math.PI / 2;
    fuelTank.position.set(1.9, dims.wheelR + 0.15, dims.w * 0.42);
    group.add(fuelTank);
  }

  // Civil Defense Fire-Rescue equipment body & roof ladder
  if (kind === 'rescue') {
    const bodyRear = new THREE.Mesh(
      new THREE.BoxGeometry(4.65, 1.65, dims.w * 0.96),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.35, metalness: 0.2 }),
    );
    bodyRear.position.set(-1.15, dims.wheelR + 1.48, 0);
    bodyRear.castShadow = castShadow;
    group.add(bodyRear);

    for (const sz of [-dims.w * 0.49, dims.w * 0.49]) {
      const shutter = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 1.05, 0.05),
        mats.brushedAluminum,
      );
      shutter.position.set(-1.15, dims.wheelR + 1.38, sz);
      group.add(shutter);
    }
    const ladder = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.16, 0.65),
      mats.galvanizedSteel,
    );
    ladder.position.set(-1.05, dims.wheelR + 2.42, 0);
    group.add(ladder);
  }

  // Roof emergency lightbar for police, ambulance, and rescue truck
  let redBeaconMat: THREE.MeshStandardMaterial | undefined;
  let blueBeaconMat: THREE.MeshStandardMaterial | undefined;
  if (kind === 'police' || kind === 'ambulance' || kind === 'rescue') {
    redBeaconMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 0.4,
      roughness: 0.15,
    });
    blueBeaconMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x3b82f6,
      emissiveIntensity: 0.4,
      roughness: 0.15,
    });
    const barY =
      kind === 'ambulance'
        ? dims.wheelR + dims.lowerH * 0.88 + dims.cabinH + 0.12
        : kind === 'rescue'
          ? dims.wheelR + dims.lowerH * 0.88 + dims.cabinH + 0.12
          : dims.wheelR + dims.lowerH * 0.88 + dims.cabinH + 0.09;
    const barX = kind === 'ambulance' ? 1.05 : kind === 'rescue' ? 2.15 : dims.cabinX;

    const barMount = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 1.25), mats.darkAnodized);
    barMount.position.set(barX, barY, 0);
    group.add(barMount);

    const redPod = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.48), redBeaconMat);
    redPod.position.set(barX, barY + 0.09, 0.36);
    group.add(redPod);

    const bluePod = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.48), blueBeaconMat);
    bluePod.position.set(barX, barY + 0.09, -0.36);
    group.add(bluePod);
  }

  // Rear spoiler for sports car
  if (kind === 'sports') {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.07, dims.w * 0.92), mats.darkAnodized);
    wing.position.set(-dims.l * 0.42, dims.wheelR + dims.lowerH + 0.24, 0);
    group.add(wing);
  }

  // Headlights + tail/brake lights + night headlight cones projecting forward (+X)
  for (const sideZ of [-dims.w * 0.34, dims.w * 0.34]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.38), mats.headlightMat);
    hl.position.set(dims.l * 0.5 + 0.01, dims.wheelR + dims.lowerH * 0.48, sideZ);
    group.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.42), brakeLightMat);
    tl.position.set(-dims.l * 0.5 - 0.01, dims.wheelR + dims.lowerH * 0.52, sideZ);
    group.add(tl);

    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.35, 8.2, 14, 1, true), mats.headlightConeMat);
    // Tip (+Y) points toward lamp (-X); wide flare extends forward (+X)
    beam.rotation.z = Math.PI / 2;
    beam.position.set(dims.l * 0.5 + 4.1, dims.wheelR + 0.18, sideZ);
    beam.visible = false;
    group.add(beam);
    headlightCones.push(beam);
  }

  // 4 or 6 detailed wheels (tire + metallic rim)
  const wheelPositions: Array<[number, number]> =
    kind === 'bus' || kind === 'truck'
      ? [
          [dims.l * 0.34, dims.w * 0.5 + 0.02],
          [dims.l * 0.34, -dims.w * 0.5 - 0.02],
          [-dims.l * 0.14, dims.w * 0.5 + 0.02],
          [-dims.l * 0.14, -dims.w * 0.5 - 0.02],
          [-dims.l * 0.35, dims.w * 0.5 + 0.02],
          [-dims.l * 0.35, -dims.w * 0.5 - 0.02],
        ]
      : [
          [dims.l * 0.31, dims.w * 0.5 + 0.02],
          [dims.l * 0.31, -dims.w * 0.5 - 0.02],
          [-dims.l * 0.31, dims.w * 0.5 + 0.02],
          [-dims.l * 0.31, -dims.w * 0.5 - 0.02],
        ];
  const tireGeo = new THREE.CylinderGeometry(dims.wheelR, dims.wheelR, 0.28, 14);
  tireGeo.rotateX(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(dims.wheelR * 0.56, dims.wheelR * 0.56, 0.3, 10);
  rimGeo.rotateX(Math.PI / 2);

  for (const [wx, wz] of wheelPositions) {
    const wGroup = new THREE.Group();
    wGroup.position.set(wx, dims.wheelR, wz);
    const tire = new THREE.Mesh(tireGeo, mats.tireRubber);
    const rim = new THREE.Mesh(rimGeo, mats.alloyRim);
    wGroup.add(tire, rim);
    group.add(wGroup);
    wheels.push(wGroup);
  }

  return {
    group,
    wheels,
    redBeaconMat,
    blueBeaconMat,
    brakeLightMat,
    headlightCones,
    kind,
  };
}

/**
 * Builds distant desert sandstone mesas and scattered desert palms/shrubs using InstancedMesh
 * so the outdoor highway stretches naturally into horizon fog.
 */
export function buildDesertScenery(mats: SceneMaterialLibrary): THREE.Group {
  const scenery = new THREE.Group();

  // Low natural desert horizon ridges set far back so smart stations remain the hero focal anchors
  const mesaMat = new THREE.MeshStandardMaterial({
    color: 0xb08a66,
    roughness: 0.96,
    metalness: 0.0,
    flatShading: true,
  });

  const ridgeConfigs: Array<[number, number, number, number, number]> = [
    [-165, -135, 78, 13, 46],
    [-82, -148, 86, 17, 52],
    [15, -162, 105, 19, 58],
    [112, -142, 92, 15, 50],
    [195, -130, 82, 12, 44],
    [-185, 118, 68, 10, 40],
    [182, 122, 72, 11, 42],
  ];

  for (const [x, z, w, h, d] of ridgeConfigs) {
    const ridge = new THREE.Mesh(
      new THREE.CylinderGeometry(w * 0.28, w * 0.78, h, 8),
      mesaMat,
    );
    ridge.position.set(x, h * 0.42 - 0.8, z);
    ridge.scale.set(1.25, 1, d / w);
    scenery.add(ridge);
  }

  // Instanced desert boulders/shrubs along outer verges
  const shrubGeo = new THREE.DodecahedronGeometry(0.85, 0);
  const shrubMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.92,
    metalness: 0.0,
    flatShading: true,
  });
  const count = 48;
  const shrubs = new THREE.InstancedMesh(shrubGeo, shrubMat, count);
  const dummy = new THREE.Object3D();
  const c = new THREE.Color();
  let seed = 9182;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < count; i++) {
    const north = i % 2 === 0;
    const x = (rand() - 0.5) * 300;
    const z = north ? -48 - rand() * 34 : 38 + rand() * 34;
    const s = 0.65 + rand() * 1.15;
    dummy.position.set(x, s * 0.36, z);
    dummy.rotation.set(rand() * 0.4, rand() * Math.PI * 2, rand() * 0.4);
    dummy.scale.set(s * 1.25, s * 0.75, s);
    dummy.updateMatrix();
    shrubs.setMatrixAt(i, dummy.matrix);
    // Mix warm desert rock tones with sparse sage scrub
    c.setHex(i % 3 === 0 ? 0x6b7c59 : i % 3 === 1 ? 0x9c7b58 : 0x8b6e4e);
    shrubs.setColorAt(i, c);
  }
  shrubs.instanceMatrix.needsUpdate = true;
  if (shrubs.instanceColor) shrubs.instanceColor.needsUpdate = true;
  shrubs.computeBoundingSphere();
  scenery.add(shrubs);

  return scenery;
}

/**
 * Builds the hazard orange traffic cones & warning beacon placed at an accident scene.
 */
export function buildAccidentProps(mats: SceneMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const coneGeo = new THREE.ConeGeometry(0.28, 0.72, 10);
  const collarGeo = new THREE.CylinderGeometry(0.11, 0.16, 0.14, 10);
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

  const offsets: Array<[number, number]> = [
    [-9.5, -1.8],
    [-8.2, -0.4],
    [-6.8, 1.0],
    [-5.0, 1.6],
    [4.5, -1.6],
    [6.2, 0.8],
  ];
  for (const [cx, cz] of offsets) {
    const c = new THREE.Mesh(coneGeo, mats.coneOrange);
    c.position.set(cx, 0.36, cz);
    g.add(c);
    const band = new THREE.Mesh(collarGeo, whiteMat);
    band.position.set(cx, 0.44, cz);
    g.add(band);
  }

  // Glowing emergency warning ground ring
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(4.6, 5.2, 32),
    new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, 0.06, 0);
  g.add(ring);

  return g;
}

/**
 * Builds the central BRT Electric Bus Passenger Station (island platform at z = 0)
 * AND the full-span Solar-Covered Pedestrian Overpass Bridge connecting North & South
 * highway sides plus a central stair/elevator drop directly into the BRT station.
 */
export function buildBrtStationAndSolarBridge(
  x: number,
  brtSignTexture: THREE.CanvasTexture,
  mats: SceneMaterialLibrary,
  castShadow: boolean,
): THREE.Group {
  const root = new THREE.Group();
  root.position.set(x, 0, 0);

  // ── 1) Central BRT Island Platform (length 26m, width 3.6m, height 0.48m) ──
  const platform = new THREE.Mesh(new THREE.BoxGeometry(26, 0.48, 3.6), mats.concrete);
  platform.position.set(0, 0.24, 0);
  platform.receiveShadow = true;
  platform.castShadow = castShadow;
  root.add(platform);

  // Tactile amber safety strips along both boarding edges
  for (const sz of [-1.62, 1.62]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(25.6, 0.04, 0.24), mats.hazardYellow);
    strip.position.set(0, 0.49, sz);
    root.add(strip);
  }

  // Platform safety glass screen doors & emerald mullions
  const glassWallMat = new THREE.MeshPhysicalMaterial({
    color: 0xa7f3d0,
    metalness: 0.08,
    roughness: 0.1,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  for (const sz of [-1.52, 1.52]) {
    for (let sx = -10.5; sx <= 10.5; sx += 4.2) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.25, 0.08), glassWallMat);
      panel.position.set(sx, 1.6, sz);
      root.add(panel);
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.45, 0.16), mats.brtTeal);
      mullion.position.set(sx - 1.85, 1.7, sz);
      root.add(mullion);
    }
  }

  // Platform overhead shelter canopy + emerald trim
  const stRoof = new THREE.Mesh(new THREE.BoxGeometry(24.5, 0.22, 4.1), mats.darkAnodized);
  stRoof.position.set(0, 3.35, 0);
  stRoof.castShadow = castShadow;
  root.add(stRoof);

  const stTrim = new THREE.Mesh(new THREE.BoxGeometry(24.7, 0.14, 4.25), mats.brtTeal);
  stTrim.position.set(0, 3.48, 0);
  root.add(stTrim);

  // Benches on platform
  for (const bx of [-7.8, 7.8]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.48, 0.85), mats.darkAnodized);
    bench.position.set(bx, 0.72, 0);
    root.add(bench);
  }

  // ── 2) Solar-Covered Pedestrian Overpass Bridge (spans z = -20.8 .. +20.8) ──
  const deckY = 6.35; // High clear height for heavy trucks & BRT buses
  const bridgeLen = 41.6;
  const bridgeW = 4.6;

  const deck = new THREE.Mesh(new THREE.BoxGeometry(bridgeW, 0.46, bridgeLen), mats.darkAnodized);
  deck.position.set(0, deckY, 0);
  deck.castShadow = castShadow;
  deck.receiveShadow = true;
  root.add(deck);

  const floorStrip = new THREE.Mesh(new THREE.BoxGeometry(bridgeW - 0.5, 0.06, bridgeLen - 0.4), mats.concrete);
  floorStrip.position.set(0, deckY + 0.25, 0);
  root.add(floorStrip);

  const bridgeGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    metalness: 0.08,
    roughness: 0.1,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  for (const sideX of [-bridgeW / 2 + 0.12, bridgeW / 2 - 0.12]) {
    const glassSide = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.55, bridgeLen - 0.8), bridgeGlassMat);
    glassSide.position.set(sideX, deckY + 1.5, 0);
    root.add(glassSide);

    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, bridgeLen), mats.brushedAluminum);
    topRail.position.set(sideX, deckY + 2.86, 0);
    root.add(topRail);

    for (let rz = -19.2; rz <= 19.2; rz += 4.8) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.1, 0.28), mats.galvanizedSteel);
      rib.position.set(sideX, deckY + 1.55, rz);
      rib.castShadow = castShadow;
      root.add(rib);
    }
  }

  // Full-span Solar PV Roof Canopy covering the entire pedestrian bridge!
  const roofFrame = new THREE.Mesh(new THREE.BoxGeometry(bridgeW + 1.2, 0.22, bridgeLen + 1.6), mats.brushedAluminum);
  roofFrame.position.set(0, deckY + 3.08, 0);
  roofFrame.castShadow = castShadow;
  root.add(roofFrame);

  const bayLen = (bridgeLen + 0.6) / 8;
  for (let i = 0; i < 8; i++) {
    const pz = -bridgeLen * 0.5 + bayLen * (i + 0.5) - 0.2;
    const pvBay = new THREE.Mesh(new THREE.PlaneGeometry(bridgeW + 0.85, bayLen - 0.22), mats.solarPanel);
    pvBay.rotation.x = -Math.PI / 2;
    pvBay.position.set(0, deckY + 3.21, pz);
    root.add(pvBay);
  }

  // Support piers & Glass Elevator/Stair Towers on BOTH North & South sides
  const stairTreadMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.9,
    metalness: 0.1,
  });
  const stepNosingMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.65,
    metalness: 0.15,
  });
  for (const sideSign of [-1, 1]) {
    const towerZ = sideSign * 20.6;
    for (const px of [-1.75, 1.75]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.68, deckY, 0.72), mats.concrete);
      pier.position.set(px, deckY * 0.5, towerZ - sideSign * 0.6);
      pier.castShadow = castShadow;
      root.add(pier);
    }
    const stairGroup = new THREE.Group();
    const stairLen = 9.4;
    const stair = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, stairLen), stairTreadMat);
    const angle = sideSign * Math.atan2(deckY, 7.6);
    stair.rotation.x = angle;
    stair.position.set(0, deckY * 0.5, towerZ + sideSign * 3.8);
    stair.castShadow = castShadow;
    stair.receiveShadow = true;
    stairGroup.add(stair);

    // Subtle raised step treads along the ramp for realistic architectural detail
    const stepGeo = new THREE.BoxGeometry(2.42, 0.08, 0.18);
    const stepCount = 14;
    for (let s = 1; s < stepCount; s++) {
      const t = s / stepCount - 0.5;
      const sy = deckY * 0.5 - sideSign * t * deckY + 0.24;
      const sz = towerZ + sideSign * 3.8 + t * 7.6;
      const stepBar = new THREE.Mesh(stepGeo, stepNosingMat);
      stepBar.position.set(0, sy, sz);
      stairGroup.add(stepBar);
    }

    for (const rx of [-1.25, 1.25]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, stairLen), mats.darkAnodized);
      rail.rotation.x = angle;
      rail.position.set(rx, deckY * 0.5 + 0.62, towerZ + sideSign * 3.8);
      stairGroup.add(rail);
    }
    const landing = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 4.2), mats.concrete);
    landing.position.set(0, 0.07, towerZ + sideSign * 7.6);
    landing.receiveShadow = true;
    stairGroup.add(landing);

    const shaft = new THREE.Mesh(new THREE.BoxGeometry(2.2, deckY + 2.8, 2.2), bridgeGlassMat);
    shaft.position.set(3.15, (deckY + 2.8) * 0.5, towerZ);
    stairGroup.add(shaft);
    const shaftCap = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.28, 2.45), mats.brtTeal);
    shaftCap.position.set(3.15, deckY + 2.88, towerZ);
    stairGroup.add(shaftCap);

    root.add(stairGroup);
  }

  // Central access elevator/stair core dropping from bridge right down to BRT Island Platform!
  const centerCore = new THREE.Mesh(new THREE.BoxGeometry(2.3, deckY - 0.45, 2.4), bridgeGlassMat);
  centerCore.position.set(0, 0.48 + (deckY - 0.45) * 0.5, 0);
  root.add(centerCore);
  const coreFrame = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.16, 2.55), mats.brtTeal);
  coreFrame.position.set(0, 3.48, 0);
  root.add(coreFrame);

  // Prominent Arabic BRT Station Signage on bridge facades (with solid anodized frames)
  const signMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: brtSignTexture,
    roughness: 0.35,
    metalness: 0.1,
  });
  for (const fx of [-bridgeW / 2 - 0.12, bridgeW / 2 + 0.12]) {
    const sideFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.16, 14.7), mats.darkAnodized);
    sideFrame.position.set(fx - Math.sign(fx) * 0.08, deckY + 1.48, 0);
    root.add(sideFrame);

    const board = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 3.0), signMat);
    board.rotation.y = fx > 0 ? Math.PI / 2 : -Math.PI / 2;
    board.position.set(fx, deckY + 1.48, 0);
    root.add(board);
  }

  // South portal fascia sign mounted cleanly ABOVE the solar roof overhang so the stair doorway stays 100% open
  const portalZ = bridgeLen * 0.5 + 0.65;
  const portalY = deckY + 4.32;
  const frontBacking = new THREE.Mesh(new THREE.BoxGeometry(9.9, 2.22, 0.24), mats.darkAnodized);
  frontBacking.position.set(0, portalY, portalZ - 0.13);
  frontBacking.castShadow = castShadow;
  root.add(frontBacking);

  const frontBoard = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 2.0), signMat);
  frontBoard.position.set(0, portalY, portalZ + 0.01);
  root.add(frontBoard);

  // Twin aluminum struts anchoring the portal sign to the roof frame
  for (const sx of [-2.4, 2.4]) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.68, 0.22), mats.brushedAluminum);
    strut.position.set(sx, deckY + 3.4, portalZ - 0.13);
    root.add(strut);
  }

  return root;
}

/**
 * Builds lush landscaped lawn strips, curbs, and shade trees/palms lining both sides of the highway.
 */
export function buildRoadsideLandscaping(mats: SceneMaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const stripConfigs: Array<{ z: number; width: number }> = [
    { z: -32.2, width: 6.4 },
    { z: 27.6, width: 8.4 },
  ];
  for (const cfg of stripConfigs) {
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(440, cfg.width), mats.lawn);
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.set(0, 0.03, cfg.z);
    lawn.receiveShadow = true;
    group.add(lawn);

    const curbN = new THREE.Mesh(new THREE.BoxGeometry(440, 0.2, 0.36), mats.concrete);
    curbN.position.set(0, 0.1, cfg.z - cfg.width * 0.5);
    const curbS = curbN.clone();
    curbS.position.z = cfg.z + cfg.width * 0.5;
    group.add(curbN, curbS);
  }

  // Tree positions leaving clear space around bridge stairs (x = 0), Emergency Hub (x = -96),
  // maintenance gantry (x = 88), and smart station footprints.
  const treePositions: Array<[number, number, number]> = [];
  for (let x = -200; x <= 200; x += 15) {
    if (Math.abs(x) < 15) continue;
    // North verge trees (clear of wind turbine poles at z = -38.8)
    treePositions.push([x, -32.0 + ((x * 7) % 3) * 0.65, 0.96]);

    // South verge trees (keep clear of Emergency Hub driveway & VMS gantry)
    const inEmergencyHub = x > -120 && x < -72;
    const inVmsZone = x > 78 && x < 98;
    if (!inEmergencyHub && !inVmsZone) {
      treePositions.push([x + 5, 27.6 + ((x * 5) % 3) * 0.75, 0.94]);
      if (Math.abs(x) % 30 === 0) {
        treePositions.push([x - 4, 34.8, 1.08]);
      }
    }
  }

  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.36, 4.6, 8);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6f4f37, roughness: 0.92 });
  const crownGeo = new THREE.DodecahedronGeometry(2.15, 1);
  const crownMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.84,
    flatShading: true,
  });

  const count = treePositions.length;
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
  const crowns = new THREE.InstancedMesh(crownGeo, crownMat, count);
  const dummy = new THREE.Object3D();
  const c = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const [tx, tz, sc] = treePositions[i];
    const vary = 0.88 + (i % 5) * 0.08;
    const s = sc * vary;

    dummy.position.set(tx, 2.2 * s, tz);
    dummy.rotation.set(0, (i * 1.1) % Math.PI, ((i % 3) - 1) * 0.05);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 4.9 * s, tz);
    dummy.rotation.set((i % 4) * 0.2, i * 0.9, 0);
    dummy.scale.set(s * 1.15, s * 0.9, s * 1.1);
    dummy.updateMatrix();
    crowns.setMatrixAt(i, dummy.matrix);

    c.setHex(i % 3 === 0 ? 0x3b7a3c : i % 3 === 1 ? 0x4f8d48 : 0x2f6a3c);
    crowns.setColorAt(i, c);
  }
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  crowns.computeBoundingSphere();
  group.add(trunks, crowns);

  return group;
}

export interface WindTurbineRig {
  group: THREE.Group;
  rotor: THREE.Group;
  gridLedMat: THREE.MeshStandardMaterial;
  x: number;
}

export interface ElectricTrainRig {
  group: THREE.Group;
  headlightMat: THREE.MeshStandardMaterial;
  dir: 1 | -1;
}

export interface MaintenanceWorkZoneRig {
  group: THREE.Group;
  workers: THREE.Group[];
  arrowMats: THREE.MeshStandardMaterial[];
}

/**
 * Builds the two-way railway corridor (ballast, sleepers, rails) and central passenger train station.
 */
export function buildRailwayAndStation(
  stationX: number,
  trackWestZ: number,
  platformZ: number,
  trackEastZ: number,
  signTexture: THREE.CanvasTexture,
  mats: SceneMaterialLibrary,
  castShadow: boolean,
): THREE.Group {
  const root = new THREE.Group();
  const railLength = 440;

  // Gravel ballast bed spanning both tracks
  const ballastMat = new THREE.MeshStandardMaterial({
    color: 0x6b6f75,
    roughness: 0.95,
    metalness: 0.04,
  });
  const ballast = new THREE.Mesh(new THREE.BoxGeometry(railLength, 0.24, 16.5), ballastMat);
  ballast.position.set(0, 0.12, platformZ);
  ballast.receiveShadow = true;
  root.add(ballast);

  // Steel rails & instanced sleepers for both tracks
  const railSteelMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.35,
    metalness: 0.82,
  });
  const sleeperMat = new THREE.MeshStandardMaterial({
    color: 0x4b5563,
    roughness: 0.92,
  });
  const sleeperGeo = new THREE.BoxGeometry(0.45, 0.14, 2.75);
  const sleeperCountPerTrack = 110;
  const sleepers = new THREE.InstancedMesh(sleeperGeo, sleeperMat, sleeperCountPerTrack * 2);
  const dummy = new THREE.Object3D();
  let sIdx = 0;

  for (const tz of [trackWestZ, trackEastZ]) {
    for (const rOffset of [-0.95, 0.95]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(railLength, 0.14, 0.14), railSteelMat);
      rail.position.set(0, 0.34, tz + rOffset);
      root.add(rail);
    }
    for (let i = 0; i < sleeperCountPerTrack; i++) {
      const sx = -212 + i * 3.9;
      dummy.position.set(sx, 0.26, tz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      sleepers.setMatrixAt(sIdx++, dummy.matrix);
    }
  }
  sleepers.instanceMatrix.needsUpdate = true;
  root.add(sleepers);

  // Overhead electric catenary masts (clean slender steel portals)
  const catenaryMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.5, metalness: 0.6 });
  for (let cx = -180; cx <= 180; cx += 45) {
    for (const sideZ of [platformZ - 7.5, platformZ + 7.5]) {
      const mast = new THREE.Mesh(new THREE.BoxGeometry(0.28, 7.6, 0.28), catenaryMat);
      mast.position.set(cx, 3.8, sideZ);
      root.add(mast);
    }
    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 15.2), catenaryMat);
    crossBeam.position.set(cx, 7.35, platformZ);
    root.add(crossBeam);
  }
  for (const tz of [trackWestZ, trackEastZ]) {
    const wire = new THREE.Mesh(new THREE.BoxGeometry(railLength, 0.09, 0.09), mats.darkAnodized);
    wire.position.set(0, 6.75, tz);
    root.add(wire);
  }

  // Central Passenger Train Station Platform (between the two tracks)
  const st = new THREE.Group();
  st.position.set(stationX, 0, platformZ);

  const platform = new THREE.Mesh(new THREE.BoxGeometry(44, 0.96, 3.9), mats.concrete);
  platform.position.set(0, 0.48, 0);
  platform.receiveShadow = true;
  platform.castShadow = castShadow;
  st.add(platform);

  // Yellow safety boarding lines
  for (const ez of [-1.72, 1.72]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(43.2, 0.04, 0.24), mats.hazardYellow);
    stripe.position.set(0, 0.97, ez);
    st.add(stripe);
  }

  // Canopy roof + columns + blue transit accent fascia
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.35 });
  const accentBlueMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.38, metalness: 0.25 });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(40, 0.28, 4.7), canopyMat);
  roof.position.set(0, 4.45, 0);
  roof.castShadow = castShadow;
  st.add(roof);

  const fascia = new THREE.Mesh(new THREE.BoxGeometry(40.2, 0.18, 4.88), accentBlueMat);
  fascia.position.set(0, 4.62, 0);
  st.add(fascia);

  // Rooftop small solar panels on train station canopy
  for (let i = -3; i <= 3; i++) {
    const pv = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.8), mats.solarPanel);
    pv.rotation.x = -Math.PI / 2;
    pv.position.set(i * 5.2, 4.73, 0);
    st.add(pv);
  }

  for (let px = -16; px <= 16; px += 8) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.6, 0.28), mats.brushedAluminum);
    col.position.set(px, 2.7, 0);
    st.add(col);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.48, 0.8), mats.darkAnodized);
    bench.position.set(px + 3.2, 1.2, 0);
    if (px < 16) st.add(bench);
  }

  // Station glass windscreens
  const screenGlass = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    roughness: 0.12,
    metalness: 0.08,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  for (const wx of [-12, 0, 12]) {
    const glass = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.4, 0.08), screenGlass);
    glass.position.set(wx, 2.18, 0);
    st.add(glass);
  }

  // Prominent Arabic Train Station Sign facing highway & camera
  const signMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: signTexture,
    roughness: 0.35,
    metalness: 0.1,
  });
  const signBacking = new THREE.Mesh(new THREE.BoxGeometry(14.8, 3.1, 0.24), mats.darkAnodized);
  signBacking.position.set(0, 6.25, 2.28);
  st.add(signBacking);
  const signFront = new THREE.Mesh(new THREE.PlaneGeometry(14.4, 2.9), signMat);
  signFront.position.set(0, 6.25, 2.42);
  st.add(signFront);
  const signBack = new THREE.Mesh(new THREE.PlaneGeometry(14.4, 2.9), signMat);
  signBack.rotation.y = Math.PI;
  signBack.position.set(0, 6.25, 2.14);
  st.add(signBack);

  root.add(st);
  return root;
}

/**
 * Builds a sleek 3-car aerodynamic electric commuter train.
 */
export function buildElectricTrain(
  dir: 1 | -1,
  bodyHex: number,
  stripeHex: number,
  mats: SceneMaterialLibrary,
  castShadow: boolean,
): ElectricTrainRig {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.28, metalness: 0.3 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: stripeHex, roughness: 0.35, metalness: 0.25 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.4 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  const carOffsets = [-11.4, 0, 11.4];
  for (let i = 0; i < carOffsets.length; i++) {
    const cx = carOffsets[i];
    const car = new THREE.Group();
    car.position.set(cx, 0, 0);

    const shell = new THREE.Mesh(new THREE.BoxGeometry(10.6, 2.95, 2.85), bodyMat);
    shell.position.set(0, 2.25, 0);
    shell.castShadow = castShadow;
    car.add(shell);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(10.64, 0.38, 2.9), stripeMat);
    stripe.position.set(0, 1.65, 0);
    car.add(stripe);

    const windowBand = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.96, 2.92), mats.carGlass);
    windowBand.position.set(0, 2.68, 0);
    car.add(windowBand);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.35, 2.45), roofMat);
    roof.position.set(0, 3.85, 0);
    car.add(roof);

    // Bogies & wheels
    for (const bx of [-3.5, 3.5]) {
      const bogie = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 2.25), mats.darkAnodized);
      bogie.position.set(bx, 0.65, 0);
      car.add(bogie);
    }

    // Sloped aerodynamic nose on lead & tail cars
    if (i === 0 || i === 2) {
      const noseSign = i === 2 ? 1 : -1;
      const nose = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.35, 2.7), bodyMat);
      nose.position.set(noseSign * 5.85, 1.98, 0);
      nose.rotation.z = -noseSign * 0.22;
      car.add(nose);

      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 1.6), headlightMat);
      hl.position.set(noseSign * 6.72, 1.62, 0);
      car.add(hl);
    }

    // Roof pantograph on middle car
    if (i === 1) {
      const panto = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.95, 1.1), mats.brushedAluminum);
      panto.position.set(0, 4.9, 0);
      car.add(panto);
      const pHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 1.8), mats.darkAnodized);
      pHead.position.set(0, 5.9, 0);
      car.add(pHead);
    }

    group.add(car);
  }

  return { group, headlightMat, dir };
}

/**
 * Builds a vertical-axis slipstream wind turbine pole positioned between the highway
 * and the railway to capture airflow wake from speeding trains and cars.
 */
export function buildWindTurbinePole(
  x: number,
  z: number,
  mats: SceneMaterialLibrary,
  castShadow: boolean,
): WindTurbineRig {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  // Base grid transformer plinth & glowing feed indicator
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.45, 1.35), mats.concrete);
  base.position.set(0, 0.225, 0);
  group.add(base);

  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.45, 0.72), mats.darkAnodized);
  cabinet.position.set(0, 1.15, 0.12);
  group.add(cabinet);

  const gridLedMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.9,
    roughness: 0.25,
  });
  const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.08), gridLedMat);
  ledStrip.position.set(0, 1.55, 0.5);
  group.add(ledStrip);

  // Slender tapered steel tower pole
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 7.6, 12), mats.brushedAluminum);
  pole.position.set(0, 4.2, 0);
  pole.castShadow = castShadow;
  group.add(pole);

  // Vertical-axis Darrieus/Savonius rotor head spinning smoothly with wake airflow
  const rotor = new THREE.Group();
  rotor.position.set(0, 8.6, 0);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.2, 10), mats.darkAnodized);
  rotor.add(shaft);

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.28,
    metalness: 0.2,
  });
  const tipMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    roughness: 0.35,
    metalness: 0.25,
  });

  // 3 curved-feel vertical aerodynamic blades with horizontal struts
  for (let b = 0; b < 3; b++) {
    const angle = (b / 3) * Math.PI * 2;
    const armGroup = new THREE.Group();
    armGroup.rotation.y = angle;

    const topArm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 0.12), mats.darkAnodized);
    topArm.position.set(0.58, 1.45, 0);
    const botArm = topArm.clone();
    botArm.position.y = -1.45;
    armGroup.add(topArm, botArm);

    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.65, 0.58), bladeMat);
    blade.position.set(1.15, 0, 0);
    blade.rotation.y = 0.26;
    blade.castShadow = castShadow;
    armGroup.add(blade);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.65, 0.6), tipMat);
    stripe.position.set(1.15, 1.48, 0);
    stripe.rotation.y = 0.26;
    armGroup.add(stripe);

    rotor.add(armGroup);
  }

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.55, 10), tipMat);
  cap.position.set(0, 2.25, 0);
  rotor.add(cap);

  group.add(rotor);
  return { group, rotor, gridLedMat, x };
}

/**
 * Builds the dedicated roadside Emergency Services Hub where Police, Ambulance,
 * and Fire/Rescue vehicles remain parked cleanly off the highway until dispatched.
 */
export function buildEmergencyHub(
  x: number,
  z: number,
  signTexture: THREE.CanvasTexture,
  mats: SceneMaterialLibrary,
  castShadow: boolean,
): THREE.Group {
  const root = new THREE.Group();
  root.position.set(x, 0, z);

  // Concrete apron + connecting exit driveway straight onto eastbound highway edge
  const apron = new THREE.Mesh(new THREE.BoxGeometry(30, 0.14, 15), mats.concrete);
  apron.position.set(0, 0.07, 0);
  apron.receiveShadow = true;
  root.add(apron);

  const plainAsphaltMat = new THREE.MeshStandardMaterial({
    color: 0x333942,
    roughness: 0.92,
    metalness: 0.04,
  });
  const driveway = new THREE.Mesh(new THREE.BoxGeometry(16, 0.1, 10.5), plainAsphaltMat);
  driveway.position.set(0, 0.05, -10.5);
  driveway.receiveShadow = true;
  root.add(driveway);

  // Bay divider lane stripes
  for (const bx of [-12, -4, 4, 12]) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 8.2), mats.hazardYellow);
    line.position.set(bx, 0.15, -1.6);
    root.add(line);
  }

  // Shaded parking canopy covering 3 emergency bays (Police, Ambulance, Fire/Rescue)
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.35 });
  const redTrimMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.4, metalness: 0.25 });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(27.5, 0.38, 10.6), canopyMat);
  roof.position.set(0, 4.95, -0.5);
  roof.castShadow = castShadow;
  root.add(roof);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(27.8, 0.22, 10.9), redTrimMat);
  trim.position.set(0, 5.2, -0.5);
  root.add(trim);

  // Small rooftop solar array feeding emergency hub backup batteries
  for (let i = -2; i <= 2; i++) {
    const pv = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.6), mats.solarPanel);
    pv.rotation.x = -Math.PI / 2;
    pv.position.set(i * 5.0, 5.33, -0.5);
    root.add(pv);
  }

  // Support columns
  for (const px of [-12.8, -4.2, 4.2, 12.8]) {
    for (const pz of [-5.2, 4.2]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.9, 0.42), mats.galvanizedSteel);
      col.position.set(px, 2.45, pz);
      root.add(col);
    }
  }

  // Back command office wall with glass facade
  const wall = new THREE.Mesh(new THREE.BoxGeometry(26.5, 3.8, 2.4), mats.concrete);
  wall.position.set(0, 1.9, 5.8);
  wall.castShadow = castShadow;
  root.add(wall);

  const officeGlass = new THREE.Mesh(new THREE.BoxGeometry(10, 1.9, 0.14), mats.carGlass);
  officeGlass.position.set(0, 2.1, 4.55);
  root.add(officeGlass);

  // Prominent Arabic Hub Sign facing highway
  const signMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: signTexture,
    roughness: 0.35,
    metalness: 0.1,
  });
  const backing = new THREE.Mesh(new THREE.BoxGeometry(16.4, 3.2, 0.28), mats.darkAnodized);
  backing.position.set(0, 6.95, -5.8);
  root.add(backing);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(16.0, 3.0), signMat);
  front.position.set(0, 6.95, -5.96);
  front.rotation.y = Math.PI;
  root.add(front);

  const frontSouth = new THREE.Mesh(new THREE.PlaneGeometry(16.0, 3.0), signMat);
  frontSouth.position.set(0, 6.95, -5.64);
  root.add(frontSouth);

  return root;
}

/**
 * Builds an overhead Digital VMS Warning Screen Gantry announcing road maintenance schedules
 * and crew safety speed limits.
 */
export function buildMaintenanceVmsGantry(
  x: number,
  vmsTexture: THREE.CanvasTexture,
  mats: SceneMaterialLibrary,
  castShadow: boolean,
): { group: THREE.Group; screenMat: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();
  group.position.set(x, 0, 0);

  // Support poles on south verge & median boundary (clear of traffic)
  for (const pz of [21.6, 5.75]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 8.6, 10), mats.galvanizedSteel);
    leg.position.set(0, 4.3, pz);
    leg.castShadow = castShadow;
    group.add(leg);
  }

  // Horizontal truss beam
  const beam = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 16.4), mats.galvanizedSteel);
  beam.position.set(0, 8.35, 13.7);
  group.add(beam);

  // Dark steel LED matrix display housing facing west (approaching eastbound traffic) & east
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.35, 11.4), mats.darkAnodized);
  housing.position.set(0, 8.4, 13.7);
  housing.castShadow = castShadow;
  group.add(housing);

  const screenMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: vmsTexture,
    emissive: 0xffffff,
    emissiveMap: vmsTexture,
    emissiveIntensity: 0.55,
    roughness: 0.25,
    metalness: 0.1,
  });

  // West-facing LED screen (readable from approaching cars + overview camera)
  const screenW = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 3.05), screenMat);
  screenW.rotation.y = -Math.PI / 2;
  screenW.position.set(-0.34, 8.4, 13.7);
  group.add(screenW);

  // Opposite-facing repeat display
  const screenE = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 3.05), screenMat);
  screenE.rotation.y = Math.PI / 2;
  screenE.position.set(0.34, 8.4, 13.7);
  group.add(screenE);

  return { group, screenMat };
}

/**
 * Builds the protected road maintenance work zone featuring jersey safety barriers,
 * tapered warning cones, flashing amber arrow board, portable floodlight, and 3 high-vis crew workers.
 */
export function buildMaintenanceWorkZone(
  centerX: number,
  mats: SceneMaterialLibrary,
  castShadow: boolean,
): MaintenanceWorkZoneRig {
  const group = new THREE.Group();
  group.position.set(centerX, 0, 0);

  // Protected repair patch marking
  const patchMat = new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.96 });
  const patch = new THREE.Mesh(new THREE.BoxGeometry(16, 0.05, 3.6), patchMat);
  patch.position.set(0, 0.04, 18.2);
  group.add(patch);

  // Orange & white Jersey safety barriers separating workers from moving vehicles
  const orangeMat = mats.coneOrange;
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  for (let i = -3; i <= 3; i++) {
    const bMat = Math.abs(i) % 2 === 0 ? orangeMat : whiteMat;
    const barrier = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.95, 0.55), bMat);
    barrier.position.set(i * 2.65, 0.475, 16.0);
    barrier.castShadow = castShadow;
    group.add(barrier);
  }

  // Tapered warning cones ahead of the work zone
  const coneGeo = new THREE.ConeGeometry(0.28, 0.78, 10);
  const coneCoords: Array<[number, number]> = [
    [-19, 19.6],
    [-16.5, 18.9],
    [-14, 18.0],
    [-12, 17.1],
    [-10, 16.2],
    [11, 16.5],
    [13.5, 17.8],
    [16, 19.1],
  ];
  for (const [cx, cz] of coneCoords) {
    const cone = new THREE.Mesh(coneGeo, orangeMat);
    cone.position.set(cx, 0.39, cz);
    group.add(cone);
  }

  // Flashing Amber Chevron Arrow Board Trailer protecting the rear approach
  const trailer = new THREE.Group();
  trailer.position.set(-13.8, 0, 18.3);
  const tBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 2.2), mats.darkAnodized);
  tBase.position.set(0, 0.55, 0);
  trailer.add(tBase);
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.8, 3.0), mats.darkAnodized);
  board.position.set(0, 2.15, 0);
  trailer.add(board);

  const arrowMats: THREE.MeshStandardMaterial[] = [];
  for (let a = 0; a < 3; a++) {
    const aMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    });
    arrowMats.push(aMat);
    const chevron = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 0.32), aMat);
    chevron.position.set(-0.16, 2.15, 0.78 - a * 0.78);
    chevron.rotation.x = Math.PI / 4;
    trailer.add(chevron);
  }
  group.add(trailer);

  // Portable safety work floodlight mast
  const lightMast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 4.6, 8), mats.hazardYellow);
  lightMast.position.set(5.8, 2.3, 19.6);
  group.add(lightMast);
  const floodHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.42, 0.55),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfef08a,
      emissiveIntensity: 1.4,
    }),
  );
  floodHead.position.set(5.8, 4.7, 19.4);
  group.add(floodHead);

  // 3 High-Visibility Maintenance Crew Workers (yellow hardhats + neon safety vests)
  const workers: THREE.Group[] = [];
  const vestMat = new THREE.MeshStandardMaterial({
    color: 0x84cc16,
    emissive: 0x65a30d,
    emissiveIntensity: 0.25,
    roughness: 0.55,
  });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a77c, roughness: 0.7 });

  const workerCoords: Array<[number, number]> = [
    [-4.2, 18.2],
    [0.6, 17.6],
    [4.4, 18.5],
  ];
  for (const [wx, wz] of workerCoords) {
    const w = new THREE.Group();
    w.position.set(wx, 0, wz);

    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.88, 0.32), pantsMat);
    legs.position.set(0, 0.44, 0);
    w.add(legs);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 0.36), vestMat);
    torso.position.set(0, 1.22, 0);
    torso.castShadow = castShadow;
    w.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), skinMat);
    head.position.set(0, 1.76, 0);
    w.add(head);

    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), helmetMat);
    helmet.position.set(0, 1.82, 0);
    w.add(helmet);

    group.add(w);
    workers.push(w);
  }

  return { group, workers, arrowMats };
}

export interface SkyDomeRig {
  mesh: THREE.Mesh;
  uniforms: {
    uTopColor: { value: THREE.Color };
    uHorizonColor: { value: THREE.Color };
    uBottomColor: { value: THREE.Color };
    uSunDir: { value: THREE.Vector3 };
    uSunColor: { value: THREE.Color };
    uNightFactor: { value: number };
  };
}

export interface HazmatFireRig {
  group: THREE.Group;
  flames: Array<{ mesh: THREE.Mesh; baseScale: number; phase: number; speed: number }>;
  fireLight: THREE.PointLight;
  closureBarriers: THREE.Group;
  westGateBarrier: THREE.Mesh;
  foamJet: THREE.Group;
  safeRingMat: THREE.MeshBasicMaterial;
  heatPoolMat: THREE.MeshBasicMaterial;
}

/**
 * Custom Rayleigh/Mie gradient atmospheric sky dome giving movie-grade Cairo horizon glow,
 * dramatic golden-hour sunlight bloom, and deep starry twilight.
 */
export function createAtmosphericSkyDome(): SkyDomeRig {
  const uniforms = {
    uTopColor: { value: new THREE.Color(0x285f99) },
    uHorizonColor: { value: new THREE.Color(0xf0b57a) },
    uBottomColor: { value: new THREE.Color(0xd2a87e) },
    uSunDir: { value: new THREE.Vector3(0.4, 0.35, 0.85).normalize() },
    uSunColor: { value: new THREE.Color(0xffe1a8) },
    uNightFactor: { value: 0.0 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uBottomColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uNightFactor;
      varying vec3 vWorldDir;

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = dir.y;
        vec3 col;
        if (h >= 0.0) {
          float t = pow(clamp(h, 0.0, 1.0), 0.55);
          col = mix(uHorizonColor, uTopColor, t);
        } else {
          float t = pow(clamp(-h, 0.0, 1.0), 0.45);
          col = mix(uHorizonColor, uBottomColor, t);
        }
        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
        float glow = pow(sunAmt, 14.0) * 0.45 * (1.0 - uNightFactor * 0.85);
        float disc = smoothstep(0.9965, 0.9992, sunAmt) * (1.0 - uNightFactor * 0.95);
        col += uSunColor * (glow + disc * 1.15);

        // Subtle crisp starlight dots near zenith at true night only
        if (uNightFactor > 0.8 && h > 0.14) {
          float sx = floor(dir.x * 240.0);
          float sy = floor(dir.y * 240.0);
          float sz = floor(dir.z * 240.0);
          float star = fract(sin(sx * 12.9898 + sy * 78.233 + sz * 37.719) * 43758.5453);
          if (star > 0.9965) {
            col += vec3(0.85, 0.9, 1.0) * (uNightFactor - 0.75) * 2.8;
          }
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(540, 28, 18), mat);
  return { mesh, uniforms };
}

/**
 * Builds the iconic Greater Cairo backdrop: Great Pyramids of Giza rising across the golden horizon,
 * authentic sandstone apartment skyline beyond the railway, and Egyptian date palms.
 */
export function buildCairoSkylineAndPyramids(
  facadeTex: THREE.CanvasTexture,
  mats: SceneMaterialLibrary,
): THREE.Group {
  const root = new THREE.Group();

  // ── 1) Great Pyramids of Giza (Khufu, Khafre, Menkaure) ──
  const pyramidMat = new THREE.MeshStandardMaterial({
    color: 0xc9a374,
    roughness: 0.94,
    metalness: 0.02,
    flatShading: true,
  });
  const capstoneMat = new THREE.MeshStandardMaterial({
    color: 0xe3cca6,
    roughness: 0.75,
    metalness: 0.05,
    flatShading: true,
  });

  const pyramids: Array<{ x: number; z: number; radius: number; height: number; cap?: boolean }> = [
    { x: -135, z: -215, radius: 52, height: 64 }, // Khufu (Great Pyramid)
    { x: -55, z: -238, radius: 46, height: 59, cap: true }, // Khafre (with smooth casing cap)
    { x: 12, z: -212, radius: 28, height: 34 }, // Menkaure
  ];

  for (const p of pyramids) {
    const mesh = new THREE.Mesh(new THREE.ConeGeometry(p.radius, p.height, 4), pyramidMat);
    mesh.position.set(p.x, p.height * 0.5 - 1.0, p.z);
    mesh.rotation.y = Math.PI / 4 + 0.08;
    root.add(mesh);

    if (p.cap) {
      const capH = p.height * 0.24;
      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(p.radius * 0.24, capH, 4),
        capstoneMat,
      );
      cap.position.set(p.x, p.height - capH * 0.5 - 0.92, p.z);
      cap.rotation.y = Math.PI / 4 + 0.08;
      root.add(cap);
    }
  }

  // ── 2) Authentic Cairo residential apartment blocks far beyond the railway ──
  const bldgTints = [0xd6b794, 0xc99f78, 0xe0c8ab, 0xb88b68, 0xcfb296];
  const bldgMats = bldgTints.map(
    (tint) =>
      new THREE.MeshStandardMaterial({
        color: tint,
        map: facadeTex,
        roughness: 0.88,
        metalness: 0.02,
      }),
  );
  const parapetMat = new THREE.MeshStandardMaterial({ color: 0xa6896b, roughness: 0.92 });

  const blocks: Array<[number, number, number, number, number]> = [
    [-195, -98, 22, 22, 14],
    [-168, -104, 18, 28, 13],
    [-142, -96, 20, 19, 14],
    [62, -98, 24, 24, 14],
    [90, -106, 18, 30, 15],
    [116, -96, 22, 21, 14],
    [146, -102, 26, 26, 15],
    [178, -98, 20, 23, 14],
    [206, -106, 22, 18, 14],
    [-188, 66, 22, 18, 14],
    [-156, 70, 18, 22, 13],
    [152, 68, 24, 20, 14],
    [186, 64, 20, 24, 14],
  ];

  blocks.forEach(([bx, bz, bw, bh, bd], idx) => {
    const mat = bldgMats[idx % bldgMats.length];
    const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
    b.position.set(bx, bh * 0.5, bz);
    root.add(b);

    const roofParapet = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.5, 0.9, bd + 0.5), parapetMat);
    roofParapet.position.set(bx, bh + 0.45, bz);
    root.add(roofParapet);

    // Subtle rooftop water tank / stairwell box
    const penthouse = new THREE.Mesh(
      new THREE.BoxGeometry(bw * 0.28, 2.6, bd * 0.32),
      mats.concrete,
    );
    penthouse.position.set(bx + (idx % 2 === 0 ? 2.5 : -2.5), bh + 1.8, bz);
    root.add(penthouse);
  });

  // ── 3) Iconic Egyptian Date Palms lining select highway & rail spots ──
  const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x7c5a3c, roughness: 0.94 });
  const frondMat = new THREE.MeshStandardMaterial({
    color: 0x3f7836,
    roughness: 0.85,
    flatShading: true,
  });
  const palmCoords: Array<[number, number, number]> = [
    [-112, 26.5, 1.05],
    [-76, 26.5, 0.98],
    [-22, 26.5, 1.12],
    [22, 26.5, 1.06],
    [68, 26.5, 1.0],
    [122, 26.5, 1.14],
    [-88, -32.2, 1.08],
    [-34, -32.2, 1.02],
    [34, -32.2, 1.1],
    [98, -32.2, 0.96],
  ];
  for (const [px, pz, sc] of palmCoords) {
    const palm = new THREE.Group();
    palm.position.set(px, 0, pz);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18 * sc, 0.32 * sc, 8.8 * sc, 7),
      palmTrunkMat,
    );
    trunk.position.set(0, 4.4 * sc, 0);
    palm.add(trunk);

    for (let f = 0; f < 7; f++) {
      const a = (f / 7) * Math.PI * 2;
      const frond = new THREE.Mesh(
        new THREE.ConeGeometry(0.65 * sc, 3.8 * sc, 4),
        frondMat,
      );
      frond.position.set(Math.cos(a) * 1.45 * sc, 8.55 * sc, Math.sin(a) * 1.45 * sc);
      frond.rotation.z = Math.cos(a) * -1.15;
      frond.rotation.x = Math.sin(a) * 1.15;
      palm.add(frond);
    }
    root.add(palm);
  }

  return root;
}

/**
 * Builds an authentic royal-blue Egyptian Greater Cairo Ring Road overhead directional gantry.
 */
export function buildRingRoadDirectionalGantry(
  x: number,
  signTex: THREE.CanvasTexture,
  mats: SceneMaterialLibrary,
  castShadow: boolean,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, 0);

  for (const pz of [-21.6, -5.65]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 9.2, 10), mats.galvanizedSteel);
    col.position.set(0, 4.6, pz);
    col.castShadow = castShadow;
    g.add(col);
  }
  const truss = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.65, 16.5), mats.galvanizedSteel);
  truss.position.set(0, 8.9, -13.6);
  g.add(truss);

  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.2, 12.2), mats.darkAnodized);
  housing.position.set(0, 8.9, -13.6);
  g.add(housing);

  const signMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: signTex,
    roughness: 0.35,
    metalness: 0.1,
  });
  const faceW = new THREE.Mesh(new THREE.PlaneGeometry(11.8, 2.9), signMat);
  faceW.rotation.y = Math.PI / 2;
  faceW.position.set(0.24, 8.9, -13.6);
  g.add(faceW);

  const faceE = new THREE.Mesh(new THREE.PlaneGeometry(11.8, 2.9), signMat);
  faceE.rotation.y = -Math.PI / 2;
  faceE.position.set(-0.24, 8.9, -13.6);
  g.add(faceE);

  return g;
}

/**
 * Builds the cinematic Flammable Hazmat Tanker Truck Fire rig with layered dynamic flames,
 * flickering point light, blast-safety radius ring, and full-width road closure barriers!
 */
export function buildHazmatTankerFireRig(
  mats: SceneMaterialLibrary,
  castShadow: boolean,
): HazmatFireRig {
  const group = new THREE.Group();

  // Heavy Tractor Cab (charred red-orange edge tint)
  const cabMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.3 });
  const cab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.75, 2.55), cabMat);
  cab.position.set(4.6, 1.85, 0);
  cab.castShadow = castShadow;
  group.add(cab);

  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.95, 2.25), mats.carGlass);
  glass.position.set(6.15, 2.2, 0);
  group.add(glass);

  // Chassis bed
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.42, 2.45), mats.darkAnodized);
  chassis.position.set(-0.4, 0.95, 0);
  group.add(chassis);

  // Cylindrical Fuel / Flammable Materials Tank
  const tankMat = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    roughness: 0.32,
    metalness: 0.65,
  });
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 8.6, 18), tankMat);
  tank.rotation.z = Math.PI / 2;
  tank.position.set(-1.6, 2.45, 0);
  tank.castShadow = castShadow;
  group.add(tank);

  // Orange flammable hazmat placard bands
  const hazardBandMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.45,
    roughness: 0.4,
  });
  for (const hx of [-4.2, -1.6, 1.0]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 0.58, 18), hazardBandMat);
    band.rotation.z = Math.PI / 2;
    band.position.set(hx, 2.45, 0);
    group.add(band);
  }

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.38, 12);
  wheelGeo.rotateX(Math.PI / 2);
  for (const wx of [-4.8, -2.9, 1.8, 4.9]) {
    for (const wz of [-1.22, 1.22]) {
      const wheel = new THREE.Mesh(wheelGeo, mats.tireRubber);
      wheel.position.set(wx, 0.56, wz);
      group.add(wheel);
    }
  }

  // Multi-layered cinematic fire tongues
  const flames: HazmatFireRig['flames'] = [];
  const flameSpecs: Array<[number, number, number, number, number, number]> = [
    [-1.4, 4.4, 0.0, 2.35, 0xfff3a1, 1.0],
    [-2.5, 4.2, 0.45, 2.05, 0xff8c1a, 1.4],
    [-0.1, 4.1, -0.35, 1.95, 0xff5e00, 1.7],
    [-3.6, 3.7, -0.2, 1.75, 0xe11d48, 1.2],
    [1.1, 3.6, 0.25, 1.65, 0xff7700, 1.9],
    [-1.6, 5.7, 0.1, 1.95, 0xffa600, 1.5],
    [-2.0, 2.3, 1.45, 1.45, 0xff6b00, 2.1],
    [-0.6, 2.3, -1.45, 1.45, 0xff4500, 1.8],
  ];
  for (let i = 0; i < flameSpecs.length; i++) {
    const [fx, fy, fz, sc, hex, spd] = flameSpecs[i];
    const fMat = new THREE.MeshBasicMaterial({
      color: hex,
      transparent: true,
      opacity: i === 0 ? 0.98 : 0.88,
      depthWrite: false,
    });
    const fMesh = new THREE.Mesh(new THREE.ConeGeometry(sc * 0.78, sc * 2.25, 7), fMat);
    fMesh.position.set(fx, fy, fz);
    group.add(fMesh);
    flames.push({ mesh: fMesh, baseScale: sc, phase: i * 1.1, speed: spd });
  }

  // Glowing asphalt fire reflection pool beneath burning tanker (dramatic even under software WebGL!)
  const heatPoolMat = new THREE.MeshBasicMaterial({
    color: 0xff6a00,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const pool = new THREE.Mesh(new THREE.CircleGeometry(14.5, 32), heatPoolMat);
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(-1.4, 0.09, 0);
  group.add(pool);

  // Intense flickering warm firelight casting glow on Ring Road asphalt & vehicles!
  const fireLight = new THREE.PointLight(0xff7b29, 36, 86, 1.3);
  fireLight.position.set(-1.2, 5.6, 0.5);
  group.add(fireLight);

  // Blast-radius safe perimeter ring on road surface
  const safeRingMat = new THREE.MeshBasicMaterial({
    color: 0xef4444,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const safeRing = new THREE.Mesh(new THREE.RingGeometry(16.2, 17.8, 48), safeRingMat);
  safeRing.rotation.x = -Math.PI / 2;
  safeRing.position.set(-1.2, 0.1, 0);
  group.add(safeRing);

  // Pressurized firefighting foam/water jet spraying from the arrived rescue truck onto the burning tank
  const foamJet = new THREE.Group();
  const foamOuterMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const foamCoreMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  const jetLen = 11.2;
  const jetCone = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 1.35, jetLen, 10, 1, true), foamOuterMat);
  jetCone.rotation.z = -Math.PI / 2 + 0.16;
  jetCone.position.set(-7.6, 3.65, 0);
  const jetCore = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.75, jetLen, 8), foamCoreMat);
  jetCore.rotation.z = -Math.PI / 2 + 0.16;
  jetCore.position.set(-7.6, 3.65, 0);
  // Foam splash cloud hitting tank surface
  const splashMat = new THREE.MeshBasicMaterial({
    color: 0xf0f9ff,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  const splash = new THREE.Mesh(new THREE.SphereGeometry(2.1, 10, 8), splashMat);
  splash.position.set(-2.3, 4.1, 0);
  foamJet.add(jetCone, jetCore, splash);
  foamJet.visible = false;
  group.add(foamJet);

  // Automated full-highway closure light barriers flanking BOTH approaches (clear of BRT bridge!)
  const closureBarriers = new THREE.Group();
  const barGlowMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 2.4,
    roughness: 0.25,
  });
  const westGateMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 2.4,
    roughness: 0.25,
  });
  const westGateBarrier = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.15, 41), westGateMat);
  westGateBarrier.position.set(-62, 0.6, -11.5);
  closureBarriers.add(westGateBarrier);

  const eastBarrier = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.15, 41), barGlowMat);
  eastBarrier.position.set(58, 0.6, -11.5);
  closureBarriers.add(eastBarrier);
  group.add(closureBarriers);

  return {
    group,
    flames,
    fireLight,
    closureBarriers,
    westGateBarrier,
    foamJet,
    safeRingMat,
    heatPoolMat,
  };
}


