import trainingStationImg from 'assets/trainingStation.png';
import lexiconBeltImg from 'assets/lexiconBelt.png';
import nebulaImg from 'assets/nebula.png';
import symbolsImg from 'assets/symbols.png';
import coreImg from 'assets/core.png';

import spaceProbeImg from 'assets/spaceProbe.png';
import planet1Img from 'assets/planet1.png';
import planet2Img from 'assets/planet2.png';
import spaceStationImg from 'assets/spaceStation.png';
import asteroid2Img from 'assets/asteroid2.png';
import asteroidsImg from 'assets/asteroids.png';
import asteroidImg from 'assets/asteroid.png';
import nebula1Img from 'assets/nebula1.png';
import nebulaCrescentImg from 'assets/nebulaCrescent.png';
import nebulaRingedVortexImg from 'assets/nebulaRingedVortex.png';
import nebulaStarburstImg from 'assets/nebulaStarburst.png';
import nebulaTwinCometsImg from 'assets/nebulaTwinComets.png';
import crystal1Img from 'assets/crystal1.png';
import cipherMonolithImg from 'assets/cipherMonolith.png';
import cipherOrbImg from 'assets/cipherOrb.png';
import cipherRingImg from 'assets/cipherRing.png';
import cipherTriangleImg from 'assets/cipherTriangle.png';
import galacticCoreCrystalImg from 'assets/galacticCoreCrystal.png';
import galacticCoreReactorImg from 'assets/galacticCoreReactor.png';
import galacticCoreSentinelImg from 'assets/galacticCoreSentinel.png';
import galacticCoreSingularityImg from 'assets/galacticCoreSingularity.png';

const ALL_LETTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const ALL_NUMBERS = "1234567890".split("");
const ALL_SYMBOLS = "`~!@#$%^&*()-_=+[]{};:,.<>/?\\|".split("");

const LEVEL_ONE_WORDS = {
  easy: [
    "Wake", "Suit", "Boot", "Dock", "Map", "Scan", "Keys", "Type",
    "Aim", "Beam", "Gate", "Lift", "Turn", "Test", "Pass", "Ship",
    "Crew", "Wave", "Clear", "Launch", "Stars", "Roam", "Land", "Home",
    "Fuel", "Check", "Comms", "Ready", "Strap", "Start", "Glow", "Route",
    "Rise", "Cloud", "Moon", "Orbit", "Guide", "North", "Final", "Away"
  ],
  medium: [
    "Cadet", "Report", "Locker", "Helmet", "Gloves", "Console",
    "Systems", "Online", "Radar", "Calibrate", "Keyboard", "Practice",
    "Targets", "Approach", "Engines", "Ignite", "Release", "Clamps",
    "Thrusters", "Steady", "Runway", "Clearance", "Granted", "Launch",
    "Ascending", "Orbit", "Achieved", "Course", "Locked", "Proceed",
    "Mission", "Control", "Confirms", "Corridor", "Opening", "Autopilot",
    "Engaged", "Solar", "Panels", "Deploy", "Cabin", "Pressure", "Nominal",
    "Beacon", "Acquired", "Flightpath", "Stable", "Destination", "Marked",
    "Adventure"
  ],
  hard: [
    "Orientation", "Pressurize", "Diagnostics", "Navigation", "Calibrate",
    "Telemetry", "Synchronize", "Coordinates", "Trajectory", "Simulation",
    "Obstacles", "Intercept", "Precision", "Frequency", "Override",
    "Emergency", "Procedure", "Stabilize", "Propulsion", "Combustion",
    "Separation", "Atmosphere", "Stratosphere", "Microgravity",
    "Rendezvous", "Approaching", "Alignment", "Successful",
    "Authorization", "Departure", "Countdown", "Liftoff", "Orbital",
    "Insertion", "MissionReady", "Godspeed", "MissionControl",
    "Acknowledges", "LaunchVehicle", "ClearsTheTower", "RollProgram",
    "Initiated", "GuidanceComputer", "VerifiesHeading", "MaxDynamicPressure",
    "VehicleStable", "MainEngineCutoff", "StageDeployment", "UpperStageIgnition",
    "PayloadSecure", "TrackingStation", "ConfirmsSignal", "SolarArrays",
    "Unfolding", "PowerSystems", "FullyOperational", "OrbitalManeuver",
    "BurnComplete", "GroundNetwork", "TransfersControl", "DeepSpaceChannel",
    "NavigationSolution", "Uploaded", "CrewReports",
    "AllSystemsGreen", "DestinationVector", "Confirmed", "ExplorationPhase",
    "NowBeginning", "BeyondTheHorizon", "JourneyContinues", "SafeTravels"
  ]
};

