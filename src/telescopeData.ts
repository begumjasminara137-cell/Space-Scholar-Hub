/**
 * Educational Astronomical Telescope Hub Database
 * Contains detailed coordinates, distance matrices, spectral ratios, and visual schemas.
 */

export interface SpectralProfile {
  Hydrogen: number;
  Helium: number;
  Iron: number;
  Other: number;
}

export interface TelescopeObject {
  id: string;
  name: string;
  category: "Solar System" | "Milky Way Stars" | "Deep Space & Galaxies" | "Extreme Anomalies";
  distance: string;
  magnitude: string;
  coords: string;
  temperature: string;
  size: string;
  description: string;
  educationalFact: string;
  spectralProfile: SpectralProfile;
  visualParams: {
    primaryColor: string;
    secondaryColor: string;
    glowColor: string;
    hasRings?: boolean;
    ringColor?: string;
    ringTilt?: number;
    singularity?: boolean;
    starRays?: boolean;
    cloudy?: boolean;
    surfaceCrater?: boolean;
    nebulaGas?: boolean;
    exoplanet?: boolean;
  };
}

export const TELESCOPE_DATABASE: TelescopeObject[] = [
  {
    id: "sun",
    name: "Sun (Sol)",
    category: "Solar System",
    distance: "149.6 Million km (1.0 AU)",
    magnitude: "-26.74 (Ultra Luminous)",
    coords: "Heliospheric Center Node",
    temperature: "5,778 K (Surface) / 15M K (Core)",
    size: "1,392,700 km Diameter",
    description: "Our parent G-type main-sequence star. A white-hot sphere of plasma undergoing core nuclear fusion, hydrogen-to-helium fusion, and releasing massive coronal loops.",
    educationalFact: "Light from the Sun takes exactly 8 minutes and 20 seconds to reach the Earth, traveling through 150 million kilometers of vacuum.",
    spectralProfile: { Hydrogen: 73, Helium: 25, Iron: 1, Other: 1 },
    visualParams: {
      primaryColor: "#f59e0b",
      secondaryColor: "#ef4444",
      glowColor: "rgba(245, 158, 11, 0.65)",
      starRays: true
    }
  },
  {
    id: "earth",
    name: "Earth (Terra)",
    category: "Solar System",
    distance: "0 km (Station Origin)",
    magnitude: "-3.8 (As viewed from Venus)",
    coords: "Orbital Radius: 1.00 AU",
    temperature: "288 K (Average Global)",
    size: "12,742 km Diameter",
    description: "The third planet from the Sun and the only known astronomical object to harbor life. It boasts liquid water oceans, a dynamic nitrogen-oxygen atmosphere, and a protective magnetosphere.",
    educationalFact: "Earth's active core generates a powerful geomagnetic shield, protecting our atmosphere and biomes from dangerous high-energy solar winds.",
    spectralProfile: { Hydrogen: 1, Helium: 0, Iron: 32, Other: 67 },
    visualParams: {
      primaryColor: "#0284c7",
      secondaryColor: "#16a34a",
      glowColor: "rgba(14, 165, 233, 0.45)",
      cloudy: true
    }
  },
  {
    id: "mars",
    name: "Mars (The Red Planet)",
    category: "Solar System",
    distance: "225 Million km (Average)",
    magnitude: "-2.91 (Max Brightness)",
    coords: "RA: 05h 41m / DEC: +24° 17'",
    temperature: "210 K (Dry & Cold)",
    size: "6,779 km Diameter",
    description: "A rusty desert world covered in iron oxide soil. Houses Olympus Mons (the largest volcano in the solar system) and vast subsurface carbon-dioxide glaciers.",
    educationalFact: "Liquid water cannot exist on the surface of Mars for long due to its extremely thin atmosphere, which is only 1% of Earth's atmospheric pressure.",
    spectralProfile: { Hydrogen: 0, Helium: 0, Iron: 41, Other: 59 },
    visualParams: {
      primaryColor: "#ea580c",
      secondaryColor: "#b45309",
      glowColor: "rgba(234, 88, 12, 0.35)",
      surfaceCrater: true
    }
  },
  {
    id: "jupiter",
    name: "Jupiter",
    category: "Solar System",
    distance: "778 Million km (5.2 AU)",
    magnitude: "-2.94",
    coords: "RA: 10h 22m / DEC: +11° 34'",
    temperature: "165 K (Cloud Tops)",
    size: "139,820 km Diameter",
    description: "The largest gas giant, weighing more than all other planets combined. Powered by liquid metallic hydrogen cores generating a massive magnetosphere.",
    educationalFact: "Jupiter's famous Great Red Spot is an immense high-pressure anticyclonic cyclone that has been raging furiously for over 350 earth years.",
    spectralProfile: { Hydrogen: 89, Helium: 10, Iron: 0, Other: 1 },
    visualParams: {
      primaryColor: "#ca8a04",
      secondaryColor: "#9a3412",
      glowColor: "rgba(202, 138, 4, 0.3)",
      cloudy: true
    }
  },
  {
    id: "saturn",
    name: "Saturn",
    category: "Solar System",
    distance: "1.4 Billion km (9.5 AU)",
    magnitude: "+0.43 (Vibrant Yellow)",
    coords: "RA: 14h 45m / DEC: -14° 02'",
    temperature: "134 K (Faint Core)",
    size: "116,460 km Diameter",
    description: "The outer gas giant renowned for its spectacular, highly reflective icy planetary rings. Saturn holds density lower than water, meaning it would float in a giant bathtub.",
    educationalFact: "Saturn's rings are not solid, but are made of billions of individual ice chunks, rocky debris, and dust particles, sized from microns to mountain boulders.",
    spectralProfile: { Hydrogen: 96, Helium: 3, Iron: 0, Other: 1 },
    visualParams: {
      primaryColor: "#eab308",
      secondaryColor: "#ca8a04",
      glowColor: "rgba(234, 179, 8, 0.25)",
      hasRings: true,
      ringColor: "rgba(234, 179, 8, 0.45)",
      ringTilt: 15
    }
  },
  {
    id: "neptune",
    name: "Neptune",
    category: "Solar System",
    distance: "4.5 Billion km (30.0 AU)",
    magnitude: "+7.78 (Requires optic aids)",
    coords: "RA: 23h 11m / DEC: -05° 40'",
    temperature: "72 K (Freezing Giant)",
    size: "49,244 km Diameter",
    description: "The most distant gas planet, deep ultramarine blue due to atmospheric gaseous methane. Swept by supersonic planetary winds whipping at up to 2,100 km/h.",
    educationalFact: "Neptune takes exactly 165 Earth years to complete a single orbital revolution around the Sun. It was discovered mathematically before being seen dynamically.",
    spectralProfile: { Hydrogen: 80, Helium: 19, Iron: 0, Other: 1 },
    visualParams: {
      primaryColor: "#1d4ed8",
      secondaryColor: "#1e3a8a",
      glowColor: "rgba(29, 78, 216, 0.4)"
    }
  },
  {
    id: "sirius_a",
    name: "Sirius A (The Dog Star)",
    category: "Milky Way Stars",
    distance: "8.6 Light Years",
    magnitude: "-1.46 (Brightest Star)",
    coords: "RA: 06h 45m / DEC: -16° 42'",
    temperature: "9,940 K (Luminous Host)",
    size: "2,381,000 km Diameter (1.71x Sol)",
    description: "A brilliant white star, the brightest star visible in our night sky. It orbits in a binary dance with its faint white dwarf companion, Sirius B.",
    educationalFact: "Sirius is gradually moving closer to our Solar System, meaning its optical brightness will continue to intensify over the next 60,000 years.",
    spectralProfile: { Hydrogen: 98, Helium: 1, Iron: 0.5, Other: 0.5 },
    visualParams: {
      primaryColor: "#f8fafc",
      secondaryColor: "#bae6fd",
      glowColor: "rgba(224, 242, 254, 0.8)",
      starRays: true
    }
  },
  {
    id: "betelgeuse",
    name: "Betelgeuse",
    category: "Milky Way Stars",
    distance: "640 Light Years (Orion Region)",
    magnitude: "+0.50 (Highly Variable)",
    coords: "RA: 05h 55m / DEC: +07° 24'",
    temperature: "3,600 K (Cold & Colossal)",
    size: "1.2 Billion km (887x Sol)",
    description: "A monstrous red supergiant located inside Orion. If positioned at our Sun's center, its envelope would swallow Earth, Mars, Asteroid belt, and Jupiter.",
    educationalFact: "Betelgeuse is approaching its final collapse. It is predicted to erupt as a typing supernova within 100,000 years, shining so bright it will cast shadows at night.",
    spectralProfile: { Hydrogen: 60, Helium: 30, Iron: 8, Other: 2 },
    visualParams: {
      primaryColor: "#ef4444",
      secondaryColor: "#dc2626",
      glowColor: "rgba(239, 68, 68, 0.7)",
      starRays: true
    }
  },
  {
    id: "kepler186f",
    name: "Kepler-186f (Habitable exoplanet)",
    category: "Milky Way Stars",
    distance: "582 Light Years (Cygnus)",
    magnitude: "+15.6 (Deep Target)",
    coords: "RA: 19h 54m / DEC: +43° 57'",
    temperature: "220 K (Habitable zone range)",
    size: "14,140 km Diameter",
    description: "An earth-sized exoplanet orbiting within the liquid Goldilocks habitable zone of its parent red dwarf star, Kepler-186. Receives exactly 32% of Earth's solar radiation flux.",
    educationalFact: "Its year is just 130 earth days long. Due to its parent star being a cool red dwarf, the midday sky on Kepler-186f would resemble Earth's twilight.",
    spectralProfile: { Hydrogen: 3, Helium: 1, Iron: 24, Other: 72 },
    visualParams: {
      primaryColor: "#0d9488",
      secondaryColor: "#115e59",
      glowColor: "rgba(13, 148, 136, 0.4)",
      exoplanet: true,
      cloudy: true
    }
  },
  {
    id: "andromeda",
    name: "Andromeda Galaxy (M31)",
    category: "Deep Space & Galaxies",
    distance: "2.537 Million Light Years",
    magnitude: "+3.44 (Visible naked eye)",
    coords: "RA: 00h 42m / DEC: +41° 16'",
    temperature: "3 K (Average Intergalactic)",
    size: "220,000 Light Years across",
    description: "A supermassive barred spiral galaxy containing over one trillion stars. The largest member of our Local Group, bound to merge with our Milky Way.",
    educationalFact: "Andromeda is hurtling toward our Milky Way galaxy at 110 kilometers per second. In 4.5 billion years, our two galaxies will merge into Milkdromeda.",
    spectralProfile: { Hydrogen: 74, Helium: 24, Iron: 1, Other: 1 },
    visualParams: {
      primaryColor: "#c084fc",
      secondaryColor: "#6366f1",
      glowColor: "rgba(192, 132, 252, 0.55)",
      nebulaGas: true
    }
  },
  {
    id: "pillars",
    name: "Pillars of Creation",
    category: "Deep Space & Galaxies",
    distance: "6,500 Light Years (Eagle Nebula)",
    magnitude: "+6.0 (Complex Cluster)",
    coords: "RA: 18h 18m / DEC: -13° 49'",
    temperature: "80 K (Cold dense nursery)",
    size: "4 Light Years tall",
    description: "Towering, multi-light-year chimneys of gas and dust located inside the Eagle Nebula. These cold cosmic towers serve as prolific nurseries launching infant stars.",
    educationalFact: "The gas is illuminated and ionized by the intense ultraviolet thermal light radiated from giant newborn stars born inside the dust core.",
    spectralProfile: { Hydrogen: 84, Helium: 15, Iron: 0, Other: 1 },
    visualParams: {
      primaryColor: "#14b8a6",
      secondaryColor: "#64748b",
      glowColor: "rgba(20, 184, 166, 0.45)",
      nebulaGas: true
    }
  },
  {
    id: "sagittarius_a",
    name: "Sagittarius A* (Sgr A*)",
    category: "Extreme Anomalies",
    distance: "26,673 Light Years",
    magnitude: "Radio-Observable Only",
    coords: "RA: 17h 45m / DEC: -29° 00'",
    temperature: "Millions range (Accretion disk)",
    size: "44 Million km Event Horizon",
    description: "The supermassive black hole located at the gravitational barycenter of our Milky Way Galaxy. It packs a mass equivalent to 4.15 million Suns.",
    educationalFact: "Since black holes swallow light, the visualizer captures its accretion disk—hot glowing gas circling at relativistic speeds around a dark horizon.",
    spectralProfile: { Hydrogen: 45, Helium: 45, Iron: 5, Other: 5 },
    visualParams: {
      primaryColor: "#f97316",
      secondaryColor: "#09090b",
      glowColor: "rgba(249, 115, 22, 0.8)",
      singularity: true
    }
  },
  {
    id: "m87_blackhole",
    name: "Messier 87* Supermassive Hole",
    category: "Extreme Anomalies",
    distance: "53.5 Million Light Years (Virgo)",
    magnitude: "+9.6 (Extragalactic Radio)",
    coords: "RA: 12h 30m / DEC: +12° 23'",
    temperature: "Billions of Kelvin (Lorentz Plasma)",
    size: "40 Billion km Event Horizon (6.5B Suns)",
    description: "An absolute cosmic colossus. Messier 87* is a supermassive black hole in M87 galaxy, radiating a 5,000 light-year-long jet of relativistic plasma.",
    educationalFact: "This singularity was the first black hole to have its direct photon capture shadow imaged by the global Event Horizon Telescope (EHT) in 2019.",
    spectralProfile: { Hydrogen: 50, Helium: 45, Iron: 3, Other: 2 },
    visualParams: {
      primaryColor: "#ea580c",
      secondaryColor: "#171717",
      glowColor: "rgba(234, 88, 12, 0.75)",
      singularity: true
    }
  }
];
