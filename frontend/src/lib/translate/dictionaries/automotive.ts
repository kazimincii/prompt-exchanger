/**
 * Automotive Dictionary
 * Turkish to English translations for automotive and vehicle terms
 */

export const AUTOMOTIVE_TERMS: Record<string, string> = {
  // Vehicle types
  "spor araba": "sports car",
  "klasik araba": "classic car",
  "otomobil": "automobile",
  "araba": "car",
  "motosiklet": "motorcycle",
  "bisiklet": "bicycle",
  "kamyon": "truck",
  "otobüs": "bus",
  "tren": "train",
  "metro": "subway",
  "uçak": "airplane",
  "helikopter": "helicopter",
  "uzay gemisi": "spaceship",
  "uzay aracı": "spacecraft",
  "roket": "rocket",
  "gemi": "ship",
  "tekne": "boat",
  "yelkenli": "sailboat",
  "yat": "yacht",
  "denizaltı": "submarine",
};

export interface CarBrandInfo {
  fullName: string;
  latestModel: string;
  year: string;
  style: string;
  features: string[];
}

export const CAR_BRANDS: Record<string, CarBrandInfo> = {
  "ferrari": {
    fullName: "Ferrari",
    latestModel: "SF90 Stradale",
    year: "2024",
    style: "Italian supercar",
    features: ["hybrid powertrain", "aerodynamic bodywork", "racing heritage"]
  },
  "lamborghini": {
    fullName: "Lamborghini",
    latestModel: "Revuelto",
    year: "2024",
    style: "Italian hypercar",
    features: ["V12 hybrid", "aggressive angular design", "scissor doors"]
  },
  "porsche": {
    fullName: "Porsche",
    latestModel: "911 GT3 RS",
    year: "2024",
    style: "German sports car",
    features: ["naturally aspirated flat-six", "rear-engine layout", "precision engineering"]
  },
  "mercedes": {
    fullName: "Mercedes-AMG",
    latestModel: "GT Black Series",
    year: "2024",
    style: "German grand tourer",
    features: ["handcrafted AMG engine", "luxurious interior", "cutting-edge technology"]
  },
  "bmw": {
    fullName: "BMW",
    latestModel: "M4 CSL",
    year: "2024",
    style: "German performance coupe",
    features: ["twin-turbo inline-six", "carbon fiber components", "M performance"]
  },
  "audi": {
    fullName: "Audi",
    latestModel: "RS e-tron GT",
    year: "2024",
    style: "German electric grand tourer",
    features: ["dual electric motors", "quattro all-wheel drive", "futuristic design"]
  },
  "mclaren": {
    fullName: "McLaren",
    latestModel: "750S",
    year: "2024",
    style: "British supercar",
    features: ["lightweight carbon chassis", "dihedral doors", "F1 technology"]
  },
  "bugatti": {
    fullName: "Bugatti",
    latestModel: "Chiron Super Sport",
    year: "2024",
    style: "French hypercar",
    features: ["quad-turbo W16", "world's fastest production car", "ultimate luxury"]
  },
  "aston martin": {
    fullName: "Aston Martin",
    latestModel: "Valhalla",
    year: "2024",
    style: "British grand tourer",
    features: ["hybrid supercar", "James Bond heritage", "handcrafted luxury"]
  },
  "tesla": {
    fullName: "Tesla",
    latestModel: "Model S Plaid",
    year: "2024",
    style: "American electric sedan",
    features: ["tri-motor all-wheel drive", "autopilot", "instant torque"]
  },
  "corvette": {
    fullName: "Chevrolet Corvette",
    latestModel: "Z06",
    year: "2024",
    style: "American sports car",
    features: ["mid-engine layout", "flat-plane crank V8", "track-focused performance"]
  },
  "mustang": {
    fullName: "Ford Mustang",
    latestModel: "Dark Horse",
    year: "2024",
    style: "American muscle car",
    features: ["V8 power", "iconic design", "pony car heritage"]
  },
  "koenigsegg": {
    fullName: "Koenigsegg",
    latestModel: "Jesko Absolut",
    year: "2024",
    style: "Swedish hypercar",
    features: ["1600hp twin-turbo V8", "world's fastest car", "carbon fiber monocoque"]
  },
  "pagani": {
    fullName: "Pagani",
    latestModel: "Utopia",
    year: "2024",
    style: "Italian hypercar",
    features: ["AMG V12 engine", "handcrafted artistry", "exposed carbon fiber"]
  },
  "rimac": {
    fullName: "Rimac",
    latestModel: "Nevera",
    year: "2024",
    style: "Croatian electric hypercar",
    features: ["1914hp quad-motor", "fastest electric car", "Croatian engineering"]
  },
  "lotus": {
    fullName: "Lotus",
    latestModel: "Evija",
    year: "2024",
    style: "British electric hypercar",
    features: ["2000hp electric powertrain", "lightweight design", "aerodynamic excellence"]
  },
  "nissan gtr": {
    fullName: "Nissan",
    latestModel: "GT-R Nismo",
    year: "2024",
    style: "Japanese supercar",
    features: ["twin-turbo V6", "advanced AWD", "Godzilla legend"]
  },
  "toyota supra": {
    fullName: "Toyota",
    latestModel: "GR Supra",
    year: "2024",
    style: "Japanese sports car",
    features: ["BMW B58 engine", "iconic heritage", "drift-ready RWD"]
  },
  "dodge": {
    fullName: "Dodge",
    latestModel: "Challenger SRT Demon 170",
    year: "2024",
    style: "American muscle car",
    features: ["1025hp supercharged HEMI", "drag racing beast", "brutal acceleration"]
  },
  "rolls royce": {
    fullName: "Rolls-Royce",
    latestModel: "Spectre",
    year: "2024",
    style: "British ultra-luxury",
    features: ["electric powertrain", "starlight headliner", "ultimate luxury"]
  },
  "bentley": {
    fullName: "Bentley",
    latestModel: "Continental GT Speed",
    year: "2024",
    style: "British grand tourer",
    features: ["twin-turbo W12", "handcrafted luxury", "gentleman's express"]
  },
  "maserati": {
    fullName: "Maserati",
    latestModel: "MC20 Cielo",
    year: "2024",
    style: "Italian exotic",
    features: ["Nettuno V6 engine", "butterfly doors", "Italian passion"]
  },
  "alfa romeo": {
    fullName: "Alfa Romeo",
    latestModel: "33 Stradale",
    year: "2024",
    style: "Italian sports car",
    features: ["limited production", "stunning design", "racing DNA"]
  },
  "jaguar": {
    fullName: "Jaguar",
    latestModel: "F-Type R",
    year: "2024",
    style: "British sports car",
    features: ["supercharged V8", "British elegance", "active exhaust"]
  },
};