const LEVEL_TWO_WORDS = {
  easy: [
    "Out", "Far", "Belt", "Rock", "Dust", "Scan", "Left", "Right",
    "Dip", "Rise", "Turn", "Drift", "Comet", "Trail", "Gap", "Dash",
    "Safe", "Clear", "Moon", "Glow", "Exit", "Calm", "Stars", "Home",
    "Stone", "Field", "Watch", "Veer", "Brake", "Slide", "Flash", "Tail",
    "Wide", "Past", "Edge", "Free", "Blue", "Void", "Path", "Next"
  ],
  medium: [
    "Depart", "Outpost", "Asteroid", "Belt", "Ahead", "Scanner",
    "Tracking", "Cluster", "Closing", "Portside", "Correct", "Course",
    "Narrow", "Passage", "Meteor", "Crossing", "Evasive", "Thrusters",
    "Burning", "Fragments", "Spinning", "Shields", "Holding", "Largest",
    "Cleared", "Debris", "Fading", "Waypoint", "Reached", "Onward",
    "Sensors", "Detect", "Secondary", "Formation", "Converging", "Banking",
    "Hard", "Thruster", "Burst", "Executed", "Collision", "Avoided",
    "Survey", "Beacon", "Emerges", "Beyond", "TheBelt", "CourseSet",
    "OpenSpace", "Freedom"
  ],
  hard: [
    "Expedition", "Approaches", "AsteroidBelt", "LongRangeScan",
    "Trajectory", "Calculations", "Fragmentation", "Increasing",
    "Gravitational", "Distortion", "MicroMeteors", "Converging",
    "StarboardRoll", "Counterthrust", "VelocityShift", "CollisionPath",
    "Recalculate", "ThreadTheGap", "OuterHull", "Deflection", "FieldStable",
    "Rotational", "Momentum", "Slingshot", "Periapsis", "Navigation",
    "Correction", "DenseCluster", "FinalPassage", "Emerging", "Instruments",
    "Nominal", "Constellation", "Visible", "TransitComplete", "DeepSpace",
    "ProximityAlarm", "DetectsMovement", "DormantFragments", "NowAccelerating",
    "ElectrostaticCharge", "RipplesAcrossHull", "AdaptiveShields",
    "RedistributePower", "LateralThrusters", "FireInSequence", "VectorChanges",
    "NarrowlyPassing", "IronRichBoulder", "CarbonaceousCloud",
    "ObscuresSensors", "InertialGuidance", "MaintainsBearing", "RadarReturns",
    "ConfirmClearance", "GravitationalWake", "PullsStarboard", "CompensatingBurn",
    "RestoresCourse", "AftCamera", "ShowsDebris", "RecedingSlowly",
    "ForwardScanner", "FindsNoThreats", "CrewRelaxes", "EnginesCruise",
    "UnchartedSector", "OpensAhead", "BeltCrossing", "LoggedSuccessful",
    "NextWaypoint", "AwaitingDiscovery", "PioneerSignal", "ChartsTheVoid",
    "DustCloudSettles", "EnginesAnswer", "ClearLaneAhead", "BeaconConfirmed",
    "OuterBeltBehind", "ExpeditionContinues"
  ]
};

