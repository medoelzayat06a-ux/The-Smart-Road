import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { warningAudio } from '../audio/warningAudio';
import {
  BRT_STATION_X,
  DEFAULT_MAINTENANCE_SCHEDULE,
  DEFAULT_SPEED_LIMIT_KMH,
  EMERGENCY_HUB_X,
  EMERGENCY_HUB_Z,
  FIRE_SAFE_RADIUS_M,
  HAZMAT_FIRE_X,
  HIGHWAY_STATIONS,
  LANE_Z,
  MAINTENANCE_ZONE_X,
  RAIL_PLATFORM_Z,
  RAIL_TRACK_EAST_Z,
  RAIL_TRACK_WEST_Z,
  ROAD_HALF_LENGTH,
  TRAIN_STATION_X,
  TURBINE_RATED_KW,
  WIND_TURBINE_Z,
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
  evaluateTruckLaneViolation,
  findNearestStation,
  formatTimeOfDay,
  getDroneModeLabel,
  getPoliceStatusLabel,
  sceneXToKm,
} from '../simulation/rules';
import type {
  AccidentStatus,
  CameraPreset,
  DroneMode,
  EmergencyAlert,
  FireStatus,
  MaintenanceScheduleItem,
  PoliceStatus,
  SimulationTelemetry,
  ViolationRecord,
} from '../simulation/types';
import {
  type DroneRig,
  type ElectricTrainRig,
  type HazmatFireRig,
  type MaintenanceWorkZoneRig,
  type SceneMaterialLibrary,
  type SkyDomeRig,
  type SmartStationRig,
  type VehicleKind,
  type VehicleRig,
  type WindTurbineRig,
  buildAccidentProps,
  buildBrtStationAndSolarBridge,
  buildCairoSkylineAndPyramids,
  buildDesertScenery,
  buildDrone,
  buildElectricTrain,
  buildEmergencyHub,
  buildHazmatTankerFireRig,
  buildMaintenanceVmsGantry,
  buildMaintenanceWorkZone,
  buildRailwayAndStation,
  buildRingRoadDirectionalGantry,
  buildRoadsideLandscaping,
  buildSmartPoleStation,
  buildSouthLightPole,
  buildVehicle,
  buildWindTurbinePole,
  createAtmosphericSkyDome,
  createMaterialLibrary,
} from './models';
import {
  createAsphaltTexture,
  createBrtSignTexture,
  createCairoFacadeTexture,
  createConcreteTexture,
  createContactShadowTexture,
  createDesertTexture,
  createDronePadTexture,
  createEmergencyHubSignTexture,
  createKmSignTexture,
  createLawnTexture,
  createLightBeamTexture,
  createMaintenanceVmsTexture,
  createRingRoadGantryTexture,
  createSolarPanelTexture,
  createTrainSignTexture,
} from './textures';

export interface HighwaySceneCallbacks {
  onTelemetry: (snapshot: SimulationTelemetry) => void;
  onWebglError?: (message: string) => void;
}

interface TrafficCar {
  rig: VehicleRig;
  kind: VehicleKind;
  x: number;
  z: number;
  baseZ: number;
  dir: 1 | -1;
  baseSpeedMs: number;
  currentSpeedMs: number;
  length: number;
  plate: string;
  label: string;
  isSpeeder: boolean;
  isTruckDeviator: boolean;
  isReckless: boolean;
  stoppedByDrone: boolean;
  droneStopTimer: number;
  targetSpeedMs: number;
  weavePhase: number;
}

interface BrtBus {
  rig: VehicleRig;
  x: number;
  z: number;
  dir: 1 | -1;
  baseSpeedMs: number;
  currentSpeedMs: number;
  dwellTimer: number;
  hasStoppedThisPass: boolean;
}

interface MovingTrain {
  rig: ElectricTrainRig;
  x: number;
  z: number;
  dir: 1 | -1;
  baseSpeedMs: number;
  currentSpeedMs: number;
  dwellTimer: number;
  hasStoppedThisPass: boolean;
}

interface SmokePuff {
  mesh: THREE.Mesh;
  age: number;
  life: number;
  vx: number;
  vy: number;
  vz: number;
}

const _skyDay = new THREE.Color(0x2a69ad);
const _skySunset = new THREE.Color(0x3b6399);
const _skyNight = new THREE.Color(0x050b16);
const _horizonDay = new THREE.Color(0xe6c89a);
const _horizonSunset = new THREE.Color(0xffb46a);
const _horizonNight = new THREE.Color(0x0e192d);
const _fogDay = new THREE.Color(0xdcc29c);
const _fogSunset = new THREE.Color(0xe3a872);
const _fogNight = new THREE.Color(0x070e1d);
const _sunColorDay = new THREE.Color(0xffdfa6);
const _sunColorLow = new THREE.Color(0xff7e30);
const _tmpColor = new THREE.Color();
const _tmpHorizon = new THREE.Color();
const _tmpSunDir = new THREE.Vector3();
const _tmpPos = new THREE.Vector3();
const _tmpTarget = new THREE.Vector3();

// Dedicated bay parking positions inside the Emergency Services Hub (off the highway!)
const HUB_BAY_POLICE = { x: EMERGENCY_HUB_X - 8, z: EMERGENCY_HUB_Z - 1.2 };
const HUB_BAY_AMBULANCE = { x: EMERGENCY_HUB_X, z: EMERGENCY_HUB_Z - 1.2 };
const HUB_BAY_RESCUE = { x: EMERGENCY_HUB_X + 8, z: EMERGENCY_HUB_Z - 1.2 };

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (!dbg) return false;
    const renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL));
    return /swiftshader|llvmpipe|software/i.test(renderer);
  } catch {
    return false;
  }
}

export class HighwayScene {
  private container: HTMLElement;
  private callbacks: HighwaySceneCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private fog: THREE.FogExp2;
  private sunLight: THREE.DirectionalLight;
  private fillLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private sunDisc: THREE.Mesh;
  private sunHalo: THREE.Mesh;
  private skyDome: SkyDomeRig;
  private mats: SceneMaterialLibrary;
  private stations: SmartStationRig[] = [];
  private windTurbines: WindTurbineRig[] = [];
  private gridCableMat: THREE.MeshStandardMaterial;
  private trains: MovingTrain[] = [];
  private cars: TrafficCar[] = [];
  private brtBuses: BrtBus[] = [];

  // Drones: 1 patrolling eastbound, 1 patrolling westbound, 3 charging on 1 km pads
  private droneEast: DroneRig;
  private droneWest: DroneRig;
  private dockedDrones: DroneRig[] = [];
  private droneEastPos = new THREE.Vector3(-42, 14.5, LANE_Z.eastMid);
  private droneEastDir = 1;
  private droneWestPos = new THREE.Vector3(48, 14.5, LANE_Z.westMid);
  private droneWestDir = -1;
  private lockLine: THREE.Line;
  private lockLineMat: THREE.LineBasicMaterial;

  // Emergency Vehicles (parked neatly in dedicated Emergency Hub bays when standby!)
  private policeRig: VehicleRig;
  private ambulanceRig: VehicleRig;
  private rescueRig: VehicleRig;
  private rescueLaneStrip: THREE.Mesh;
  private safeRedirectStrip: THREE.Mesh;
  private brtEmergencyStrip: THREE.Mesh;
  private brtAlertBeaconMat: THREE.MeshStandardMaterial;

  // Digital Maintenance VMS & Crew Safety Work Zone
  private vmsScreenMat: THREE.MeshStandardMaterial;
  private vmsTexIdle: THREE.CanvasTexture;
  private vmsTexActive: THREE.CanvasTexture;
  private vmsTexFire: THREE.CanvasTexture;
  private workZoneRig: MaintenanceWorkZoneRig;

  // Accident Props
  private accidentProps: THREE.Group;
  private crashCarA: VehicleRig;
  private crashCarB: VehicleRig;
  private smokePuffs: SmokePuff[] = [];

  // Flammable Hazmat Tanker Fire Rig & Billowing Dark Smoke Plume
  private hazmatFire: HazmatFireRig;
  private fireSmokePuffs: SmokePuff[] = [];
  private disposables: Array<{ dispose: () => void }> = [];

  // Runtime state
  private frameId = 0;
  private disposed = false;
  private lastTimestamp = 0;
  private simTime = 0;
  private lastTelemetryEmit = 0;
  private timeOfDay = 16.75; // Luminous cinematic Cairo Golden Hour by default
  private autoTimeCycle = false;
  private isPaused = false;
  private speedLimitKmh = DEFAULT_SPEED_LIMIT_KMH;
  private activeCamera: CameraPreset = 'overview';
  private cameraTransitionActive = false;
  private cameraShakeTrauma = 0;
  private filmMode = false;
  private filmAngle = 0;

  // Drone & Warning state
  private droneMode: DroneMode = 'patrol';
  private droneBattery = 94;
  private droneWarningTimer = 0;
  private droneSoundCooldown = 0;
  private fireSoundCooldown = 0;
  private fireExtinguishTimer = 0;
  private rescueArrivedAnnounced = false;
  private windTotalKw = 0;
  private windAvgRpm = 0;

  // Police (used strictly for reckless / wanted criminals!)
  private policeStatus: PoliceStatus = 'standby';
  private policeX = HUB_BAY_POLICE.x;
  private policeZ = HUB_BAY_POLICE.z;
  private policeYaw = Math.PI;
  private policeSpeedMs = 0;
  private activeFlaggedCar: TrafficCar | null = null;
  private activeViolationId: string | null = null;
  private interceptHoldTimer = 0;
  private violationCounter = 0;
  private violations: ViolationRecord[] = [];

  // Accident, Safe Redirection & BRT Congestion Coordination
  private accidentStatus: AccidentStatus = 'none';
  private accidentUsesBrtLane = false;
  private congestionMode = false;
  private fireStatus: FireStatus = 'none';
  private accidentX = 42;
  private accidentZ: number = LANE_Z.eastMid;
  private ambulanceX = HUB_BAY_AMBULANCE.x;
  private ambulanceZ = HUB_BAY_AMBULANCE.z;
  private ambulanceYaw = Math.PI;
  private ambulanceSpeedMs = 0;
  private rescueX = HUB_BAY_RESCUE.x;
  private rescueZ = HUB_BAY_RESCUE.z;
  private rescueYaw = Math.PI;
  private rescueSpeedMs = 0;
  private activeAccidentId: string | null = null;
  private emergencyAlerts: EmergencyAlert[] = [];

  // Road Maintenance Crew Safety State
  private maintenanceActive = true;

  // Transient HUD banner
  private lastBanner: SimulationTelemetry['lastBanner'] = null;
  private bannerExpiry = 0;

  private onResizeBound: () => void;
  private onContextLostBound: (e: Event) => void;
  private onContextRestoredBound: () => void;

  constructor(container: HTMLElement, callbacks: HighwaySceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight,
    );
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(_skyDay);
    this.fog = new THREE.FogExp2(0xd8b28a, 0.0018);
    this.scene.fog = this.fog;

    // Atmospheric Rayleigh/Mie gradient sky dome
    this.skyDome = createAtmosphericSkyDome();
    this.scene.add(this.skyDome.mesh);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = envTex;
    this.disposables.push(envTex);
    pmrem.dispose();

    const aspect =
      (container.clientWidth || window.innerWidth) /
      Math.max(1, container.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(44, aspect, 0.5, 920);
    this.camera.position.set(28, 30, 108);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(-14, 5.8, -26.0);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.minDistance = 12;
    this.controls.maxDistance = 260;
    this.controls.update();
    this.controls.addEventListener('start', () => {
      this.cameraTransitionActive = false;
      if (this.filmMode) {
        this.filmMode = false;
        this.emitTelemetry(true);
      }
    });

    // Cinematic lighting rig (higher-res real GPU shadows for film-grade clarity)
    this.hemiLight = new THREE.HemisphereLight(0xcbe1ff, 0xc79565, 0.88);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffdca8, 2.55);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(this.isSoftwareGl ? 1024 : 2048, this.isSoftwareGl ? 1024 : 2048);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 480;
    this.sunLight.shadow.camera.left = -180;
    this.sunLight.shadow.camera.right = 180;
    this.sunLight.shadow.camera.top = 110;
    this.sunLight.shadow.camera.bottom = -110;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.03;
    this.scene.add(this.sunLight);

    this.fillLight = new THREE.DirectionalLight(0x8bb8f5, 0.55);
    this.fillLight.position.set(-70, 44, -95);
    this.scene.add(this.fillLight);