// Motorcycle brands
export const MOTORCYCLE_BRANDS: Record<string, CarBrandInfo> = {
  "ducati": {
    fullName: "Ducati",
    latestModel: "Panigale V4 SP2",
    year: "2024",
    style: "Italian superbike",
    features: ["1103cc V4 engine", "MotoGP technology", "carbon fiber bodywork"]
  },
  "kawasaki": {
    fullName: "Kawasaki",
    latestModel: "Ninja H2R",
    year: "2024",
    style: "Japanese hyperbike",
    features: ["supercharged engine", "300km/h capable", "track-only beast"]
  },
  "yamaha": {
    fullName: "Yamaha",
    latestModel: "YZF-R1M",
    year: "2024",
    style: "Japanese superbike",
    features: ["crossplane engine", "electronic suspension", "MotoGP DNA"]
  },
  "honda cbr": {
    fullName: "Honda",
    latestModel: "CBR1000RR-R Fireblade SP",
    year: "2024",
    style: "Japanese superbike",
    features: ["inline-four screamer", "HRC technology", "race-bred performance"]
  },
  "suzuki": {
    fullName: "Suzuki",
    latestModel: "Hayabusa",
    year: "2024",
    style: "Japanese hyperbike",
    features: ["legendary speed", "aerodynamic design", "ultimate sport tourer"]
  },
  "bmw motorrad": {
    fullName: "BMW Motorrad",
    latestModel: "M 1000 RR",
    year: "2024",
    style: "German superbike",
    features: ["212hp inline-four", "M Performance parts", "precision engineering"]
  },
  "harley davidson": {
    fullName: "Harley-Davidson",
    latestModel: "Road Glide CVO",
    year: "2024",
    style: "American cruiser",
    features: ["Milwaukee-Eight 121 engine", "iconic V-twin rumble", "American freedom"]
  },
  "triumph": {
    fullName: "Triumph",
    latestModel: "Speed Triple 1200 RR",
    year: "2024",
    style: "British superbike",
    features: ["triple-cylinder engine", "Ohlins suspension", "British engineering"]
  },
  "ktm": {
    fullName: "KTM",
    latestModel: "1390 Super Duke R",
    year: "2024",
    style: "Austrian supernaked",
    features: ["beast mode power", "aggressive styling", "Ready to Race"]
  },
  "aprilia": {
    fullName: "Aprilia",
    latestModel: "RSV4 Factory",
    year: "2024",
    style: "Italian superbike",
    features: ["V4 engine", "APRC electronics", "racing pedigree"]
  },
};