const LEVEL_THREE_WORDS = {
  easy: [
    "12", "34", "56", "78", "90", "21", "43", "65", "87", "09",
    "111", "246", "357", "480", "592", "135", "864", "707", "818",
    "929", "314", "625", "836", "947", "101", "202", "303", "404",
    "505", "606", "717", "828", "939", "159", "260", "371", "482",
    "593", "604", "715"
  ],
  medium: [
    "102", "284", "396", "450", "573", "618", "729", "840", "951",
    "163", "2048", "3175", "4260", "5381", "6492", "7503", "8614",
    "9725", "1836", "2947", "4059", "5168", "6270", "7382", "8493",
    "9504", "1123", "3345", "5567", "7789", "1212", "2323", "3434",
    "4545", "5656", "6767", "7878", "8989", "9090", "1470", "2581",
    "3692", "4703", "5814", "6925", "7036", "8147", "9258", "1369",
    "2470", "3581", "4692"
  ],
  hard: [
    "1205", "3487", "9062", "5714", "2389", "7603", "4158", "8926",
    "10473", "26590", "38146", "50728", "61935", "74280", "85617",
    "93042", "123456", "654321", "101010", "246802", "975310", "314159",
    "271828", "161803", "404404", "808808", "990099", "135790", "864209",
    "112358", "223606", "447212", "894424", "700007", "580085", "963369",
    "142857", "285714", "428571", "571428", "714285", "857142", "123123",
    "234234", "345345", "456456", "567567", "678678", "789789", "890890",
    "147258", "258369", "369147", "741852", "852963", "963741", "102938",
    "564738", "192837", "465738", "918273", "645372", "314265", "271605",
    "161290", "505050", "606060", "707070", "818181", "929292", "120120",
    "240240", "330330", "440440", "550550", "660660", "770770",
    "880880", "990990", "135531", "246642", "357753", "468864", "579975"
  ]
};

const LEVEL_FOUR_WORDS = {
  easy: [
    "Hi!", "Ping?", "Code#", "Open[", "Read]", "Line_", "Mark*", "Find@",
    "Key$", "Turn+", "Match=", "Link&", "Path/", "Send>", "Wait...",
    "Reply<", "Lock{", "Proof}", "Clear!", "Beam^", "Gate%", "Done#",
    "Safe+", "Home~", "Tap!", "Ask?", "Note:", "Star*", "Wave^", "Tune=",
    "Loop{}", "Pair[]", "Look<", "Go>", "Bit&", "Dash_", "Ring@", "Cast%",
    "Link+", "End."
  ],
  medium: [
    "Signal?", "Origin@", "Unknown#", "Pattern*", "Repeat+", "Capture=",
    "Buffer[]", "Compare<>", "Symbols!", "Shift^", "Cipher$", "Fragment%",
    "Assemble&", "Sequence_", "Meaning?", "Message:", "Warning!",
    "Core@Risk", "Route#Open", "Answer=Yes", "Encode{}", "Transmit>",
    "Await...", "Reply<OK", "Handshake+", "Channel|", "Stable~", "Beacon^",
    "Located!", "Proceed>", "Packet#Two", "Header[OK]", "Payload{Safe}",
    "Parity=Even", "Timing+Set", "Carrier^Up", "Noise%Low", "Filter*On",
    "Decode:Next", "Symbol@Map", "Key$Found", "Branch|Left", "Merge&Right",
    "Output>Ready", "Input<Clear", "Archive_One", "Record...Saved",
    "Link~Secure", "Signal+Return", "Continue!"
  ],
  hard: [
    "Interstellar?", "Encrypted@Source", "Frequency#Shift", "Symbolic*Matrix",
    "Recursive+Pattern", "Checksum=Valid", "Brackets[Nested]",
    "Vectors<Aligned>", "Cipher{Rotating}", "Protocol_Variant",
    "Amplitude^Rising", "Carrier%Locked", "Decode&Assemble", "Fragment/Order",
    "Message:Incoming", "Warning!Anomaly", "Coordinates@Core",
    "Gateway#Dormant", "Access$Restricted", "Override+Pending",
    "Authorization=Key", "Sequence{Prime}", "Resonance[Match]",
    "Channel<Open>", "Transmit_Burst", "Awaiting...Reply", "Handshake&Confirm",
    "Archive/Recovered", "Translation:Complete", "Origin@Ancient",
    "Intent#Peaceful", "Route+Revealed", "Beacon^Activated", "Portal%Stable",
    "Signal!Clear", "Proceed>Core", "Secondary@Transmission",
    "Modulation#Detected", "PhaseShift+Measured", "Spectral_Bands",
    "Contain{Coordinates}", "Nested[Instructions]", "Operator<Unknown>",
    "Response>Requested", "Challenge!Issued", "Identity?Verified",
    "Access$Temporarily", "Granted=Limited", "Memory&Fragmented",
    "Restore/Sequence", "Checksum%Repaired", "Archive^Expanding",
    "Lexicon*Loaded", "Syntax:Interpreted", "Context@Resolved",
    "Navigation#Encoded", "Starmap+Assembled", "Destination=Hidden",
    "Clue{OneOfThree}", "Relay[Reactivated]", "Network<Awakening>",
    "Broadcast>Repeating", "Civilization!Listening", "Reply?Carefully",
    "Greeting$Composed", "Translation_Reviewed", "Transmit&Confirm",
    "Silence...Waiting", "Return@Signal", "Contact#Established",
    "Dialogue+Begins", "Voyage>Continues"
  ]
};