    // Subtle hidden meshes kept for compatibility — sky dome shader renders the crisp atmospheric sun
    this.sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(7.5, 16, 14),
      new THREE.MeshBasicMaterial({ color: 0xfff8d6, fog: false }),
    );
    this.sunDisc.visible = false;
    this.scene.add(this.sunDisc);

    this.sunHalo = new THREE.Mesh(
      new THREE.SphereGeometry(14, 16, 14),
      new THREE.MeshBasicMaterial({
        color: 0xffd27a,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        fog: false,
      }),
    );
    this.sunHalo.visible = false;
    this.scene.add(this.sunHalo);

    // Procedural textures
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const textures = {
      asphalt: createAsphaltTexture(maxAniso),
      solar: createSolarPanelTexture(maxAniso),
      desert: createDesertTexture(maxAniso),
      dronePad: createDronePadTexture(maxAniso),
      concrete: createConcreteTexture(maxAniso),
      contactShadow: createContactShadowTexture(),
      lightBeam: createLightBeamTexture(),
      lawn: createLawnTexture(maxAniso),
    };
    Object.values(textures).forEach((t) => this.disposables.push(t));
    this.mats = createMaterialLibrary(textures);
    // Warm up desert sand tone so golden-hour lighting creates deep, film-grade shadow contrast
    this.mats.desert.color.setHex(0xc99f70);
    this.mats.desert.roughness = 0.96;

    // Build extended 4 km Greater Cairo Ring Road corridor & iconic Giza/Cairo backdrop
    this.buildRoadCorridor();

    const cairoFacadeTex = createCairoFacadeTexture(maxAniso);
    const ringRoadTex = createRingRoadGantryTexture(maxAniso);
    this.disposables.push(cairoFacadeTex, ringRoadTex);
    this.scene.add(buildCairoSkylineAndPyramids(cairoFacadeTex, this.mats));
    this.scene.add(
      buildRingRoadDirectionalGantry(-46, ringRoadTex, this.mats, !this.isSoftwareGl),
    );

    // Central BRT Passenger Station + Solar-Covered Pedestrian Overpass Bridge
    const brtSignTex = createBrtSignTexture(maxAniso);
    this.disposables.push(brtSignTex);
    this.scene.add(
      buildBrtStationAndSolarBridge(BRT_STATION_X, brtSignTex, this.mats, !this.isSoftwareGl),
    );

    // BRT Station Emergency Priority Coordination Beacon Bar
    this.brtAlertBeaconMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.2,
      roughness: 0.25,
    });
    const beaconBar = new THREE.Mesh(new THREE.BoxGeometry(24.8, 0.26, 0.34), this.brtAlertBeaconMat);
    beaconBar.position.set(BRT_STATION_X, 3.68, 2.08);
    this.scene.add(beaconBar);

    // 5 Smart Highway Stations spaced every 1 km (0, 1, 2, 3, 4 km) along north edge
    for (const def of HIGHWAY_STATIONS) {
      const signTex = createKmSignTexture(def.label, maxAniso);
      this.disposables.push(signTex);
      const rig = buildSmartPoleStation(
        def.x,
        def.z,
        def.kmMarker,
        signTex,
        this.mats,
        !this.isSoftwareGl,
      );
      this.scene.add(rig.group);
      this.stations.push(rig);

      if (def.x !== BRT_STATION_X) {
        const southPole = buildSouthLightPole(def.x, this.mats, !this.isSoftwareGl);
        this.scene.add(southPole);
      }
    }

    // Two-Way Railway Corridor & Passenger Train Station (north of wind turbines)
    const trainSignTex = createTrainSignTexture(maxAniso);
    this.disposables.push(trainSignTex);
    this.scene.add(
      buildRailwayAndStation(
        TRAIN_STATION_X,
        RAIL_TRACK_WEST_Z,
        RAIL_PLATFORM_Z,
        RAIL_TRACK_EAST_Z,
        trainSignTex,
        this.mats,
        !this.isSoftwareGl,
      ),
    );

    // Slipstream Wind Turbine Poles row between the highway & railway corridor
    for (let tx = -148; tx <= 148; tx += 37) {
      const turbine = buildWindTurbinePole(tx, WIND_TURBINE_Z, this.mats, !this.isSoftwareGl);
      this.scene.add(turbine.group);
      this.windTurbines.push(turbine);
    }

    // Glowing Power Grid Bus Cable connecting wind turbines to lighting & public grid
    this.gridCableMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.75,
      roughness: 0.3,
    });
    const gridCable = new THREE.Mesh(new THREE.BoxGeometry(316, 0.14, 0.24), this.gridCableMat);
    gridCable.position.set(0, 0.1, WIND_TURBINE_Z + 0.85);
    this.scene.add(gridCable);

    // Cross-tie feeder conduits connecting turbine bus to each 1 km smart pole station
    for (const st of HIGHWAY_STATIONS) {
      const tieLen = Math.abs(WIND_TURBINE_Z - st.z);
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, tieLen), this.gridCableMat);
      tie.position.set(st.x, 0.06, (WIND_TURBINE_Z + st.z) * 0.5);
      this.scene.add(tie);
    }

    // Dedicated Roadside Emergency Services Hub (Police, Ambulance, Fire/Rescue parked off road!)
    const hubSignTex = createEmergencyHubSignTexture(maxAniso);
    this.disposables.push(hubSignTex);
    this.scene.add(
      buildEmergencyHub(
        EMERGENCY_HUB_X,
        EMERGENCY_HUB_Z,
        hubSignTex,
        this.mats,
        !this.isSoftwareGl,
      ),
    );

    // Digital Maintenance VMS Warning Screen Gantry & Protected Road Work Zone
    this.vmsTexIdle = createMaintenanceVmsTexture('idle', maxAniso);
    this.vmsTexActive = createMaintenanceVmsTexture('active', maxAniso);
    this.vmsTexFire = createMaintenanceVmsTexture('fire', maxAniso);
    this.disposables.push(this.vmsTexIdle, this.vmsTexActive, this.vmsTexFire);
    const vms = buildMaintenanceVmsGantry(
      88,
      this.maintenanceActive ? this.vmsTexActive : this.vmsTexIdle,
      this.mats,
      !this.isSoftwareGl,
    );
    this.vmsScreenMat = vms.screenMat;
    this.scene.add(vms.group);

    this.workZoneRig = buildMaintenanceWorkZone(
      MAINTENANCE_ZONE_X,
      this.mats,
      !this.isSoftwareGl,
    );
    this.workZoneRig.group.visible = this.maintenanceActive;
    this.scene.add(this.workZoneRig.group);

    // Parked EVs actively charging at stations 0 km & 1 km
    const parkedEvColors = [0x0ea5e9, 0xf8fafc];
    for (let i = 0; i < 2; i++) {
      const st = HIGHWAY_STATIONS[i];
      const ev = buildVehicle('ev', parkedEvColors[i], this.mats, !this.isSoftwareGl);
      ev.group.position.set(st.x - 5.6, 0.08, st.z - 2.0);
      ev.group.rotation.y = Math.PI / 2;
      this.scene.add(ev.group);
    }

    // Glowing emerald mandatory rescue corridor overlay (standard lane OR central BRT lane!)
    this.rescueLaneStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(185, 3.2),
      new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      }),
    );
    this.rescueLaneStrip.rotation.x = -Math.PI / 2;
    this.rescueLaneStrip.position.set(this.accidentX - 72, 0.075, LANE_Z.eastFast);
    this.rescueLaneStrip.visible = false;
    this.scene.add(this.rescueLaneStrip);

    // Glowing cyan safe-zone diversion ribbon guiding regular vehicles smoothly around accident
    this.safeRedirectStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(156, 3.0),
      new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
      }),
    );
    this.safeRedirectStrip.rotation.x = -Math.PI / 2;
    this.safeRedirectStrip.position.set(this.accidentX - 54, 0.072, LANE_Z.eastTruck);
    this.safeRedirectStrip.visible = false;
    this.scene.add(this.safeRedirectStrip);

    this.brtEmergencyStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 3.1),
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      }),
    );
    this.brtEmergencyStrip.rotation.x = -Math.PI / 2;
    this.brtEmergencyStrip.position.set(-16, 0.082, LANE_Z.brtEast);
    this.brtEmergencyStrip.visible = false;
    this.scene.add(this.brtEmergencyStrip);

    // Build 2 Active Patrolling Drones flying DIRECTLY ALONG each carriageway (1 east + 1 west)
    this.droneEast = buildDrone(this.mats, !this.isSoftwareGl);
    this.droneEast.group.position.copy(this.droneEastPos);
    this.scene.add(this.droneEast.group);

    this.droneWest = buildDrone(this.mats, !this.isSoftwareGl);
    this.droneWest.group.position.copy(this.droneWestPos);
    this.scene.add(this.droneWest.group);

    // Plus 3 backup drones docked on the 1 km charging pads (0, 2, 4 km) -> 1 drone per km!
    for (const idx of [0, 2, 4]) {
      const docked = buildDrone(this.mats, !this.isSoftwareGl);
      docked.group.position.copy(this.stations[idx].padPosition);
      docked.scanCone.visible = false;
      this.scene.add(docked.group);
      this.dockedDrones.push(docked);
    }

    // Laser tracking lock line for active drone intercept
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(),
      new THREE.Vector3(),
    ]);
    this.lockLineMat = new THREE.LineBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.92,
    });
    this.lockLine = new THREE.Line(lineGeo, this.lockLineMat);
    this.lockLine.visible = false;
    this.scene.add(this.lockLine);

    // Build Trains, BRT Buses, and Highway Traffic
    this.buildTrainFleet();
    this.buildBrtFleet();
    this.buildTraffic();

    // Emergency units parked neatly inside the Emergency Hub bays on standby!
    this.policeRig = buildVehicle('police', 0x0f2544, this.mats, !this.isSoftwareGl);
    this.policeRig.group.position.set(this.policeX, 0.08, this.policeZ);
    this.policeRig.group.rotation.y = this.policeYaw;
    this.scene.add(this.policeRig.group);

    this.ambulanceRig = buildVehicle('ambulance', 0xf8fafc, this.mats, !this.isSoftwareGl);
    this.ambulanceRig.group.position.set(this.ambulanceX, 0.08, this.ambulanceZ);
    this.ambulanceRig.group.rotation.y = this.ambulanceYaw;
    this.scene.add(this.ambulanceRig.group);

    this.rescueRig = buildVehicle('rescue', 0xdc2626, this.mats, !this.isSoftwareGl);
    this.rescueRig.group.position.set(this.rescueX, 0.08, this.rescueZ);
    this.rescueRig.group.rotation.y = this.rescueYaw;
    this.scene.add(this.rescueRig.group);

    // Accident scene props & crash vehicles
    this.accidentProps = buildAccidentProps(this.mats);
    this.accidentProps.visible = false;
    this.scene.add(this.accidentProps);

    this.crashCarA = buildVehicle('sedan', 0xd1d5db, this.mats, !this.isSoftwareGl);
    this.crashCarA.group.visible = false;
    this.scene.add(this.crashCarA.group);

    this.crashCarB = buildVehicle('suv', 0x1e40af, this.mats, !this.isSoftwareGl);
    this.crashCarB.group.visible = false;
    this.scene.add(this.crashCarB.group);

    const puffGeo = new THREE.SphereGeometry(0.7, 8, 6);
    for (let i = 0; i < 12; i++) {
      const puffMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x64748b : 0x94a3b8,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(puffGeo, puffMat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.smokePuffs.push({
        mesh,
        age: i * 0.28,
        life: 3.4,
        vx: (Math.random() - 0.5) * 0.8,
        vy: 1.7 + Math.random() * 0.7,
        vz: (Math.random() - 0.5) * 0.6,
      });
    }

    // Flammable Hazmat Tanker Fire Rig & Billowing Dark Oily Smoke Plume
    this.hazmatFire = buildHazmatTankerFireRig(this.mats, !this.isSoftwareGl);
    this.hazmatFire.group.position.set(HAZMAT_FIRE_X, 0.06, LANE_Z.eastMid);
    this.hazmatFire.group.visible = false;
    this.scene.add(this.hazmatFire.group);

    const fireSmokeGeo = new THREE.SphereGeometry(1.55, 8, 6);
    for (let i = 0; i < 18; i++) {
      const fSmokeMat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0x111827 : i % 3 === 1 ? 0x1f2937 : 0x374151,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sm = new THREE.Mesh(fireSmokeGeo, fSmokeMat);
      sm.visible = false;
      this.scene.add(sm);
      this.fireSmokePuffs.push({
        mesh: sm,
        age: i * 0.24,
        life: 4.4,
        vx: (Math.random() - 0.5) * 1.4 - 0.6,
        vy: 4.2 + Math.random() * 1.6,
        vz: (Math.random() - 0.5) * 1.2,
      });
    }

    // Bind events
    this.onResizeBound = this.handleResize.bind(this);
    this.onContextLostBound = (e: Event) => {
      e.preventDefault();
      this.callbacks.onWebglError?.('تم فقدان سياق الرسوميات ثلاثية الأبعاد مؤقتاً.');
    };
    this.onContextRestoredBound = () => this.updateAtmosphereAndSolar(0);
    window.addEventListener('resize', this.onResizeBound);
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLostBound);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.onContextRestoredBound);

    this.updateAtmosphereAndSolar(0);
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
    this.emitTelemetry(true);
    this.startLoop();
  }

  private buildRoadCorridor(): void {
    const desertGround = new THREE.Mesh(
      new THREE.PlaneGeometry(920, 640),
      this.mats.desert,
    );
    desertGround.rotation.x = -Math.PI / 2;
    desertGround.position.set(0, 0, 0);
    desertGround.receiveShadow = true;
    this.scene.add(desertGround);

    const desert = buildDesertScenery(this.mats);
    desert.scale.set(1.38, 1, 1.38);
    this.scene.add(desert);

    const roadLen = ROAD_HALF_LENGTH * 2;
    const roadMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(roadLen, 42),
      this.mats.asphalt,
    );
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.set(0, 0.04, 0);
    roadMesh.receiveShadow = true;
    this.scene.add(roadMesh);

    // Concrete curbs bordering the highway (gap at Emergency Hub driveway x = -104..-88)
    const curbNorth = new THREE.Mesh(
      new THREE.BoxGeometry(roadLen, 0.34, 0.5),
      this.mats.concrete,
    );
    curbNorth.position.set(0, 0.17, -21.2);
    this.scene.add(curbNorth);

    const southSegLeft = new THREE.Mesh(
      new THREE.BoxGeometry(106, 0.34, 0.5),
      this.mats.concrete,
    );
    southSegLeft.position.set(-157, 0.17, 21.2);
    const southSegRight = new THREE.Mesh(
      new THREE.BoxGeometry(298, 0.34, 0.5),
      this.mats.concrete,
    );
    southSegRight.position.set(61, 0.17, 21.2);
    this.scene.add(southSegLeft, southSegRight);

    // Low concrete divider separating BRT median from regular traffic
    for (const mz of [-5.55, 5.55]) {
      const divSegLeft = new THREE.Mesh(
        new THREE.BoxGeometry(182, 0.28, 0.28),
        this.mats.concrete,
      );
      divSegLeft.position.set(-108, 0.14, mz);
      const divSegRight = divSegLeft.clone();
      divSegRight.position.x = 108;
      this.scene.add(divSegLeft, divSegRight);
    }

    // Lush landscaping & trees lining both sides
    this.scene.add(buildRoadsideLandscaping(this.mats));
  }

  private buildTrainFleet(): void {
    const configs: Array<{ dir: 1 | -1; z: number; x: number; body: number; stripe: number }> = [
      { dir: 1, z: RAIL_TRACK_EAST_Z, x: -95, body: 0xf8fafc, stripe: 0x0284c7 },
      { dir: -1, z: RAIL_TRACK_WEST_Z, x: 86, body: 0xe2e8f0, stripe: 0x0ea5e9 },
    ];
    for (const cfg of configs) {
      const rig = buildElectricTrain(cfg.dir, cfg.body, cfg.stripe, this.mats, !this.isSoftwareGl);
      rig.group.position.set(cfg.x, 0.36, cfg.z);
      rig.group.rotation.y = cfg.dir === 1 ? 0 : Math.PI;
      this.scene.add(rig.group);
      this.trains.push({
        rig,
        x: cfg.x,
        z: cfg.z,
        dir: cfg.dir,
        baseSpeedMs: 28,
        currentSpeedMs: 28,
        dwellTimer: 0,
        hasStoppedThisPass: false,
      });
    }
  }

  private buildBrtFleet(): void {
    const specs: Array<{ dir: 1 | -1; z: number; x: number }> = [
      { dir: 1, z: LANE_Z.brtEast, x: -58 },
      { dir: -1, z: LANE_Z.brtWest, x: 64 },
    ];
    for (const s of specs) {
      const rig = buildVehicle('bus', 0xf8fafc, this.mats, !this.isSoftwareGl);
      rig.group.position.set(s.x, 0.06, s.z);
      rig.group.rotation.y = s.dir === 1 ? 0 : Math.PI;
      this.scene.add(rig.group);
      this.brtBuses.push({
        rig,
        x: s.x,
        z: s.z,
        dir: s.dir,
        baseSpeedMs: 18,
        currentSpeedMs: 18,
        dwellTimer: 0,
        hasStoppedThisPass: false,
      });
    }
  }

  private buildTraffic(): void {
    const defs: Array<{
      kind: VehicleKind;
      color: number;
      laneZ: number;
      dir: 1 | -1;
      x: number;
      speed: number;
      plate: string;
      label: string;
    }> = [
      // Eastbound (+X)
      { kind: 'sedan', color: 0x3b82f6, laneZ: LANE_Z.eastFast, dir: 1, x: -125, speed: 24, plate: 'ق و ر 4120', label: 'سيدان زرقاء' },
      { kind: 'sports', color: 0xef4444, laneZ: LANE_Z.eastFast, dir: 1, x: -45, speed: 25.5, plate: 'س ر ع 9055', label: 'رياضية حمراء' },
      { kind: 'suv', color: 0x1e293b, laneZ: LANE_Z.eastMid, dir: 1, x: -85, speed: 21, plate: 'خ ط ر 9910', label: 'دفع رباعي داكن' },
      { kind: 'sedan', color: 0xe2e8f0, laneZ: LANE_Z.eastMid, dir: 1, x: 18, speed: 22.5, plate: 'ع ط ب 7211', label: 'سيدان فضية' },
      { kind: 'ev', color: 0x10b981, laneZ: LANE_Z.eastMid, dir: 1, x: 120, speed: 23, plate: 'ك هـ ر 5109', label: 'كهربائية خضراء' },
      { kind: 'truck', color: 0x1d4ed8, laneZ: LANE_Z.eastTruck, dir: 1, x: -24, speed: 15.5, plate: 'ن ق ل 8021', label: 'شاحنة نقل ثقيل' },
      { kind: 'sedan', color: 0xf59e0b, laneZ: LANE_Z.eastMid, dir: 1, x: 75, speed: 21.5, plate: 'د هـ ب 2201', label: 'سيدان ذهبية' },
      // Westbound (-X)
      { kind: 'sedan', color: 0xf59e0b, laneZ: LANE_Z.westFast, dir: -1, x: 138, speed: 23.5, plate: 'م ط ر 3318', label: 'سيدان صفراء' },
      { kind: 'suv', color: 0x0f766e, laneZ: LANE_Z.westMid, dir: -1, x: 58, speed: 21.5, plate: 'ج ب ل 6640', label: 'دفع رباعي فيروزي' },
      { kind: 'ev', color: 0x38bdf8, laneZ: LANE_Z.westFast, dir: -1, x: -40, speed: 25, plate: 'ن ظ ف 1124', label: 'كهربائية زرقاء' },
      { kind: 'sedan', color: 0x64748b, laneZ: LANE_Z.westMid, dir: -1, x: -120, speed: 21, plate: 'ط ر ق 7082', label: 'سيدان رمادية' },
      { kind: 'truck', color: 0x334155, laneZ: LANE_Z.westTruck, dir: -1, x: 96, speed: 14.5, plate: 'ش ح ن 4410', label: 'شاحنة نقل ثقيل' },
    ];

    for (const d of defs) {
      const rig = buildVehicle(d.kind, d.color, this.mats, !this.isSoftwareGl);
      rig.group.position.set(d.x, 0.06, d.laneZ);
      rig.group.rotation.y = d.dir === 1 ? 0 : Math.PI;
      this.scene.add(rig.group);
      this.cars.push({
        rig,
        kind: d.kind,
        x: d.x,
        z: d.laneZ,
        baseZ: d.laneZ,
        dir: d.dir,
        baseSpeedMs: d.speed,
        currentSpeedMs: d.speed,
        length: d.kind === 'truck' ? 9.8 : 4.8,
        plate: d.plate,
        label: d.label,
        isSpeeder: false,
        isTruckDeviator: false,
        isReckless: false,
        stoppedByDrone: false,
        droneStopTimer: 0,
        targetSpeedMs: d.speed,
        weavePhase: 0,
      });
    }
  }

  // ── Public API ───────────────────────────────────────────────────────

  public setTimeOfDay(hours: number): void {
    this.timeOfDay = Math.max(0, Math.min(23.99, hours));
    this.updateAtmosphereAndSolar(0);
    this.emitTelemetry(true);
  }

  public setAutoTimeCycle(enabled: boolean): void {
    this.autoTimeCycle = enabled;
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  public setSpeedLimit(kmh: number): void {
    this.speedLimitKmh = kmh;
    this.emitTelemetry(true);
  }

  public setSoundMuted(muted: boolean): void {
    warningAudio.setMuted(muted);
  }

  public toggleMaintenanceWorkZone(): void {
    this.maintenanceActive = !this.maintenanceActive;
    this.workZoneRig.group.visible = this.maintenanceActive;
    this.vmsScreenMat.map = this.maintenanceActive ? this.vmsTexActive : this.vmsTexIdle;
    this.vmsScreenMat.emissiveMap = this.vmsScreenMat.map;
    this.vmsScreenMat.needsUpdate = true;

    this.setBanner(
      'maintenance',
      this.maintenanceActive
        ? 'تم تفعيل منطقة الصيانة وتحديث الشاشة التحذيرية: خفف السرعة 60 كم/س لحماية العمال'
        : 'تم إنهاء أعمال الصيانة وإعادة الشاشة التحذيرية لوضع الجدول الدوري',
      6,
    );
    this.emitTelemetry(true);
  }

  public setCameraPreset(preset: CameraPreset): void {
    this.filmMode = false;
    this.activeCamera = preset;
    this.cameraTransitionActive = true;
    this.emitTelemetry(true);
  }

  public setFilmMode(enabled: boolean): void {
    this.filmMode = enabled;
    if (enabled) {
      this.cameraTransitionActive = false;
      this.filmAngle = Math.atan2(this.camera.position.z + 20, this.camera.position.x);
    }
    this.emitTelemetry(true);
  }

  /**
   * Triggers a speeding violation where the DRONE intercepts and pulls the car over
   * with an audible warning siren — police cruiser stays neatly parked at the Emergency Hub!
   */
  public triggerSpeedViolation(): void {
    if (this.fireStatus !== 'none') this.clearHazmatFire();
    if (this.accidentStatus !== 'none') {
      this.clearAccident();
    }
    this.clearPoliceChase();

    const candidate =
      this.cars.find((c) => c.dir === 1 && c.kind === 'sports') ??
      this.cars.find((c) => c.dir === 1 && c.kind !== 'truck')!;

    candidate.isSpeeder = true;
    candidate.stoppedByDrone = false;
    candidate.droneStopTimer = 0;
    candidate.x = -38;
    candidate.z = LANE_Z.eastFast;
    candidate.baseZ = LANE_Z.eastFast;
    const speedKmh = this.speedLimitKmh + 48;
    candidate.targetSpeedMs = speedKmh / 3.0;
    candidate.currentSpeedMs = candidate.targetSpeedMs;

    this.activeFlaggedCar = candidate;
    this.droneMode = 'track_speeder';
    this.droneWarningTimer = 7.5;
    this.droneSoundCooldown = 0;
    this.droneEastPos.set(candidate.x + 8, 12.2, candidate.z);

    this.violationCounter += 1;
    const rec = createViolationRecord({
      id: `v-${this.violationCounter}`,
      plate: candidate.plate,
      vehicleLabel: candidate.label,
      recordedSpeedKmh: speedKmh,
      limitKmh: this.speedLimitKmh,
      sceneX: candidate.x,
      timeOfDay: this.timeOfDay,
    });
    this.activeViolationId = rec.id;
    this.violations.unshift(rec);
    if (this.violations.length > 16) this.violations.pop();

    warningAudio.playDroneWarning('speed');
    this.setBanner(
      'violation',
      `الدرون رصد سرعة ${speedKmh} كم/س (${candidate.plate}) — إطلاق إنذار صوتي وإيقاف المركبة دون تحريك الشرطة`,
      7,
    );
    this.emitTelemetry(true);
  }

  /**
   * Triggers a heavy freight truck deviating out of its mandatory right lane.
   * Drone detects deviation, emits warning audio, and restores the truck right!
   */
  public triggerTruckLaneViolation(): void {
    if (this.fireStatus !== 'none') this.clearHazmatFire();
    if (this.accidentStatus !== 'none') {
      this.clearAccident();
    }
    this.clearPoliceChase();

    const truck =
      this.cars.find((c) => c.dir === 1 && c.kind === 'truck') ?? this.cars[0];
    truck.isTruckDeviator = true;
    truck.x = -24;
    truck.z = LANE_Z.eastFast; // illegally invading fast lane!
    truck.currentSpeedMs = 20;

    this.activeFlaggedCar = truck;
    this.droneMode = 'track_truck_violation';
    this.droneWarningTimer = 6.5;
    this.droneSoundCooldown = 0;
    this.droneEastPos.set(truck.x + 6, 12.5, truck.z);

    const check = evaluateTruckLaneViolation(truck.z, truck.dir);
    this.violationCounter += 1;
    const rec = createTruckViolationRecord({
      id: `v-${this.violationCounter}`,
      plate: truck.plate,
      vehicleLabel: `${truck.label} (انحراف ${check.deviationMeters}م)`,
      sceneX: truck.x,
      timeOfDay: this.timeOfDay,
    });
    this.activeViolationId = rec.id;
    this.violations.unshift(rec);
    if (this.violations.length > 16) this.violations.pop();

    warningAudio.playDroneWarning('truck');
    this.setBanner(
      'violation',
      `مخالفة حارة النقل: شاحنة (${truck.plate}) خرجت من اليمين — الدرون يُطلق تحذيراً صوتياً ويُعيدها لمسارها`,
      7,
    );
    this.emitTelemetry(true);
  }

  /**
   * Triggers reckless lane-weaving / wanted suspect vehicle:
   * Real-time drone data streams to Police Hub and dispatches cruiser from its dedicated bay!
   */
  public triggerRecklessDriver(): void {
    if (this.fireStatus !== 'none') this.clearHazmatFire();
    if (this.accidentStatus !== 'none') {
      this.clearAccident();
    }
    this.clearPoliceChase();

    const suspect =
      this.cars.find((c) => c.dir === 1 && c.kind === 'suv') ?? this.cars[0];
    suspect.isReckless = true;
    suspect.weavePhase = 0;
    suspect.x = -52;
    suspect.z = LANE_Z.eastMid;
    suspect.targetSpeedMs = (this.speedLimitKmh + 36) / 3.0;
    suspect.currentSpeedMs = suspect.targetSpeedMs;

    this.activeFlaggedCar = suspect;
    this.droneMode = 'track_reckless';
    this.droneEastPos.set(suspect.x + 6, 13.0, suspect.z);

    this.violationCounter += 1;
    const rec = createRecklessViolationRecord({
      id: `v-${this.violationCounter}`,
      plate: suspect.plate,
      vehicleLabel: suspect.label,
      sceneX: suspect.x,
      timeOfDay: this.timeOfDay,
    });
    this.activeViolationId = rec.id;
    this.violations.unshift(rec);
    if (this.violations.length > 16) this.violations.pop();

    // Dispatch Police Cruiser smoothly out of its dedicated Emergency Hub bay!
    this.policeStatus = 'chasing';
    this.policeX = HUB_BAY_POLICE.x;
    this.policeZ = LANE_Z.eastShoulder;
    this.policeYaw = 0;
    this.policeSpeedMs = 14;
    this.interceptHoldTimer = 0;

    warningAudio.playDroneWarning('speed');
    this.setBanner(
      'violation',
      `تحذير أمني عاجل: رصد تهور ومطلوب أمنياً (${suspect.plate}) — خروج دورية الشرطة من مركز الطوارئ فوراً`,
      7,
    );
    this.emitTelemetry(true);
  }

  /**
   * Simulates a highway accident.
   * When `useBrtLane = true` (congested road), emergency teams coordinate with the BRT station
   * to use the central BRT lane and bypass the traffic jam!
   */
  public triggerAccident(useBrtLane: boolean = false): void {
    if (this.fireStatus !== 'none') this.clearHazmatFire();
    this.clearPoliceChase();
    this.accidentUsesBrtLane = useBrtLane;
    this.congestionMode = useBrtLane;
    this.accidentStatus = 'active';
    this.accidentX = 42;
    this.accidentZ = LANE_Z.eastMid;

    this.accidentProps.position.set(this.accidentX, 0.05, this.accidentZ);
    this.accidentProps.visible = true;

    this.crashCarA.group.visible = true;
    this.crashCarA.group.position.set(this.accidentX - 1.5, 0.08, this.accidentZ - 0.8);
    this.crashCarA.group.rotation.y = 0.42;

    this.crashCarB.group.visible = true;
    this.crashCarB.group.position.set(this.accidentX + 2.3, 0.08, this.accidentZ + 0.9);
    this.crashCarB.group.rotation.y = -0.34;

    // Show glowing safe-zone diversion ribbon guiding regular traffic smoothly away from crash
    this.safeRedirectStrip.visible = true;
    this.safeRedirectStrip.position.set(this.accidentX - 54, 0.072, LANE_Z.eastTruck);

    if (useBrtLane) {
      this.rescueLaneStrip.visible = false;
      this.brtEmergencyStrip.visible = true;
      this.brtAlertBeaconMat.color.setHex(0xf59e0b);
      this.brtAlertBeaconMat.emissive.setHex(0xf59e0b);
      this.brtAlertBeaconMat.emissiveIntensity = 1.8;
    } else {
      this.brtEmergencyStrip.visible = false;
      this.rescueLaneStrip.visible = true;
      this.rescueLaneStrip.position.set(this.accidentX - 72, 0.075, LANE_Z.eastFast);
      this.brtAlertBeaconMat.color.setHex(0x10b981);
      this.brtAlertBeaconMat.emissive.setHex(0x10b981);
      this.brtAlertBeaconMat.emissiveIntensity = 0.25;
    }

    // Dispatch Ambulance & Fire/Rescue cleanly from their dedicated Emergency Hub bays!
    const targetLaneZ = useBrtLane ? LANE_Z.brtEast : LANE_Z.eastFast;
    this.ambulanceX = HUB_BAY_AMBULANCE.x + 12;
    this.ambulanceZ = targetLaneZ;
    this.ambulanceYaw = 0;
    this.ambulanceSpeedMs = useBrtLane ? 25 : 22;

    this.rescueX = HUB_BAY_RESCUE.x - 10;
    this.rescueZ = targetLaneZ;
    this.rescueYaw = 0;
    this.rescueSpeedMs = useBrtLane ? 22 : 19;

    this.droneMode = 'track_accident';
    this.cameraShakeTrauma = 0.42;
    this.activeAccidentId = `acc-${Date.now()}`;
    this.emergencyAlerts = createAccidentAlerts(
      this.activeAccidentId,
      this.accidentX,
      this.timeOfDay,
      useBrtLane,
    );

    warningAudio.playDroneWarning('accident');
    this.setBanner(
      'accident',
      useBrtLane
        ? 'ازدحام شديد وحادثة: الدرون يوجّه السيارات لمسار آمن ويفتح مسار BRT لعبور الإسعاف والإنقاذ فوراً'
        : 'حادثة بالدائري — الدرون يوجّه السيارات لمكان آمن لمنع الزحام ويفتح حارة إنقاذ إلزامية',
      9,
    );
    this.emitTelemetry(true);
  }

  /**
   * Simulates a Flammable Hazmat Tanker Truck Fire closing the ENTIRE Cairo Ring Road in both directions!
   * Drones converge overhead emitting urgent dual-tone sirens & red/amber beams enforcing safe blast radius.
   */
  public triggerHazmatFire(): void {
    this.clearPoliceChase();
    this.clearAccident();

    this.fireStatus = 'burning';
    this.fireSoundCooldown = 0;
    this.fireExtinguishTimer = 0;
    this.rescueArrivedAnnounced = false;
    this.hazmatFire.group.visible = true;
    this.hazmatFire.closureBarriers.visible = true;
    this.hazmatFire.foamJet.visible = false;
    this.hazmatFire.westGateBarrier.position.y = 0.6;
    const wgMat = this.hazmatFire.westGateBarrier.material as THREE.MeshStandardMaterial;
    wgMat.color.setHex(0xef4444);
    wgMat.emissive.setHex(0xef4444);

    // Update VMS overhead display to urgent full-road closure alert
    this.vmsScreenMat.map = this.vmsTexFire;
    this.vmsScreenMat.emissiveMap = this.vmsTexFire;
    this.vmsScreenMat.needsUpdate = true;

    // Keep BRT alert beacon intense red/amber for full closure
    this.brtAlertBeaconMat.color.setHex(0xef4444);
    this.brtAlertBeaconMat.emissive.setHex(0xef4444);
    this.brtAlertBeaconMat.emissiveIntensity = 2.1;

    // Keep the central eastbound BRT corridor 100% unobstructed for the relief convoy
    for (const bus of this.brtBuses) {
      if (bus.dir === 1 && bus.x > -98 && bus.x < HAZMAT_FIRE_X - 6) {
        bus.x = -104;
        bus.currentSpeedMs = 0;
        bus.rig.group.position.x = bus.x;
      }
    }

    // Dispatch Civil Defense Fire Truck & Ambulance along the unobstructed central BRT lane
    // past all halted civilian cars & trucks, then straight into the fire site!
    this.ambulanceX = HUB_BAY_AMBULANCE.x + 36;
    this.ambulanceZ = LANE_Z.brtEast;
    this.ambulanceYaw = 0;
    this.ambulanceSpeedMs = 28;

    this.rescueX = HUB_BAY_RESCUE.x + 44;
    this.rescueZ = LANE_Z.brtEast;
    this.rescueYaw = 0;
    this.rescueSpeedMs = 30;

    this.droneMode = 'contain_fire';
    this.cameraShakeTrauma = 0.65;
    this.activeAccidentId = `fire-${Date.now()}`;
    this.emergencyAlerts = createFireEmergencyAlerts(
      this.activeAccidentId,
      HAZMAT_FIRE_X,
      this.timeOfDay,
    );

    warningAudio.playDroneWarning('hazmat');
    this.setBanner(
      'fire',
      `حريق صهريج مواد مشتعلة — إغلاق الدائري للمدنيين (${FIRE_SAFE_RADIUS_M} م) وفتح ممر مباشر لسيارات الإغاثة للوصول للحريق!`,
      12,
    );
    this.emitTelemetry(true);
  }

  public resetSimulation(): void {
    this.clearHazmatFire();
    this.clearAccident();
    this.clearPoliceChase();
    this.violations = [];
    this.emergencyAlerts = [];
    this.droneMode = 'patrol';
    this.droneBattery = 94;
    this.droneWarningTimer = 0;
    this.timeOfDay = 16.75;
    this.filmMode = false;
    this.speedLimitKmh = DEFAULT_SPEED_LIMIT_KMH;
    this.maintenanceActive = true;
    this.workZoneRig.group.visible = true;
    this.vmsScreenMat.map = this.vmsTexActive;
    this.vmsScreenMat.emissiveMap = this.vmsTexActive;
    this.vmsScreenMat.needsUpdate = true;

    this.updateAtmosphereAndSolar(0);
    this.setCameraPreset('overview');
    this.setBanner('info', 'تمت إعادة ضبط محاكاة الطريق الدائري والمركبات داخل مركز الطوارئ بنجاح.', 4);
    this.emitTelemetry(true);
  }

  private clearPoliceChase(): void {
    if (this.activeFlaggedCar) {
      this.activeFlaggedCar.isSpeeder = false;
      this.activeFlaggedCar.isTruckDeviator = false;
      this.activeFlaggedCar.isReckless = false;
      this.activeFlaggedCar.stoppedByDrone = false;
      this.activeFlaggedCar.droneStopTimer = 0;
      this.activeFlaggedCar.z = this.activeFlaggedCar.baseZ;
      this.activeFlaggedCar.targetSpeedMs = this.activeFlaggedCar.baseSpeedMs;
      this.activeFlaggedCar = null;
    }
    this.activeViolationId = null;
    this.policeStatus = 'standby';
    this.policeX = HUB_BAY_POLICE.x;
    this.policeZ = HUB_BAY_POLICE.z;
    this.policeYaw = Math.PI;
    this.policeSpeedMs = 0;
    this.policeRig.group.position.set(this.policeX, 0.08, this.policeZ);
    this.policeRig.group.rotation.y = this.policeYaw;
    if (this.accidentStatus === 'none' && this.fireStatus === 'none') {
      this.droneMode = 'patrol';
    }
  }

  private clearAccident(): void {
    this.accidentStatus = 'none';
    this.accidentUsesBrtLane = false;
    this.congestionMode = false;
    this.accidentProps.visible = false;
    this.crashCarA.group.visible = false;
    this.crashCarB.group.visible = false;
    this.rescueLaneStrip.visible = false;
    this.safeRedirectStrip.visible = false;
    this.brtEmergencyStrip.visible = false;
    this.brtAlertBeaconMat.color.setHex(0x10b981);
    this.brtAlertBeaconMat.emissive.setHex(0x10b981);
    this.brtAlertBeaconMat.emissiveIntensity = 0.2;

    this.ambulanceX = HUB_BAY_AMBULANCE.x;
    this.ambulanceZ = HUB_BAY_AMBULANCE.z;
    this.ambulanceYaw = Math.PI;
    this.ambulanceSpeedMs = 0;
    this.ambulanceRig.group.position.set(this.ambulanceX, 0.08, this.ambulanceZ);
    this.ambulanceRig.group.rotation.y = this.ambulanceYaw;

    this.rescueX = HUB_BAY_RESCUE.x;
    this.rescueZ = HUB_BAY_RESCUE.z;
    this.rescueYaw = Math.PI;
    this.rescueSpeedMs = 0;
    this.rescueRig.group.position.set(this.rescueX, 0.08, this.rescueZ);
    this.rescueRig.group.rotation.y = this.rescueYaw;

    this.activeAccidentId = null;
    for (const p of this.smokePuffs) p.mesh.visible = false;
  }

  private clearHazmatFire(): void {
    this.fireStatus = 'none';
    this.fireExtinguishTimer = 0;
    this.rescueArrivedAnnounced = false;
    this.hazmatFire.group.visible = false;
    this.hazmatFire.foamJet.visible = false;
    this.hazmatFire.fireLight.intensity = 0;
    this.hazmatFire.westGateBarrier.position.y = 0.6;
    const wgMat = this.hazmatFire.westGateBarrier.material as THREE.MeshStandardMaterial;
    wgMat.color.setHex(0xef4444);
    wgMat.emissive.setHex(0xef4444);
    for (const p of this.fireSmokePuffs) {
      p.mesh.visible = false;
    }
    this.vmsScreenMat.map = this.maintenanceActive ? this.vmsTexActive : this.vmsTexIdle;
    this.vmsScreenMat.emissiveMap = this.vmsScreenMat.map;
    this.vmsScreenMat.needsUpdate = true;
    this.brtAlertBeaconMat.color.setHex(0x10b981);
    this.brtAlertBeaconMat.emissive.setHex(0x10b981);
    this.brtAlertBeaconMat.emissiveIntensity = 0.2;

    this.ambulanceX = HUB_BAY_AMBULANCE.x;
    this.ambulanceZ = HUB_BAY_AMBULANCE.z;
    this.ambulanceYaw = Math.PI;
    this.ambulanceSpeedMs = 0;
    this.ambulanceRig.group.position.set(this.ambulanceX, 0.08, this.ambulanceZ);
    this.ambulanceRig.group.rotation.y = this.ambulanceYaw;

    this.rescueX = HUB_BAY_RESCUE.x;
    this.rescueZ = HUB_BAY_RESCUE.z;
    this.rescueYaw = Math.PI;
    this.rescueSpeedMs = 0;
    this.rescueRig.group.position.set(this.rescueX, 0.08, this.rescueZ);
    this.rescueRig.group.rotation.y = this.rescueYaw;
  }

  private setBanner(
    kind: 'violation' | 'accident' | 'fire' | 'info' | 'maintenance',
    text: string,
    durationSec: number,
  ): void {
    this.lastBanner = { kind, text };
    this.bannerExpiry = this.simTime + durationSec;
  }

  // ── Simulation Loop ──────────────────────────────────────────────────

  private startLoop(): void {
    const tick = (timestamp: number) => {
      if (this.disposed) return;
      const rawDt = this.lastTimestamp ? (timestamp - this.lastTimestamp) / 1000 : 1 / 60;
      this.lastTimestamp = timestamp;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      if (!this.isPaused) {
        this.simTime += dt;
        if (this.autoTimeCycle) {
          this.timeOfDay = (this.timeOfDay + dt * 0.48) % 24;
        }
        this.updateAtmosphereAndSolar(dt);
        this.updateTrains(dt);
        this.updateWindTurbines(dt);
        this.updateBrtBuses(dt);
        this.updateTraffic(dt);
        this.updateDrones(dt);
        this.updatePolice(dt);
        this.updateAccident(dt);
        this.updateHazmatFire(dt);
        this.updateMaintenanceWorkZone(dt);
      }

      this.updateCamera(dt);
      this.renderer.render(this.scene, this.camera);

      if (this.simTime - this.lastTelemetryEmit >= 0.14 || this.lastTelemetryEmit === 0) {
        this.emitTelemetry(false);
      }

      if (this.isSoftwareGl) {
        this.afterDraw(() => tick(performance.now()));
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      tick(performance.now());
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (sync) {
        gl.flush();
        const poll = () => {
          if (this.disposed) {
            gl.deleteSync(sync);
            return;
          }
          const state = gl.clientWaitSync(sync, 0, 0);
          if (state === gl.TIMEOUT_EXPIRED) {
            setTimeout(poll, 4);
          } else {
            gl.deleteSync(sync);
            cb();
          }
        };
        setTimeout(poll, 4);
        return;
      }
    }
    this.frameId = requestAnimationFrame(() => cb());
  }

  private updateAtmosphereAndSolar(dt: number): void {
    const sun = computeSunState(this.timeOfDay);
    const tracker = computeSolarTracker(sun);

    this.sunLight.position.set(sun.x * 0.72, Math.max(sun.y * 0.72, -18), sun.z * 0.72);
    this.sunDisc.position.set(sun.x, sun.y, sun.z);
    this.sunHalo.position.set(sun.x, sun.y, sun.z);

    // Sync custom Rayleigh/Mie sky dome shader with solar position & Cairo golden hour haze
    _tmpColor.copy(_skyNight).lerp(_skyDay, sun.dayFactor);
    if (sun.twilightFactor > 0.01) _tmpColor.lerp(_skySunset, sun.twilightFactor * 0.72);
    this.skyDome.uniforms.uTopColor.value.copy(_tmpColor);
    this.scene.background = _tmpColor.clone();

    _tmpHorizon.copy(_horizonNight).lerp(_horizonDay, sun.dayFactor);
    if (sun.twilightFactor > 0.01) _tmpHorizon.lerp(_horizonSunset, sun.twilightFactor * 0.86);
    this.skyDome.uniforms.uHorizonColor.value.copy(_tmpHorizon);

    _tmpSunDir.set(sun.x, Math.max(sun.y, -24), sun.z).normalize();
    this.skyDome.uniforms.uSunDir.value.copy(_tmpSunDir);
    this.skyDome.uniforms.uSunColor.value.copy(_sunColorLow).lerp(_sunColorDay, Math.min(1, sun.dayFactor * 1.15));
    this.skyDome.uniforms.uNightFactor.value = 1 - sun.dayFactor;

    _tmpColor.copy(_fogNight).lerp(_fogDay, sun.dayFactor);
    if (sun.twilightFactor > 0.01) _tmpColor.lerp(_fogSunset, sun.twilightFactor * 0.65);
    this.fog.color.copy(_tmpColor);
    this.fog.density = THREE.MathUtils.lerp(0.0028, 0.00175, sun.dayFactor);

    this.sunLight.color.copy(_sunColorLow).lerp(_sunColorDay, Math.min(1, sun.dayFactor * 0.9));
    this.sunLight.intensity = THREE.MathUtils.lerp(0.16, 2.35, sun.dayFactor);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.18, 0.72, sun.dayFactor);
    this.fillLight.intensity = THREE.MathUtils.lerp(0.16, 0.52, sun.dayFactor);
    this.renderer.toneMappingExposure = THREE.MathUtils.lerp(0.84, 0.98, sun.dayFactor);

    const lampOn = sun.streetLightLevel;
    this.mats.lampEmitter.emissiveIntensity = 0.08 + lampOn * 2.1;
    this.mats.lampCone.opacity = lampOn * 0.16;
    this.mats.headlightConeMat.opacity = lampOn * 0.2;
    this.mats.chargeGlow.emissiveIntensity = 0.8 + Math.sin(this.simTime * 3.0) * 0.25;
    this.mats.padBeacon.emissiveIntensity = 0.7 + Math.sin(this.simTime * 4.0) * 0.35;

    const lerpRate = dt === 0 ? 1 : Math.min(1, dt * 4.0);
    for (const st of this.stations) {
      st.yawGroup.rotation.y = THREE.MathUtils.lerp(
        st.yawGroup.rotation.y,
        tracker.yawRad,
        lerpRate,
      );
      st.tiltGroup.rotation.x = THREE.MathUtils.lerp(
        st.tiltGroup.rotation.x,
        tracker.tiltRad,
        lerpRate,
      );
    }
  }

  private updateTrains(dt: number): void {
    for (const t of this.trains) {
      const distToStation = t.x - TRAIN_STATION_X;
      if (t.dwellTimer > 0) {
        t.dwellTimer -= dt;
        t.currentSpeedMs = 0;
        continue;
      }
      if (!t.hasStoppedThisPass && Math.abs(distToStation) < 2.2) {
        t.hasStoppedThisPass = true;
        t.dwellTimer = 3.2;
        t.currentSpeedMs = 0;
        continue;
      }
      const approaching =
        !t.hasStoppedThisPass &&
        ((t.dir === 1 && distToStation < 0 && distToStation > -26) ||
          (t.dir === -1 && distToStation > 0 && distToStation < 26));
      const target = approaching ? Math.max(4, (Math.abs(distToStation) / 26) * t.baseSpeedMs) : t.baseSpeedMs;
      t.currentSpeedMs = THREE.MathUtils.lerp(t.currentSpeedMs, target, Math.min(1, dt * 2.5));
      t.x += t.dir * t.currentSpeedMs * dt;

      if (t.dir === 1 && t.x > ROAD_HALF_LENGTH + 26) {
        t.x = -ROAD_HALF_LENGTH - 26;
        t.hasStoppedThisPass = false;
      } else if (t.dir === -1 && t.x < -ROAD_HALF_LENGTH - 26) {
        t.x = ROAD_HALF_LENGTH + 26;
        t.hasStoppedThisPass = false;
      }

      t.rig.group.position.x = t.x;
    }
  }

  private updateWindTurbines(dt: number): void {
    const trainSnapshot = this.trains.map((t) => ({ x: t.x, speedMs: t.currentSpeedMs }));
    const carSnapshot = this.cars.map((c) => ({ x: c.x, speedMs: c.currentSpeedMs }));

    let totalKw = 0;
    let totalRpm = 0;
    for (const wt of this.windTurbines) {
      const wakeBoost = computeTurbineWakeBoost(wt.x, trainSnapshot, carSnapshot);
      const speedRadSec = 1.45 + wakeBoost * 2.9;
      wt.rotor.rotation.y += speedRadSec * dt;

      const kw = Math.min(TURBINE_RATED_KW, 0.85 + wakeBoost * 1.15);
      totalKw += kw;
      totalRpm += (speedRadSec * 60) / (Math.PI * 2);
      wt.gridLedMat.emissiveIntensity = 0.45 + (kw / TURBINE_RATED_KW) * 1.45;
    }

    this.windTotalKw = Math.round(totalKw * 10) / 10;
    this.windAvgRpm = Math.round(totalRpm / Math.max(1, this.windTurbines.length));

    // Power grid cable glow intensifies as wind + solar output rises
    const sun = computeSunState(this.timeOfDay);
    const solar = computeSolarTracker(sun);
    this.gridCableMat.emissiveIntensity =
      0.35 + Math.min(1.15, (solar.totalOutputKw + this.windTotalKw) / 110);
  }

  private updateBrtBuses(dt: number): void {
    const emergencyHold = this.accidentStatus !== 'none' && this.accidentUsesBrtLane;
    const fireClosed = this.fireStatus !== 'none';

    for (const bus of this.brtBuses) {
      const distToStation = bus.x - BRT_STATION_X;
      // Full mandatory stop behind blast-radius perimeter during flammable tanker fire!
      if (fireClosed) {
        const safeBusSpeed = computeSafeHazardSpeed(
          bus.baseSpeedMs,
          bus.x,
          HAZMAT_FIRE_X,
          bus.dir,
          FIRE_SAFE_RADIUS_M,
        );
        if (safeBusSpeed < bus.baseSpeedMs) {
          bus.currentSpeedMs = THREE.MathUtils.lerp(bus.currentSpeedMs, safeBusSpeed, Math.min(1, dt * 4));
          bus.x += bus.dir * bus.currentSpeedMs * dt;
          bus.rig.group.position.x = bus.x;
          for (const w of bus.rig.wheels) w.rotation.z -= bus.dir * bus.currentSpeedMs * dt * 1.4;
          continue;
        }
      }
      // Hold eastbound BRT bus cleanly at station when emergency responders occupy BRT lane!
      if (emergencyHold && bus.dir === 1 && distToStation < 6 && distToStation > -20) {
        bus.currentSpeedMs = THREE.MathUtils.lerp(bus.currentSpeedMs, 0, Math.min(1, dt * 4));
        bus.rig.group.position.x = bus.x;
        continue;
      }

      if (bus.dwellTimer > 0) {
        bus.dwellTimer -= dt;
        bus.currentSpeedMs = 0;
        continue;
      }
      if (!bus.hasStoppedThisPass && Math.abs(distToStation) < 2.2) {
        bus.hasStoppedThisPass = true;
        bus.dwellTimer = 2.6;
        bus.currentSpeedMs = 0;
        continue;
      }
      const approaching =
        !bus.hasStoppedThisPass &&
        ((bus.dir === 1 && distToStation < 0 && distToStation > -20) ||
          (bus.dir === -1 && distToStation > 0 && distToStation < 20));
      const target = approaching ? Math.max(4, (Math.abs(distToStation) / 20) * bus.baseSpeedMs) : bus.baseSpeedMs;
      bus.currentSpeedMs = THREE.MathUtils.lerp(bus.currentSpeedMs, target, Math.min(1, dt * 3));
      bus.x += bus.dir * bus.currentSpeedMs * dt;

      if (bus.dir === 1 && bus.x > ROAD_HALF_LENGTH + 18) {
        bus.x = -ROAD_HALF_LENGTH - 18;
        bus.hasStoppedThisPass = false;
      } else if (bus.dir === -1 && bus.x < -ROAD_HALF_LENGTH - 18) {
        bus.x = ROAD_HALF_LENGTH + 18;
        bus.hasStoppedThisPass = false;
      }

      bus.rig.group.position.x = bus.x;
      for (const w of bus.rig.wheels) w.rotation.z -= bus.dir * bus.currentSpeedMs * dt * 1.4;
    }
  }

  private updateTraffic(dt: number): void {
    const isAccidentActive = this.accidentStatus !== 'none';

    for (const car of this.cars) {
      let desiredSpeed = car.baseSpeedMs;
      let targetZ = car.baseZ;

      if (car.isSpeeder) {
        if (car.stoppedByDrone) {
          desiredSpeed = 0;
          targetZ = LANE_Z.eastShoulder;
          car.droneStopTimer += dt;
          if (car.droneStopTimer > 4.5) {
            // Release after issuing fine & audible drone stop warning
            car.isSpeeder = false;
            car.stoppedByDrone = false;
            car.droneStopTimer = 0;
            this.activeFlaggedCar = null;
            this.droneMode = 'patrol';
          }
        } else {
          desiredSpeed = car.targetSpeedMs;
        }
      } else if (car.isTruckDeviator) {
        targetZ = LANE_Z.eastFast;
        desiredSpeed = 19;
        if (this.droneWarningTimer < 2.2) {
          targetZ = LANE_Z.eastTruck;
          if (Math.abs(car.z - LANE_Z.eastTruck) < 0.8) {
            car.isTruckDeviator = false;
            this.activeFlaggedCar = null;
            this.droneMode = 'patrol';
          }
        }
      } else if (car.isReckless) {
        car.weavePhase += dt * 3.1;
        targetZ = LANE_Z.eastMid + Math.sin(car.weavePhase) * 3.6;
        desiredSpeed = this.policeStatus === 'intercepted' ? 0 : car.targetSpeedMs;
        if (this.policeStatus === 'intercepted') {
          targetZ = LANE_Z.eastShoulder;
        }
      } else {
        // Normal traffic parts to open rescue lane (or slows down for congestion mode!)
        if (car.dir === 1) {
          if (this.congestionMode && isAccidentActive && car.x > -75 && car.x < this.accidentX + 20) {
            desiredSpeed = Math.min(desiredSpeed, 4.5);
          }
          targetZ = computeRescueLaneTargetZ(
            car.baseZ,
            car.x,
            this.accidentX,
            isAccidentActive && !this.accidentUsesBrtLane,
            this.maintenanceActive,
          );
        }
      }

      // Safe gap following ahead in same direction & close lateral lane
      for (const other of this.cars) {
        if (other === car || other.dir !== car.dir) continue;
        if (Math.abs(other.z - car.z) > 2.2) continue;
        const dx = (other.x - car.x) * car.dir;
        if (dx > 0 && dx < 22) {
          desiredSpeed = Math.min(desiredSpeed, computeSafeFollowSpeed(desiredSpeed, dx, 20, car.length + 3.2));
        }
      }

      // Brake safely behind crash site when in same lane
      if (isAccidentActive && car.dir === 1 && Math.abs(car.z - this.accidentZ) < 2.2) {
        const dxCrash = this.accidentX - car.x;
        if (dxCrash > 0 && dxCrash < 28) {
          desiredSpeed = Math.min(desiredSpeed, computeSafeFollowSpeed(desiredSpeed, dxCrash, 24, 9));
        }
      }

      // FULL HIGHWAY CLOSURE: enforce mandatory safe blast radius stop in BOTH directions during Hazmat Tanker Fire!
      if (this.fireStatus !== 'none') {
        desiredSpeed = Math.min(
          desiredSpeed,
          computeSafeHazardSpeed(
            desiredSpeed,
            car.x,
            HAZMAT_FIRE_X,
            car.dir,
            FIRE_SAFE_RADIUS_M,
          ),
        );
      }

      // Smooth steering & speed update
      car.currentSpeedMs = THREE.MathUtils.lerp(car.currentSpeedMs, desiredSpeed, Math.min(1, dt * 3.2));
      car.z = THREE.MathUtils.lerp(car.z, targetZ, Math.min(1, dt * 2.8));
      car.x += car.dir * car.currentSpeedMs * dt;

      if (car.dir === 1 && car.x > ROAD_HALF_LENGTH + 14) {
        car.x = -ROAD_HALF_LENGTH - 12;
        if (car.isSpeeder || car.isReckless) {
          car.x = -125;
        }
      } else if (car.dir === -1 && car.x < -ROAD_HALF_LENGTH - 14) {
        car.x = ROAD_HALF_LENGTH + 12;
      }

      car.rig.group.position.set(car.x, 0.06, car.z);
      const steerYaw =
        (car.dir === 1 ? 0 : Math.PI) +
        Math.max(-0.22, Math.min(0.22, (targetZ - car.z) * -0.06 * car.dir));
      car.rig.group.rotation.y = steerYaw;

      for (const w of car.rig.wheels) w.rotation.z -= car.dir * car.currentSpeedMs * dt * 1.9;
    }
  }

  private updateDrones(dt: number): void {
    // Spin rotors on both active drones & subtle hover on docked spare drones
    for (const r of this.droneEast.rotors) r.rotation.y += dt * 34;
    for (const r of this.droneWest.rotors) r.rotation.y += dt * 34;
    for (const d of this.dockedDrones) {
      const pulse = 0.6 + Math.sin(this.simTime * 3.5) * 0.4;
      d.strobeLeft.emissiveIntensity = pulse;
      d.strobeRight.emissiveIntensity = pulse;
    }

    // Westbound Drone ("الراجع") patrols westbound lanes OR converges on west closure barrier during fire!
    if (this.droneMode === 'contain_fire' && this.fireStatus !== 'none') {
      const fireFlash = Math.sin(this.simTime * 16) > 0;
      const fireConeHex = fireFlash ? 0xef4444 : 0xf59e0b;
      const westTargetX = HAZMAT_FIRE_X + FIRE_SAFE_RADIUS_M - 4;
      this.droneWestPos.x = THREE.MathUtils.lerp(this.droneWestPos.x, westTargetX, Math.min(1, dt * 3.8));
      this.droneWestPos.y = THREE.MathUtils.lerp(
        this.droneWestPos.y,
        15.0 + Math.sin(this.simTime * 2.5) * 0.6,
        Math.min(1, dt * 3.2),
      );
      this.droneWestPos.z = THREE.MathUtils.lerp(
        this.droneWestPos.z,
        Math.sin(this.simTime * 1.4) * 10.5,
        Math.min(1, dt * 3.0),
      );
      this.droneWest.group.position.copy(this.droneWestPos);
      this.droneWest.group.rotation.y = Math.PI;
      this.droneWest.scanConeMat.color.setHex(fireConeHex);
      this.droneWest.scanConeMat.opacity = 0.44;
      this.droneWest.strobeLeft.color.setHex(fireConeHex);
      this.droneWest.strobeLeft.emissive.setHex(fireConeHex);
      this.droneWest.strobeRight.color.setHex(fireConeHex);
      this.droneWest.strobeRight.emissive.setHex(fireConeHex);
    } else {
      this.droneWestPos.x += this.droneWestDir * 23 * dt;
      if (this.droneWestPos.x < -165) this.droneWestDir = 1;
      if (this.droneWestPos.x > 165) this.droneWestDir = -1;
      this.droneWestPos.y = 14.5 + Math.sin(this.simTime * 2.2 + 1.4) * 0.45;
      this.droneWestPos.z = THREE.MathUtils.lerp(this.droneWestPos.z, LANE_Z.westMid, Math.min(1, dt * 3));
      this.droneWest.group.position.copy(this.droneWestPos);
      this.droneWest.group.rotation.y = this.droneWestDir === 1 ? 0 : Math.PI;
      this.droneWest.scanConeMat.color.setHex(0x38bdf8);
      this.droneWest.scanConeMat.opacity = 0.22;
      this.droneWest.strobeLeft.color.setHex(0x22d3ee);
      this.droneWest.strobeLeft.emissive.setHex(0x06b6d4);
      this.droneWest.strobeRight.color.setHex(0x22d3ee);
      this.droneWest.strobeRight.emissive.setHex(0x06b6d4);
    }

    // Eastbound Drone ("الرايح") patrols eastbound highway OR handles incidents/fire/speeders!
    let targetX = this.droneEastPos.x;
    let targetY = 14.5;
    let targetZ: number = LANE_Z.eastMid;
    let coneHex = 0x38bdf8;
    let showLockLine = false;
    let lockTargetX = 0;
    let lockTargetZ = 0;

    if (this.droneMode === 'contain_fire' && this.fireStatus !== 'none') {
      this.fireSoundCooldown -= dt;
      if (this.fireSoundCooldown <= 0) {
        this.fireSoundCooldown = 2.4;
        warningAudio.playDroneWarning('hazmat');
      }
      const fireFlash = Math.sin(this.simTime * 16) > 0;
      targetX = HAZMAT_FIRE_X - FIRE_SAFE_RADIUS_M + 4;
      targetY = 14.8 + Math.sin(this.simTime * 2.3) * 0.55;
      targetZ = Math.sin(this.simTime * 1.35) * 11.5;
      coneHex = fireFlash ? 0xef4444 : 0xf59e0b;
      showLockLine = true;
      lockTargetX = HAZMAT_FIRE_X;
      lockTargetZ = LANE_Z.eastMid;
      this.droneEast.strobeLeft.color.setHex(coneHex);
      this.droneEast.strobeLeft.emissive.setHex(coneHex);
      this.droneEast.strobeRight.color.setHex(coneHex);
      this.droneEast.strobeRight.emissive.setHex(coneHex);
    } else if (this.droneMode === 'track_accident' && this.accidentStatus !== 'none') {
      targetX = this.accidentX - 6 + Math.sin(this.simTime * 0.9) * 10;
      targetY = 13.8;
      targetZ = this.accidentUsesBrtLane ? LANE_Z.brtEast : LANE_Z.eastFast;
      coneHex = 0x10b981;
      showLockLine = true;
      lockTargetX = this.accidentX;
      lockTargetZ = this.accidentZ;
      this.droneEast.strobeLeft.color.setHex(0xef4444);
      this.droneEast.strobeLeft.emissive.setHex(0xef4444);
      this.droneEast.strobeRight.color.setHex(0xef4444);
      this.droneEast.strobeRight.emissive.setHex(0xef4444);
    } else if (
      (this.droneMode === 'track_speeder' || this.droneMode === 'track_truck_violation') &&
      this.activeFlaggedCar
    ) {
      this.droneWarningTimer = Math.max(0, this.droneWarningTimer - dt);
      this.droneSoundCooldown -= dt;
      if (this.droneSoundCooldown <= 0 && this.droneWarningTimer > 1.2) {
        this.droneSoundCooldown = 1.9;
        warningAudio.playDroneWarning(this.droneMode === 'track_truck_violation' ? 'truck' : 'speed');
      }

      // Drone pulls speeder over to shoulder & stops it directly!
      if (this.droneMode === 'track_speeder' && this.droneWarningTimer < 5.6 && !this.activeFlaggedCar.stoppedByDrone) {
        this.activeFlaggedCar.stoppedByDrone = true;
        this.activeFlaggedCar.droneStopTimer = 0;
      }

      targetX = this.activeFlaggedCar.x + 2;
      targetY = 10.6;
      targetZ = this.activeFlaggedCar.z;
      coneHex = Math.sin(this.simTime * 14) > 0 ? 0xf59e0b : 0xef4444;
      showLockLine = true;
      lockTargetX = this.activeFlaggedCar.x;
      lockTargetZ = this.activeFlaggedCar.z;
      this.droneEast.strobeLeft.color.setHex(coneHex);
      this.droneEast.strobeLeft.emissive.setHex(coneHex);
      this.droneEast.strobeRight.color.setHex(coneHex);
      this.droneEast.strobeRight.emissive.setHex(coneHex);
    } else if (this.droneMode === 'track_reckless' && this.activeFlaggedCar) {
      targetX = this.activeFlaggedCar.x + 3;
      targetY = 11.8;
      targetZ = this.activeFlaggedCar.z;
      coneHex = 0xef4444;
      showLockLine = true;
      lockTargetX = this.activeFlaggedCar.x;
      lockTargetZ = this.activeFlaggedCar.z;
      this.droneEast.strobeLeft.color.setHex(0xef4444);
      this.droneEast.strobeLeft.emissive.setHex(0xef4444);
      this.droneEast.strobeRight.color.setHex(0xef4444);
      this.droneEast.strobeRight.emissive.setHex(0xef4444);
    } else {
      // Continuous patrol straight along eastbound highway carriageway!
      this.droneEastPos.x += this.droneEastDir * 25 * dt;
      if (this.droneEastPos.x > 165) this.droneEastDir = -1;
      if (this.droneEastPos.x < -165) this.droneEastDir = 1;
      targetX = this.droneEastPos.x;
      targetY = 14.5 + Math.sin(this.simTime * 2.1) * 0.45;
      targetZ = LANE_Z.eastMid;
      this.droneEast.strobeLeft.color.setHex(0x22d3ee);
      this.droneEast.strobeLeft.emissive.setHex(0x06b6d4);
      this.droneEast.strobeRight.color.setHex(0x22d3ee);
      this.droneEast.strobeRight.emissive.setHex(0x06b6d4);
    }

    this.droneEastPos.x = THREE.MathUtils.lerp(this.droneEastPos.x, targetX, Math.min(1, dt * 3.5));
    this.droneEastPos.y = THREE.MathUtils.lerp(this.droneEastPos.y, targetY, Math.min(1, dt * 3.5));
    this.droneEastPos.z = THREE.MathUtils.lerp(this.droneEastPos.z, targetZ, Math.min(1, dt * 3.5));
    this.droneEast.group.position.copy(this.droneEastPos);
    this.droneEast.scanConeMat.color.setHex(coneHex);
    this.droneEast.scanConeMat.opacity = showLockLine ? 0.34 : 0.22;

    if (showLockLine) {
      this.lockLine.visible = true;
      this.lockLineMat.color.setHex(coneHex);
      const posAttr = this.lockLine.geometry.getAttribute('position') as THREE.BufferAttribute;
      posAttr.setXYZ(0, this.droneEastPos.x, this.droneEastPos.y - 0.6, this.droneEastPos.z);
      posAttr.setXYZ(1, lockTargetX, 1.3, lockTargetZ);
      posAttr.needsUpdate = true;
    } else {
      this.lockLine.visible = false;
    }

    this.droneBattery = Math.max(58, Math.min(100, 94 - Math.sin(this.simTime * 0.12) * 14));
  }

  private updatePolice(dt: number): void {
    // Flashing lightbars only when actively chasing reckless suspect
    const active = this.policeStatus === 'chasing' || this.policeStatus === 'intercepted';
    if (this.policeRig.redBeaconMat && this.policeRig.blueBeaconMat) {
      const flash = Math.sin(this.simTime * 16) > 0;
      this.policeRig.redBeaconMat.emissiveIntensity = active ? (flash ? 2.8 : 0.2) : 0.1;
      this.policeRig.blueBeaconMat.emissiveIntensity = active ? (flash ? 0.2 : 2.8) : 0.1;
    }

    if (this.policeStatus === 'standby') {
      // Parked cleanly inside the Emergency Hub bay!
      this.policeRig.group.position.set(HUB_BAY_POLICE.x, 0.08, HUB_BAY_POLICE.z);
      this.policeRig.group.rotation.y = Math.PI;
      return;
    }

    if (this.policeStatus === 'chasing' && this.activeFlaggedCar) {
      const dx = this.activeFlaggedCar.x - this.policeX - 8;
      this.policeSpeedMs = dx > 0 ? 34 : 20;
      this.policeX += Math.sign(dx || 1) * Math.min(Math.abs(dx), this.policeSpeedMs * dt);
      this.policeZ = THREE.MathUtils.lerp(this.policeZ, this.activeFlaggedCar.z, Math.min(1, dt * 3));
      this.policeYaw = 0;

      if (Math.abs(dx) < 3.5) {
        this.policeStatus = 'intercepted';
        this.interceptHoldTimer = 3.8;
        const ticket = this.violations.find((v) => v.id === this.activeViolationId);
        if (ticket) ticket.status = 'تم الاستيقاف';
        this.setBanner('info', `تم استيقاف المركبة المطلوبة (${this.activeFlaggedCar.plate}) بواسطة دورية الشرطة.`, 5);
        this.emitTelemetry(true);
      }
    } else if (this.policeStatus === 'intercepted') {
      this.interceptHoldTimer -= dt;
      if (this.interceptHoldTimer <= 0) {
        this.clearPoliceChase();
      }
    }

    this.policeRig.group.position.set(this.policeX, 0.08, this.policeZ);
    this.policeRig.group.rotation.y = this.policeYaw;
    for (const w of this.policeRig.wheels) w.rotation.z -= this.policeSpeedMs * dt * 1.9;
  }

  private updateAccident(dt: number): void {
    const active = this.accidentStatus !== 'none';
    const flash = Math.sin(this.simTime * 15) > 0;

    for (const rig of [this.ambulanceRig, this.rescueRig]) {
      if (rig.redBeaconMat && rig.blueBeaconMat) {
        rig.redBeaconMat.emissiveIntensity = active ? (flash ? 2.8 : 0.25) : 0.1;
        rig.blueBeaconMat.emissiveIntensity = active ? (flash ? 0.25 : 2.8) : 0.1;
      }
    }

    if (!active) return;

    // Pulse emergency lane strip & safe-zone diversion ribbon
    const activeStrip = this.accidentUsesBrtLane ? this.brtEmergencyStrip : this.rescueLaneStrip;
    (activeStrip.material as THREE.MeshBasicMaterial).opacity =
      0.28 + Math.sin(this.simTime * 6.5) * 0.14;
    (this.safeRedirectStrip.material as THREE.MeshBasicMaterial).opacity =
      0.2 + Math.sin(this.simTime * 5.2 + 1.0) * 0.12;

    if (this.accidentUsesBrtLane) {
      this.brtAlertBeaconMat.emissiveIntensity = 1.0 + Math.sin(this.simTime * 8) * 0.8;
    }

    // Move Ambulance & Fire/Rescue along chosen corridor (BRT lane OR standard rescue lane!)
    const targetLaneZ = this.accidentUsesBrtLane ? LANE_Z.brtEast : LANE_Z.eastFast;
    const ambStopX = this.accidentX - 10;
    const resStopX = this.accidentX - 24;

    if (this.ambulanceX < ambStopX) {
      this.ambulanceX = Math.min(ambStopX, this.ambulanceX + this.ambulanceSpeedMs * dt);
      this.ambulanceZ = THREE.MathUtils.lerp(this.ambulanceZ, targetLaneZ, Math.min(1, dt * 4));
      for (const w of this.ambulanceRig.wheels) w.rotation.z -= this.ambulanceSpeedMs * dt * 1.8;
    } else if (this.accidentStatus !== 'secured') {
      this.accidentStatus = 'secured';
      for (const al of this.emergencyAlerts) {
        if (al.agency === 'الإسعاف') al.status = 'وصلت للموقع';
      }
      this.emitTelemetry(true);
    }

    if (this.rescueX < resStopX) {
      this.rescueX = Math.min(resStopX, this.rescueX + this.rescueSpeedMs * dt);
      this.rescueZ = THREE.MathUtils.lerp(this.rescueZ, targetLaneZ, Math.min(1, dt * 4));
      for (const w of this.rescueRig.wheels) w.rotation.z -= this.rescueSpeedMs * dt * 1.5;
    } else {
      for (const al of this.emergencyAlerts) {
        if (al.agency === 'الدفاع المدني') al.status = 'وصلت للموقع';
      }
    }

    this.ambulanceRig.group.position.set(this.ambulanceX, 0.08, this.ambulanceZ);
    this.ambulanceRig.group.rotation.y = this.ambulanceYaw;
    this.rescueRig.group.position.set(this.rescueX, 0.08, this.rescueZ);
    this.rescueRig.group.rotation.y = this.rescueYaw;

    // Rising smoke plume above crash vehicles
    for (const p of this.smokePuffs) {
      p.age += dt;
      if (p.age >= p.life) p.age = 0;
      const t = p.age / p.life;
      p.mesh.visible = true;
      p.mesh.position.set(
        this.accidentX + p.vx * p.age,
        0.9 + p.vy * p.age,
        this.accidentZ + p.vz * p.age,
      );
      const s = 0.65 + t * 2.2;
      p.mesh.scale.set(s, s, s);
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - t) * 0.42);
    }
  }

  private updateHazmatFire(dt: number): void {
    const active = this.fireStatus !== 'none';
    if (!active) return;

    const flash = Math.sin(this.simTime * 17) > 0;
    for (const rig of [this.ambulanceRig, this.rescueRig]) {
      if (rig.redBeaconMat && rig.blueBeaconMat) {
        rig.redBeaconMat.emissiveIntensity = flash ? 3.2 : 0.2;
        rig.blueBeaconMat.emissiveIntensity = flash ? 0.2 : 3.2;
      }
    }

    // Flicker layered flames + intense warm firelight across asphalt
    for (const fl of this.hazmatFire.flames) {
      const wobble = 0.86 + Math.sin(this.simTime * fl.speed * 6.5 + fl.phase) * 0.26;
      fl.mesh.scale.set(
        0.92 + Math.sin(this.simTime * fl.speed * 4.8 + fl.phase) * 0.14,
        wobble,
        0.92 + Math.cos(this.simTime * fl.speed * 5.2 + fl.phase) * 0.14,
      );
      fl.mesh.rotation.z = Math.sin(this.simTime * fl.speed * 3.1 + fl.phase) * 0.12;
    }
    this.hazmatFire.fireLight.intensity = 22 + Math.sin(this.simTime * 11.5) * 7 + Math.sin(this.simTime * 23) * 4;
    this.hazmatFire.safeRingMat.opacity = 0.34 + Math.sin(this.simTime * 6.5) * 0.18;

    // Pulse BRT beacon in deep crimson during full road closure
    this.brtAlertBeaconMat.emissiveIntensity = 1.1 + Math.sin(this.simTime * 9) * 0.9;

    // Dispatch Civil Defense Fire Truck & Ambulance RIGHT THROUGH the closure gate to fight the fire!
    const westGateWorldX = HAZMAT_FIRE_X - 62;
    const emergencyPassing =
      (this.rescueX > westGateWorldX - 18 && this.rescueX < westGateWorldX + 12) ||
      (this.ambulanceX > westGateWorldX - 18 && this.ambulanceX < westGateWorldX + 12);

    // Temporarily lift & turn emerald the west barrier while relief vehicles pass through
    const wgMat = this.hazmatFire.westGateBarrier.material as THREE.MeshStandardMaterial;
    const targetGateY = emergencyPassing ? 4.4 : 0.6;
    this.hazmatFire.westGateBarrier.position.y = THREE.MathUtils.lerp(
      this.hazmatFire.westGateBarrier.position.y,
      targetGateY,
      Math.min(1, dt * 6.0),
    );
    wgMat.color.setHex(emergencyPassing ? 0x10b981 : 0xef4444);
    wgMat.emissive.setHex(emergencyPassing ? 0x10b981 : 0xef4444);

    // Relief tactical stop positions RIGHT NEXT TO the burning tanker inside the cleared zone!
    const reliefFireTruckX = HAZMAT_FIRE_X - 15.5;
    const reliefAmbX = HAZMAT_FIRE_X - 27.5;

    if (this.rescueX < reliefFireTruckX) {
      this.rescueX = Math.min(reliefFireTruckX, this.rescueX + this.rescueSpeedMs * dt);
      // Stay cleanly on unobstructed BRT lane until past the closure gate, then merge directly in front of tanker!
      const resTargetZ = this.rescueX > westGateWorldX + 10 ? LANE_Z.eastMid : LANE_Z.brtEast;
      const prevZ = this.rescueZ;
      this.rescueZ = THREE.MathUtils.lerp(this.rescueZ, resTargetZ, Math.min(1, dt * 4.5));
      this.rescueYaw = Math.max(-0.24, Math.min(0.24, (this.rescueZ - prevZ) * -4.2));
      for (const w of this.rescueRig.wheels) w.rotation.z -= this.rescueSpeedMs * dt * 1.6;
      this.hazmatFire.foamJet.visible = false;
    } else {
      // Fire truck reached the fire — snap squarely facing the tank & deploy pressurized foam jet!
      this.rescueZ = THREE.MathUtils.lerp(this.rescueZ, LANE_Z.eastMid, Math.min(1, dt * 6));
      this.rescueYaw = THREE.MathUtils.lerp(this.rescueYaw, 0, Math.min(1, dt * 6));
      this.hazmatFire.foamJet.visible = true;
      const pulseJet = 0.92 + Math.sin(this.simTime * 18) * 0.1;
      this.hazmatFire.foamJet.scale.set(1, pulseJet, pulseJet);

      if (!this.rescueArrivedAnnounced) {
        this.rescueArrivedAnnounced = true;
        for (const al of this.emergencyAlerts) {
          if (al.agency === 'الحماية المدنية') al.status = 'وصلت للموقع';
        }
        this.setBanner(
          'info',
          'وصلت سيارات الإغاثة والحماية المدنية لموقع الحريق — بدء ضخ الرغوة والإخماد المباشر الآن!',
          8,
        );
        this.emitTelemetry(true);
      }

      // Gradually extinguish/contain flames as foam hits the burning fuel tanker
      this.fireExtinguishTimer += dt;
      if (this.fireExtinguishTimer >= 6.5 && this.fireStatus === 'burning') {
        this.fireStatus = 'contained';
        for (const al of this.emergencyAlerts) {
          if (al.agency === 'الحماية المدنية') al.status = 'وصلت للموقع';
          if (al.agency === 'غرفة عمليات المرور') al.status = 'تم التأمين';
        }
        this.setBanner(
          'info',
          'تمت السيطرة على حريق الصهريج بنجاح بواسطة فرق الإغاثة والحماية المدنية!',
          10,
        );
        this.emitTelemetry(true);
      }
    }

    if (this.ambulanceX < reliefAmbX) {
      this.ambulanceX = Math.min(reliefAmbX, this.ambulanceX + this.ambulanceSpeedMs * dt);
      const ambTargetZ = this.ambulanceX > westGateWorldX + 10 ? LANE_Z.eastFast : LANE_Z.brtEast;
      const prevZ = this.ambulanceZ;
      this.ambulanceZ = THREE.MathUtils.lerp(this.ambulanceZ, ambTargetZ, Math.min(1, dt * 4.5));
      this.ambulanceYaw = Math.max(-0.22, Math.min(0.22, (this.ambulanceZ - prevZ) * -4.2));
      for (const w of this.ambulanceRig.wheels) w.rotation.z -= this.ambulanceSpeedMs * dt * 1.8;
    } else {
      this.ambulanceZ = THREE.MathUtils.lerp(this.ambulanceZ, LANE_Z.eastFast, Math.min(1, dt * 6));
      this.ambulanceYaw = THREE.MathUtils.lerp(this.ambulanceYaw, 0, Math.min(1, dt * 6));
      for (const al of this.emergencyAlerts) {
        if (al.agency === 'الإسعاف') al.status = 'وصلت للموقع';
      }
    }

    // Scale flames & heat pool smoothly down once foam suppression is active
    const suppressRatio = Math.min(0.76, this.fireExtinguishTimer / 7.5);
    const flameStrength = 1 - suppressRatio;
    for (const fl of this.hazmatFire.flames) {
      const wobble = (0.86 + Math.sin(this.simTime * fl.speed * 6.5 + fl.phase) * 0.26) * flameStrength;
      fl.mesh.scale.set(
        (0.92 + Math.sin(this.simTime * fl.speed * 4.8 + fl.phase) * 0.14) * flameStrength,
        Math.max(0.18, wobble),
        (0.92 + Math.cos(this.simTime * fl.speed * 5.2 + fl.phase) * 0.14) * flameStrength,
      );
      fl.mesh.rotation.z = Math.sin(this.simTime * fl.speed * 3.1 + fl.phase) * 0.12;
    }
    this.hazmatFire.fireLight.intensity =
      (22 + Math.sin(this.simTime * 11.5) * 7 + Math.sin(this.simTime * 23) * 4) * flameStrength;
    this.hazmatFire.heatPoolMat.opacity = 0.34 * flameStrength;
    this.hazmatFire.safeRingMat.opacity = (0.34 + Math.sin(this.simTime * 6.5) * 0.18) * (this.fireStatus === 'contained' ? 0.55 : 1);

    // Pulse BRT beacon in deep crimson while burning, amber/emerald when contained
    if (this.fireStatus === 'contained') {
      this.brtAlertBeaconMat.color.setHex(0x10b981);
      this.brtAlertBeaconMat.emissive.setHex(0x10b981);
      this.brtAlertBeaconMat.emissiveIntensity = 0.9;
    } else {
      this.brtAlertBeaconMat.emissiveIntensity = 1.1 + Math.sin(this.simTime * 9) * 0.9;
    }

    this.ambulanceRig.group.position.set(this.ambulanceX, 0.08, this.ambulanceZ);
    this.ambulanceRig.group.rotation.y = this.ambulanceYaw;
    this.rescueRig.group.position.set(this.rescueX, 0.08, this.rescueZ);
    this.rescueRig.group.rotation.y = this.rescueYaw;

    // Billowing tall dark oily smoke turning lighter steam-grey as foam extinguishes the fire!
    for (let i = 0; i < this.fireSmokePuffs.length; i++) {
      const p = this.fireSmokePuffs[i];
      p.age += dt;
      if (p.age >= p.life) p.age = 0;
      const t = p.age / p.life;
      p.mesh.visible = true;
      p.mesh.position.set(
        HAZMAT_FIRE_X - 1.5 + p.vx * p.age * 1.6,
        3.2 + p.vy * p.age * 1.15,
        LANE_Z.eastMid + p.vz * p.age,
      );
      const s = (0.85 + t * 3.1) * (this.fireStatus === 'contained' ? 0.72 : 1);
      p.mesh.scale.set(s, s * 0.9, s);
      const sMat = p.mesh.material as THREE.MeshBasicMaterial;
      if (this.fireExtinguishTimer > 2.5) {
        sMat.color.setHex(i % 2 === 0 ? 0xcbd5e1 : 0x94a3b8);
      } else {
        sMat.color.setHex(i % 3 === 0 ? 0x111827 : i % 3 === 1 ? 0x1f2937 : 0x374151);
      }
      sMat.opacity = Math.max(0, (1 - t) * (this.fireStatus === 'contained' ? 0.36 : 0.62));
    }
  }

  private updateMaintenanceWorkZone(dt: number): void {
    if (!this.maintenanceActive) return;
    // Animate sequential chevron arrow board lights
    const step = Math.floor(this.simTime * 3.5) % 3;
    this.workZoneRig.arrowMats.forEach((m, i) => {
      m.emissiveIntensity = i === step ? 2.6 : 0.35;
    });
    // Subtle natural movement for maintenance workers
    this.workZoneRig.workers.forEach((w, idx) => {
      w.rotation.y = Math.sin(this.simTime * 1.1 + idx * 1.8) * 0.35;
    });
    void dt;
  }

  private updateCamera(dt: number): void {
    if (this.filmMode) {
      this.filmAngle += dt * 0.14;
      if (this.fireStatus !== 'none') {
        const radius = 92;
        const fx = HAZMAT_FIRE_X - 16 + Math.cos(this.filmAngle) * radius;
        const fz = LANE_Z.eastMid + Math.abs(Math.sin(this.filmAngle)) * 68 + 20;
        const fy = 18 + Math.sin(this.filmAngle * 2.0) * 6;
        _tmpPos.set(fx, fy, fz);
        _tmpTarget.set(HAZMAT_FIRE_X - 8, 4.5, LANE_Z.eastMid - 6);
      } else {
        const rx = Math.sin(this.filmAngle) * 112;
        const rz = 76 + Math.cos(this.filmAngle * 0.7) * 44;
        const ry = 24 + Math.sin(this.filmAngle * 1.3) * 11;
        _tmpPos.set(rx, ry, rz);
        _tmpTarget.set(-14 + Math.sin(this.filmAngle * 0.5) * 28, 4.8, -28);
      }
      this.camera.position.lerp(_tmpPos, Math.min(1, dt * 1.8));
      this.controls.target.lerp(_tmpTarget, Math.min(1, dt * 2.2));
      this.controls.update();
      return;
    }

    if (this.cameraTransitionActive) {
      switch (this.activeCamera) {
        case 'overview':
          _tmpPos.set(28, 30, 108);
          _tmpTarget.set(-14, 5.8, -26.0);
          break;
        case 'brt_bridge':
          _tmpPos.set(24, 17, 54);
          _tmpTarget.set(0, 4.5, 0);
          break;
        case 'train_wind':
          _tmpPos.set(20, 21, -82);
          _tmpTarget.set(-16, 3.0, -45);
          break;
        case 'emergency_hub':
          _tmpPos.set(-68, 22, 74);
          _tmpTarget.set(EMERGENCY_HUB_X, 2.5, EMERGENCY_HUB_Z - 3);
          break;
        case 'maintenance':
          _tmpPos.set(54, 15, 36);
          _tmpTarget.set(MAINTENANCE_ZONE_X, 4.2, 14.5);
          break;
        case 'solar':
          _tmpPos.set(-54, 13, -3.5);
          _tmpTarget.set(-66, 3.8, -23.6);
          break;
        case 'drone':
          _tmpPos.set(this.droneEastPos.x - 22, this.droneEastPos.y + 8, this.droneEastPos.z + 24);
          _tmpTarget.copy(this.droneEastPos);
          break;
        case 'accident':
          _tmpPos.set(this.accidentX - 38, 22, 46);
          _tmpTarget.set(this.accidentX - 8, 2.5, this.accidentUsesBrtLane ? LANE_Z.brtEast : this.accidentZ);
          break;
        case 'hazmat_fire':
          _tmpPos.set(HAZMAT_FIRE_X - 42, 16, 48);
          _tmpTarget.set(HAZMAT_FIRE_X - 10, 4.2, 8);
          break;
      }

      const alpha = this.isSoftwareGl ? 0.55 : Math.min(1, dt * 6.5);
      this.camera.position.lerp(_tmpPos, alpha);
      this.controls.target.lerp(_tmpTarget, alpha);
      if (
        this.camera.position.distanceTo(_tmpPos) < 0.35 &&
        this.controls.target.distanceTo(_tmpTarget) < 0.35
      ) {
        this.cameraTransitionActive = false;
      }
    }

    if (this.cameraShakeTrauma > 0) {
      const mag = this.cameraShakeTrauma * 0.45;
      this.camera.position.x += (Math.random() - 0.5) * mag;
      this.camera.position.y += (Math.random() - 0.5) * mag;
      this.cameraShakeTrauma = Math.max(0, this.cameraShakeTrauma - dt * 1.4);
    }

    this.controls.update();
  }

  private emitTelemetry(force: boolean): void {
    if (!force && this.simTime - this.lastTelemetryEmit < 0.14) return;
    this.lastTelemetryEmit = this.simTime;

    if (this.lastBanner && this.simTime > this.bannerExpiry) {
      this.lastBanner = null;
    }

    const sun = computeSunState(this.timeOfDay);
    const tracker = computeSolarTracker(sun);
    const evChargingCount = 2;
    const evLoadKw = evChargingCount * 11.5;

    const grid = computeEnergyGridState({
      solarStationsKw: Math.round(tracker.outputPerStationKw * HIGHWAY_STATIONS.length * 10) / 10,
      bridgeSolarKw: tracker.bridgeOutputKw,
      windTotalKw: this.windTotalKw,
      streetLightLevel: sun.streetLightLevel,
      evLoadKw,
    });

    const maintenanceSchedule: MaintenanceScheduleItem[] = DEFAULT_MAINTENANCE_SCHEDULE.map(
      (item, idx) => ({
        ...item,
        activeNow: idx === 0 && this.maintenanceActive,
      }),
    );

    let accidentStatusLabel = 'الدائري سالك';
    if (this.fireStatus !== 'none') {
      accidentStatusLabel = 'إغلاق كامل: حريق مواد مشتعلة';
    } else if (this.accidentStatus !== 'none') {
      accidentStatusLabel = this.accidentUsesBrtLane
        ? 'طوارئ: مسار BRT وتوجيه آمن'
        : this.accidentStatus === 'secured'
          ? 'تم تأمين الحادثة'
          : 'توجيه آمن + حارة إنقاذ';
    }

    const fireStatusLabel =
      this.fireStatus === 'burning'
        ? 'حريق صهريج مواد مشتعلة — إغلاق كامل'
        : this.fireStatus === 'contained'
          ? 'تمت السيطرة على الحريق'
          : 'لا يوجد';

    const snapshot: SimulationTelemetry = {
      timeOfDay: this.timeOfDay,
      timeFormatted: formatTimeOfDay(this.timeOfDay),
      sunElevationDeg: Math.round(sun.elevationDeg),
      trackerTiltDeg: tracker.tiltDeg,
      trackerYawDeg: Math.round((tracker.yawRad * 180) / Math.PI),
      isTrackingSun: tracker.isTracking,
      streetLightsOn: sun.streetLightLevel > 0.25,
      solarTotalKw: grid.solarTotalKw,
      solarStationKw: tracker.outputPerStationKw,
      bridgeSolarKw: tracker.bridgeOutputKw,
      windTotalKw: grid.windTotalKw,
      windAvgRpm: this.windAvgRpm,
      lightingLoadKw: grid.lightingLoadKw,
      evChargingCount,
      evLoadKw,
      netGridKw: grid.netGridKw,
      gridFeedStatus: grid.gridFeedStatus,
      speedLimitKmh: this.speedLimitKmh,
      droneMode: this.droneMode,
      droneModeLabel: getDroneModeLabel(this.droneMode),
      droneBatteryPct: Math.round(this.droneBattery),
      droneKmPosition: sceneXToKm(this.droneEastPos.x),
      droneWarningActive: this.droneWarningTimer > 0 || this.fireStatus !== 'none',
      policeStatus: this.policeStatus,
      policeStatusLabel: getPoliceStatusLabel(this.policeStatus),
      accidentStatus: this.accidentStatus,
      accidentStatusLabel,
      accidentUsesBrtLane: this.accidentUsesBrtLane,
      congestionMode: this.congestionMode,
      rescueLaneOpen: this.accidentStatus !== 'none',
      safeRedirectActive: this.accidentStatus !== 'none',
      fireStatus: this.fireStatus,
      fireStatusLabel,
      roadClosed: this.fireStatus !== 'none',
      filmMode: this.filmMode,
      brtStatusLabel: this.fireStatus !== 'none'
        ? 'متوقف خلف حرم الأمان'
        : this.accidentUsesBrtLane
          ? 'تنسيق طوارئ مفتوح'
          : 'تشغيل منتظم',
      trainStatusLabel: 'قطاران رايح جاى نشطان',
      maintenanceActive: this.maintenanceActive,
      maintenanceSchedule,
      totalViolations: this.violations.length,
      activeCarsCount: this.cars.length,
      violations: [...this.violations],
      emergencyAlerts: [...this.emergencyAlerts],
      lastBanner: this.lastBanner,
    };

    // Expose live test attributes for automated verification
    document.body.dataset.pvKw = String(grid.solarTotalKw);
    document.body.dataset.windKw = String(grid.windTotalKw);
    document.body.dataset.netGridKw = String(grid.netGridKw);
    document.body.dataset.droneMode = this.droneMode;
    document.body.dataset.policeStatus = this.policeStatus;
    document.body.dataset.brtEmergency = this.accidentUsesBrtLane ? '1' : '0';
    document.body.dataset.maintActive = this.maintenanceActive ? '1' : '0';
    document.body.dataset.accidentStatus = this.accidentStatus;
    document.body.dataset.fireStatus = this.fireStatus;
    document.body.dataset.roadClosed = this.fireStatus !== 'none' ? '1' : '0';
    document.body.dataset.filmMode = this.filmMode ? '1' : '0';
    document.body.dataset.safeRedirect = this.accidentStatus !== 'none' ? '1' : '0';
    document.body.dataset.violationCount = String(this.violations.length);

    this.callbacks.onTelemetry(snapshot);
  }

  private handleResize(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.removeEventListener('resize', this.onResizeBound);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLostBound);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.onContextRestoredBound);
    this.controls.dispose();
    this.disposables.forEach((d) => d.dispose());
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
    void findNearestStation;
  }
}
