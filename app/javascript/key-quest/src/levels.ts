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
import crystal1Img from 'assets/crystal1.png';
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
    "Crew", "Wave", "Clear", "Launch", "Stars", "Roam", "Land", "Home"
  ],
  medium: [
    "Cadet", "Report", "Locker", "Helmet", "Gloves", "Console",
    "Systems", "Online", "Radar", "Calibrate", "Keyboard", "Practice",
    "Targets", "Approach", "Engines", "Ignite", "Release", "Clamps",
    "Thrusters", "Steady", "Runway", "Clearance", "Granted", "Launch",
    "Ascending", "Orbit", "Achieved", "Course", "Locked", "Proceed"
  ],
  hard: [
    "Orientation", "Pressurize", "Diagnostics", "Navigation", "Calibrate",
    "Telemetry", "Synchronize", "Coordinates", "Trajectory", "Simulation",
    "Obstacles", "Intercept", "Precision", "Frequency", "Override",
    "Emergency", "Procedure", "Stabilize", "Propulsion", "Combustion",
    "Separation", "Atmosphere", "Stratosphere", "Microgravity",
    "Rendezvous", "Approaching", "Alignment", "Successful",
    "Authorization", "Departure", "Countdown", "Liftoff", "Orbital",
    "Insertion", "MissionReady", "Godspeed"
  ]
};

const LEVEL_TWO_WORDS = {
  easy: [
    "Out", "Far", "Belt", "Rock", "Dust", "Scan", "Left", "Right",
    "Dip", "Rise", "Turn", "Drift", "Comet", "Trail", "Gap", "Dash",
    "Safe", "Clear", "Moon", "Glow", "Exit", "Calm", "Stars", "Home"
  ],
  medium: [
    "Depart", "Outpost", "Asteroid", "Belt", "Ahead", "Scanner",
    "Tracking", "Cluster", "Closing", "Portside", "Correct", "Course",
    "Narrow", "Passage", "Meteor", "Crossing", "Evasive", "Thrusters",
    "Burning", "Fragments", "Spinning", "Shields", "Holding", "Largest",
    "Cleared", "Debris", "Fading", "Waypoint", "Reached", "Onward"
  ],
  hard: [
    "Expedition", "Approaches", "AsteroidBelt", "LongRangeScan",
    "Trajectory", "Calculations", "Fragmentation", "Increasing",
    "Gravitational", "Distortion", "MicroMeteors", "Converging",
    "StarboardRoll", "Counterthrust", "VelocityShift", "CollisionPath",
    "Recalculate", "ThreadTheGap", "OuterHull", "Deflection", "FieldStable",
    "Rotational", "Momentum", "Slingshot", "Periapsis", "Navigation",
    "Correction", "DenseCluster", "FinalPassage", "Emerging", "Instruments",
    "Nominal", "Constellation", "Visible", "TransitComplete", "DeepSpace"
  ]
};

const LEVEL_THREE_WORDS = {
  easy: [
    "12", "34", "56", "78", "90", "21", "43", "65", "87", "09",
    "111", "246", "357", "480", "592", "135", "864", "707", "818",
    "929", "314", "625", "836", "947"
  ],
  medium: [
    "102", "284", "396", "450", "573", "618", "729", "840", "951",
    "163", "2048", "3175", "4260", "5381", "6492", "7503", "8614",
    "9725", "1836", "2947", "4059", "5168", "6270", "7382", "8493",
    "9504", "1123", "3345", "5567", "7789"
  ],
  hard: [
    "1205", "3487", "9062", "5714", "2389", "7603", "4158", "8926",
    "10473", "26590", "38146", "50728", "61935", "74280", "85617",
    "93042", "123456", "654321", "101010", "246802", "975310", "314159",
    "271828", "161803", "404404", "808808", "990099", "135790", "864209",
    "112358", "223606", "447212", "894424", "700007", "580085", "963369"
  ]
};

const LEVEL_FOUR_WORDS = {
  easy: [
    "Hi!", "Ping?", "Code#", "Open[", "Read]", "Line_", "Mark*", "Find@",
    "Key$", "Turn+", "Match=", "Link&", "Path/", "Send>", "Wait...",
    "Reply<", "Lock{", "Proof}", "Clear!", "Beam^", "Gate%", "Done#",
    "Safe+", "Home~"
  ],
  medium: [
    "Signal?", "Origin@", "Unknown#", "Pattern*", "Repeat+", "Capture=",
    "Buffer[]", "Compare<>", "Symbols!", "Shift^", "Cipher$", "Fragment%",
    "Assemble&", "Sequence_", "Meaning?", "Message:", "Warning!",
    "Core@Risk", "Route#Open", "Answer=Yes", "Encode{}", "Transmit>",
    "Await...", "Reply<OK", "Handshake+", "Channel|", "Stable~", "Beacon^",
    "Located!", "Proceed>"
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
    "Signal!Clear", "Proceed>Core"
  ]
};

const LEVEL_FIVE_WORDS = {
  easy: [
    "Core1", "Near!", "Scan2", "Heat^", "Slow3", "Hold#", "Turn4", "Align+",
    "Beam5", "Pulse*", "Shield6", "Steady=", "Enter7", "Light@", "Deep8",
    "Spark%", "Lock9", "Balance&", "Calm0", "Rise>", "Clear?", "Exit<",
    "Stars~", "Home!"
  ],
  medium: [
    "CoreAhead", "Gravity+", "Rising^", "Reactor#", "Awakened!", "Crystal@",
    "Resonates*", "Sentinel?", "Watching_", "HoldCourse", "Match=Pulse",
    "Shield[On]", "Vector<In>", "Dive/Deep", "Heat%High", "Power+Flow",
    "Balance&", "Orbit#Tight", "Signal@Peak", "Stabilize!", "Energy=Set",
    "Release>", "Slingshot^", "Clearance+", "Accelerate!", "CoreBehind",
    "Systems_OK", "StarsAhead", "RouteHome", "MissionDone"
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
    "Stars#Returning", "Mission+Complete", "KeyQuest!"
  ]
};

const ALL_CHARACTERS = [
  ...ALL_LETTERS,
  ...ALL_NUMBERS,
  ...ALL_SYMBOLS
];

export type Difficulty = 'easy' | 'medium' | 'hard';

interface LevelWords {
  easy: string[];
  medium: string[];
  hard: string[];
}

interface Level {
  name: string;
  words: LevelWords; // Use Difficulty type here
  letters: string[]; 
  img: string;
  levelImages?: string[]; // Optional array of strings for level-specific images
}

const levels: Level[] = [
  {
    name: "Training Station",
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
    words: LEVEL_THREE_WORDS,
    letters: ALL_NUMBERS,
    img: nebulaImg,
    levelImages: [
      nebula1Img,
      nebula1Img,
      nebula1Img,
      nebula1Img,
      nebula1Img
    ]
  },
  {
    name: "Interstellar Symbol Decryption",
    words: LEVEL_FOUR_WORDS,
    letters: ALL_SYMBOLS,
    img: symbolsImg,
    levelImages: [
      crystal1Img,
      crystal1Img,
      crystal1Img,
      crystal1Img,
      crystal1Img
    ]
  },
  {
    name: "Galactic Core",
    words: LEVEL_FIVE_WORDS,
    letters: ALL_CHARACTERS,
    img: coreImg,
    levelImages: [
      galacticCoreCrystalImg,
      galacticCoreSentinelImg,
      galacticCoreSingularityImg,
      galacticCoreReactorImg,
      galacticCoreSingularityImg
    ]
  }
];

export default levels;