const LEVEL_FIVE_WORDS = {
  easy: [
    "Core1", "Near!", "Scan2", "Heat^", "Slow3", "Hold#", "Turn4", "Align+",
    "Beam5", "Pulse*", "Shield6", "Steady=", "Enter7", "Light@", "Deep8",
    "Spark%", "Lock9", "Balance&", "Calm0", "Rise>", "Clear?", "Exit<",
    "Stars~", "Home!", "Dive1", "Glow2", "Ring3", "Spin4", "Cool5", "Safe6",
    "Drift7", "Arc8", "Wake9", "Turn0", "Blue#", "Far+", "Path=", "Nova?",
    "Rest~", "Done!"
  ],
  medium: [
    "CoreAhead", "Gravity+", "Rising^", "Reactor#", "Awakened!", "Crystal@",
    "Resonates*", "Sentinel?", "Watching_", "HoldCourse", "Match=Pulse",
    "Shield[On]", "Vector<In>", "Dive/Deep", "Heat%High", "Power+Flow",
    "Balance&", "Orbit#Tight", "Signal@Peak", "Stabilize!", "Energy=Set",
    "Release>", "Slingshot^", "Clearance+", "Accelerate!", "CoreBehind",
    "Systems_OK", "StarsAhead", "RouteHome", "MissionDone", "CoolingCycle",
    "BeginsNow", "OuterRing", "FallsAway", "GravityNormal", "CabinLights",
    "ReturnSoft", "BeaconHome", "SignalStrong", "FleetReplies", "DockReady",
    "LandingPath", "Uploaded", "CrewCheers", "LogComplete", "EngineRest",
    "NightSide", "GlowsBelow", "JourneySaved", "NextMission"
  ],
  hard: [
    "GalacticCore@", "EventHorizon?", "GravityWell++", "Reactor#Critical",
    "CrystalResonance", "Sentinel_Online", "QuantumFlux^", "MagneticField%",
    "Trajectory<In>", "ShieldArray[Max]", "Vector/Descending",
    "Temperature!Rising", "Containment=Weak", "Synchronize&Pulse",
    "CounterRotate*Now", "Stabilizer+Engage", "EnergyFlow{Balanced}",
    "Singularity@Center", "Telemetry#Breaking", "ManualOverride!",
    "Frequency=Matched", "Containment+Holding", "Extract>Coordinates",
    "Archive[Unlocked]", "AncientSignal?", "Course<Outbound>",
    "Reactor%Cooling", "Gravity_Assist", "Velocity++", "HorizonBehind",
    "Navigation=Restored", "CrewStatus:Safe", "HomeVector@Set",
    "Stars#Returning", "Mission+Complete", "KeyQuest!", "CoreTelemetryStable",
    "ResidualRadiation", "FallsWithinLimits", "ShieldArrayCycling",
    "HeatSinksDeploy", "QuantumEchoFades", "RecoveredArchives",
    "RevealStarRoutes", "AncientNavigators", "OnceMappedHere", "OutboundVector",
    "ClearsTheWell", "ConventionalDrive", "ReturnsOnline", "LongRangeComms",
    "ContactTheFleet", "MissionControlReplies", "CelebrationQueued",
    "ScientificPayload", "TransmitsFindings", "CrystalSampleSecure",
    "SentinelDataStored", "ReactorLessonsLogged", "CrewDebriefReady",
    "AutopilotPlots", "GentleReturnArc", "FamiliarPlanets",
    "AppearOnScanner", "OrbitalStation", "OpensDockingBay", "ApproachLights",
    "GuideTheVessel", "FinalBurnComplete", "LandingGearReady",
    "ExplorersReturn", "NewQuestAwaits", "ReturnTelemetry", "ConfirmsSafeTransit",
    "FleetBeaconAnswers", "ExpeditionRecord", "StoredForTheAcademy",
    "NextCrewPreparing", "CorePassageMapped", "FrontierNowOpen"
  ]
};

const LEVEL_FOUR_SURGE_WORDS = {
  easy: [
    "Surge!", "Core#", "Flash@", "Lock[]", "Brace{}", "Shift^", "Pulse+",
    "Trace?", "Decode!", "Relay>", "Reply<<", "Link|", "Clear."
  ],
  medium: [
    "SurgeIncoming!", "Cipher@Peak", "Symbols#Flood", "Pattern*Quick",
    "Channel+Hot", "Decode=Now", "Brace{Fast}", "Vector[Shift]",
    "Signal<Close>", "Reply>Urgent", "Carrier^High", "Noise%Rising",
    "Filter&Hold", "Packet/Final", "Core:Answer", "Access$Open", "Contact!"
  ],
  hard: [
    "CORE_SURGE!INCOMING", "SymbolStorm@Maximum", "CipherGrid#Overload",
    "Recursive*Burst", "Decode+Accelerate", "Checksum=Holding",
    "Brackets[Resonate]", "Vectors<Converge>", "Protocol{Final}",
    "Carrier_Wave_Rising", "Amplitude^AtPeak", "Signal%Saturating",
    "Fragments&Aligning", "Message/Unfolding", "Warning:CoreAwake",
    "Coordinates@Resolved", "Gateway#Opening", "Access$Authorized",
    "Override+Accepted", "Sequence=Complete", "Resonance{Locked}",
    "Channel[Stable]", "Transmit<Answer>", "Archive_Illuminated",
    "Contact!Established", "Civilization?Responds", "Dialogue>Begins"
  ]
};

const LEVEL_FIVE_SURGE_WORDS = {
  easy: [
    "Surge!", "Core++", "Heat#", "Hold!", "Dive>", "Align=", "Pulse^",
    "Shield+", "Spin*", "Break<", "Rise@", "Clear!", "Home~"
  ],
  medium: [
    "CoreSurge!", "Gravity+Peak", "Reactor#Flare", "Crystal@Bright",
    "Sentinel_Awake", "HoldCourse!", "Shield[Max]", "Vector<Core>",
    "Dive/Now", "Heat%Critical", "Power+Balance", "Orbit&Tight",
    "Signal@Zenith", "StabilizeNow!", "Release>Fast", "HorizonClear",
    "CoreConquered"
  ],
  hard: [
    "CORE_SURGE!FINAL_PHASE", "EventHorizon@Maximum", "GravityWell++Deep",
    "Reactor#Overdrive", "CrystalResonance^Peak", "Sentinel_Array_Active",
    "QuantumFlux%Rising", "MagneticField[Locked]", "Trajectory<Commit>",
    "ShieldArray{Maximum}", "Vector/IntoTheCore", "Temperature!Critical",
    "Containment=Straining", "Synchronize&PulseNow", "CounterRotate*Hard",
    "Stabilizer+FullBurn", "EnergyFlow{Locked}", "Singularity@Aligned",
    "Telemetry#Fragmenting", "ManualOverride!Accepted", "Frequency=Perfect",
    "Containment+Restored", "Extract>FinalKey", "Archive[Opening]",
    "Course<BreakFree>", "HorizonBehindUs", "KEY_QUEST!COMPLETE"
  ]
};

const ALL_CHARACTERS = [
  ...ALL_LETTERS,
  ...ALL_NUMBERS,
  ...ALL_SYMBOLS
];

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface LevelWords {
  easy: string[];
  medium: string[];
  hard: string[];
}

export interface SurgeConfig {
  startsAtRemainingSeconds: number;
  warningSeconds: number;
  scoreMultiplier: number;
  spawnIntervalMultiplier: Record<Difficulty, number>;
  words: LevelWords;
}

export type LevelTheme = 'training' | 'asteroid' | 'nebula' | 'cipher' | 'core';

export interface Level {
  name: string;
  theme: LevelTheme;
  durationSeconds: number;
  words: LevelWords; // Use Difficulty type here
  letters: string[]; 
  img: string;
  levelImages?: string[]; // Optional array of strings for level-specific images
  surge?: SurgeConfig;
}

export type SurgePhase = "standard" | "warning" | "active";

export const getSurgePhase = (level: Level, timeRemaining: number): SurgePhase => {
  if (!level.surge) return "standard";
  if (timeRemaining <= level.surge.startsAtRemainingSeconds) return "active";
  if (
    timeRemaining <=
    level.surge.startsAtRemainingSeconds + level.surge.warningSeconds
  ) return "warning";
  return "standard";
};

const levels: Level[] = [
  {
    name: "Training Station",
    theme: "training",
    durationSeconds: 60,
    words: LEVEL_ONE_WORDS,
    letters: ALL_LETTERS,
    img: trainingStationImg,
    levelImages: [
      spaceProbeImg,
      planet1Img,
      planet2Img,
      spaceStationImg,
      planet2Img
    ]
  },
  {
    name: "Lexicon Asteroid Belt",
    theme: "asteroid",
    durationSeconds: 70,
    words: LEVEL_TWO_WORDS,
    letters: ALL_LETTERS,
    img: lexiconBeltImg,
    levelImages: [
      asteroid2Img,
      asteroidsImg,
      asteroidImg,
      asteroidImg,
      asteroidsImg
    ]
  },
  {
    name: "Nebula of Numbers",
    theme: "nebula",
    durationSeconds: 75,
    words: LEVEL_THREE_WORDS,
    letters: ALL_NUMBERS,
    img: nebulaImg,
    levelImages: [
      nebula1Img,
      nebulaRingedVortexImg,
      nebulaTwinCometsImg,
      nebulaStarburstImg,
      nebulaCrescentImg
    ]
  },
  {
    name: "Interstellar Symbol Decryption",
    theme: "cipher",
    durationSeconds: 80,
    words: LEVEL_FOUR_WORDS,
    letters: ALL_SYMBOLS,
    img: symbolsImg,
    levelImages: [
      crystal1Img,
      cipherOrbImg,
      cipherRingImg,
      cipherMonolithImg,
      cipherTriangleImg
    ],
    surge: {
      startsAtRemainingSeconds: 20,
      warningSeconds: 5,
      scoreMultiplier: 1.25,
      spawnIntervalMultiplier: { easy: 0.85, medium: 0.9, hard: 0.92 },
      words: LEVEL_FOUR_SURGE_WORDS,
    }
  },
  {
    name: "Galactic Core",
    theme: "core",
    durationSeconds: 90,
    words: LEVEL_FIVE_WORDS,
    letters: ALL_CHARACTERS,
    img: coreImg,
    levelImages: [
      galacticCoreCrystalImg,
      galacticCoreSentinelImg,
      galacticCoreSingularityImg,
      galacticCoreReactorImg,
      galacticCoreSingularityImg
    ],
    surge: {
      startsAtRemainingSeconds: 22,
      warningSeconds: 5,
      scoreMultiplier: 1.25,
      spawnIntervalMultiplier: { easy: 0.85, medium: 0.9, hard: 0.92 },
      words: LEVEL_FIVE_SURGE_WORDS,
    }
  }
];

export default levels;
