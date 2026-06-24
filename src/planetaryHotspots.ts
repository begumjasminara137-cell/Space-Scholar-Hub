/**
 * Planetary and Celestial Surface Geological Hotspots Database
 * For immersive surface exploration of astronomical bodies.
 */

export interface GeologicalHotspot {
  id: string;
  name: string;
  coords: { x: number; y: number }; // Percentage values for positioning on surface visualization
  category: "Volcano" | "Canyon" | "Crater" | "Ocean" | "Storm" | "Rift" | "Ice Cap" | "Accretion" | "Magnetic Anomaly" | "Core Feature";
  elevation?: string;
  temperature?: string;
  description: string;
  facts: string[];
}

export const PLANETARY_HOTSPOTS: Record<string, GeologicalHotspot[]> = {
  earth: [
    {
      id: "mariana-trench",
      name: "Mariana Trench (Challenger Deep)",
      coords: { x: 72, y: 55 },
      category: "Ocean",
      elevation: "-10,994 meters (Lowest on Earth)",
      temperature: "1°C to 4°C",
      description: "A crescent-shaped scar in the Earth's crust, forming the deepest oceanic trench in the world. It marks the boundary where the Pacific Plate is subducted beneath the Mariana Plate.",
      facts: [
        "The water pressure at the bottom of the trench is an astounding 1,086 bar (over 1,000 times standard atmospheric pressure).",
        "Despite absolute darkness and crushing pressure, specialized communities of extremophile microbes and amphipods live here."
      ]
    },
    {
      id: "mount-everest",
      name: "Mount Everest (Sagarmatha)",
      coords: { x: 62, y: 38 },
      category: "Core Feature",
      elevation: "+8,848 meters (Highest Peak on Earth)",
      temperature: "-19°C to -60°C",
      description: "Earth's highest peak above sea level, located in the Mahalangur Himal sub-range of the Himalayas. Formed by the continental collision between the Indian and Eurasian tectonic plates.",
      facts: [
        "The summit is so high that it penetrates the lower limits of the jet stream, creating extremely hostile hurricane-force winds.",
        "Due to active plate tectonics, Mount Everest continues to rise at a rate of approximately 4 millimeters per year."
      ]
    },
    {
      id: "grand-canyon",
      name: "The Grand Canyon",
      coords: { x: 25, y: 34 },
      category: "Canyon",
      elevation: "1,829 meters deep",
      temperature: "-5°C to 40°C",
      description: "A steep-sided canyon carved by the Colorado River in Arizona. It exposes nearly two billion years of Earth's geological history as the river cut its channel through layer after layer of sediment.",
      facts: [
        "The canyon is about 446 km long, up to 29 km wide, and attains a depth of over 1.8 kilometers.",
        "It is considered one of the finest natural archives of fossil-bearing sediments anywhere on the planet."
      ]
    },
    {
      id: "barrier-reef",
      name: "Great Barrier Reef",
      coords: { x: 80, y: 72 },
      category: "Ocean",
      elevation: "-10 to -40 meters",
      temperature: "21°C to 29°C",
      description: "The world's largest coral reef system, composed of over 2,900 individual reefs and 900 islands stretching for over 2,300 kilometres.",
      facts: [
        "This is the largest single structure made by living organisms on Earth and can be detected from outer space.",
        "It provides a critical habitat for thousands of marine species, including vulnerable sea turtles and whales."
      ]
    }
  ],
  mars: [
    {
      id: "olympus-mons",
      name: "Olympus Mons Shield",
      coords: { x: 30, y: 38 },
      category: "Volcano",
      elevation: "+21,900 meters (Largest in Solar System)",
      temperature: "-120°C to -15°C",
      description: "A massive shield volcano on Mars, standing nearly two and a half times the height of Mount Everest. Its gentle 5-degree slope is typical of a Hawaiian-type shield volcano compiled of basaltic flows.",
      facts: [
        "Olympus Mons covers an area roughly the size of Arizona, with a spectacular summit caldera 80 km wide.",
        "Because Mars lacks active plate tectonics, the hot spot beneath the crust erupted lava continuously in one spot for billions of years."
      ]
    },
    {
      id: "valles-marineris",
      name: "Valles Marineris Rift System",
      coords: { x: 55, y: 58 },
      category: "Canyon",
      elevation: "Up to 7,000 meters deep",
      temperature: "-90°C to -5°C",
      description: "A colossal canyon network stretching along the Martian equator, dwarfing Earth's Grand Canyon. It represents a vast tectonic crack formed as the planet cooled and basaltic shields swelled.",
      facts: [
        "Stretches over 4,000 km in length, covering nearly a quarter of Mars' entire circumference.",
        "Morning mists and carbon dioxide frost frequently form inside the deep canyon basins during Martian winter."
      ]
    },
    {
      id: "gale-crater",
      name: "Gale Crater & Mount Sharp",
      coords: { x: 75, y: 48 },
      category: "Crater",
      elevation: "-4,500 meters delta floor",
      temperature: "-110°C to 0°C",
      description: "An ancient impact basin hosting Mount Sharp, a 5.5 km high mountain of layered sediments. The landing site of NASA's Curiosity rover, searching for evidence of past habitable water environments.",
      facts: [
        "Curiosity discovered lakebed mudstones indicating that Gale Crater held a stable liquid water lake for millions of years.",
        "Mineral deposits inside the crater prove the existence of neutral-pH liquid water and organic chemical precursors."
      ]
    },
    {
      id: "mars-south-cap",
      name: "Planum Australe (South Polar Cap)",
      coords: { x: 50, y: 88 },
      category: "Ice Cap",
      elevation: "1,500 to 3,000 meters thick",
      temperature: "-135°C to -120°C",
      description: "The permanent carbon dioxide and water ice polar cap of Mars. It shrinks and grows dynamically through Mars' extreme 687-day seasonal cycle.",
      facts: [
        "Consists of a thick sequence of layered dust and icy deposits, storing much of Mars' atmospheric history.",
        "Radar surveys suggest deep beneath the ice cap may lie pockets of highly salinated liquid water or mud."
      ]
    }
  ],
  jupiter: [
    {
      id: "great-red-spot",
      name: "The Great Red Spot",
      coords: { x: 60, y: 65 },
      category: "Storm",
      elevation: "Pushes 8 km above surrounding clouds",
      temperature: "120 K to 160 K",
      description: "A continuous anti-cyclonic storm of colossal proportions in Jupiter's southern hemisphere. Its vibrant orange-red color is likely caused by solar ultraviolet dissociation of phosphine and sulfur compounds.",
      facts: [
        "First observed in the 1600s, this giant vortex is wider than the planet Earth.",
        "Winds near the storm's edge scream at rates exceeding 430 km/h, far surpassing any earthly hurricane."
      ]
    },
    {
      id: "jovian-north-aurora",
      name: "Jovian Northern Auroral Ring",
      coords: { x: 50, y: 12 },
      category: "Magnetic Anomaly",
      elevation: "High ionosphere",
      temperature: "Up to 900 K (Ionospheric glow)",
      description: "Unbelievably powerful auroras powered by Jupiter's massive magnetic field and fuel feed of sulfur ions ejected from its volcanic moon, Io.",
      facts: [
        "Unlike Earth's auroras, Jupiter's polar rings are permanent and shine intensely in ultraviolet and infrared spectra.",
        "The auroral discharge pumps millions of megawatts of energy into the high polar atmosphere."
      ]
    },
    {
      id: "equatorial-ammonia-belts",
      name: "Equatorial Zone Ammonia Plumes",
      coords: { x: 45, y: 44 },
      category: "Storm",
      elevation: "Tropospheric tops",
      temperature: "140 K",
      description: "Luminous high-altitude cloud bands running parallel to Jupiter's equator. They are driven by deep internal heat and high-velocity jet-stream wind corridors.",
      facts: [
        "Light loops ('zones') represent rising gas, while darker ('belts') mark areas of descending Jovian gas.",
        "Plume upwellings bring deep phosphorus, water ice, and ammonia crystals up into the freezing upper layers."
      ]
    }
  ],
  saturn: [
    {
      id: "hexagon-polar",
      name: "The North Polar Hexagon",
      coords: { x: 50, y: 15 },
      category: "Storm",
      elevation: "North Polar Stratosphere",
      temperature: "122 K",
      description: "A persistent, geometric six-sided jet stream pattern at Saturn's north pole. Spanning 30,005 km wide, it is a stable fluid-dynamics wave enclosing a central polar cyclone.",
      facts: [
        "There are no mountains or geographical features on Saturn to disrupt the fluid flow, allowing the bizarre hexagonal wave to persist indefinitely.",
        "The central storm rotates at speeds of up to 320 km/h, while thermal radiation glows red in deep infrared."
      ]
    },
    {
      id: "great-white-storm",
      name: "The Great White Spot Corridors",
      coords: { x: 38, y: 46 },
      category: "Storm",
      elevation: "Upper Troposphere",
      temperature: "130 K",
      description: "A mega-convective storm system that periodically erupts in Saturn's northern hemisphere, typically once every 30 Earth years (one Saturnian year).",
      facts: [
        "Driven by condensation of deep water vapor, releasing massive thermal energy that produces convective lightning towers.",
        "The white clouds composed of ammonia crystal plumes can wrap around the entire circumference of Saturn."
      ]
    },
    {
      id: "cassini-gap-interface",
      name: "Cassini Division Inner Interface",
      coords: { x: 78, y: 72 },
      category: "Rift",
      elevation: "Planetary Ring Plane",
      temperature: "80 K to 110 K",
      description: "The 4,800 km wide region separating Saturn's highly reflective A and B rings. Kept clear by complex gravitational orbital resonance from Saturn's inner icy moon, Mimas.",
      facts: [
        "Though seemingly empty, the Cassini Division is home to thin bands of dark debris and micro-meteoroids.",
        "The gap structure yields detailed measurements of the planet's gravitational harmonic coefficients."
      ]
    }
  ],
  neptune: [
    {
      id: "great-dark-spot",
      name: "The Great Dark Spot",
      category: "Storm",
      coords: { x: 60, y: 50 },
      description: "A dark, oval-shaped high-pressure vortex first imaged by Voyager 2. It represents a massive atmospheric hole similar to the ozone depletion bounds, surrounded by cirrus-like methane ice clouds.",
      facts: [
        "Unlike Jupiter's Great Red Spot, Neptune's storms are highly transient, dissipating and rebuilding in different latitudes over a few years.",
        "Methane wind speeds here are the highest ever measured in the Solar System, hitting 2,100 km/h."
      ]
    },
    {
      id: "triton-cryovents",
      name: "Triton Geyser Plume fields",
      coords: { x: 35, y: 78 },
      category: "Volcano",
      elevation: "Triton Crust (-8,000 meters relative to orbit)",
      temperature: "38 K (Extremely Cold)",
      description: "Active nitrogen geyser vent fields located on Neptune's massive captured Kuiper Belt moon, Triton. Powered by subliming subsurface nitrogen heated by seasonal greenhouse effects.",
      facts: [
        "Vents can erupt jets of gas and dark organic dust up to 8 kilometers into Triton's thin vapor atmosphere.",
        "This indicates Triton holds a geophysically active mantle driven by past tidal forces from Neptune's erratic capture."
      ]
    }
  ],
  sun: [
    {
      id: "sunspot-ar3664",
      name: "Sunspot Region AR3664",
      coords: { x: 55, y: 48 },
      category: "Magnetic Anomaly",
      elevation: "Photospheric surface",
      temperature: "4,200 K (Cool relative to surroundings)",
      description: "A massive cluster of magnetic flux loops on the Sun's photographic surface. These intense local magnetic fields inhibit convection, causing these areas to cool and appear dark.",
      facts: [
        "Responsible for generating the extreme, historic G5-class geomagnetic storm on Earth in May 2024.",
        "The magnetic loops can store and suddenly release coronal mass ejections containing billions of tons of solar plasma."
      ]
    },
    {
      id: "coronal-mass-hole",
      name: "North Coronal Hole Vent",
      coords: { x: 48, y: 18 },
      category: "Magnetic Anomaly",
      elevation: "Solar Corona Core",
      temperature: "1.5 Million K",
      description: "An area of open, unconfined solar magnetic fields stretching out into interplanetary space, appearing dark in X-ray and ultraviolet photography.",
      facts: [
        "It acts as a high-speed nozzle releasing solar wind streams accelerating up to 800 kilometers per second.",
        "These particles interact directly with Earth's magnetosphere, inducing brilliant green auroral loops."
      ]
    },
    {
      id: "plasma-granule-supercell",
      name: "Photosphere Granulation Supercell",
      coords: { x: 34, y: 62 },
      category: "Core Feature",
      elevation: "Photosphere",
      temperature: "6,000 K",
      description: "A gigantic cell of bubbling solar plasma, resembling a pot of boiling water. Hot plasma rises in the bright centers of granules and cooler, dense plasma sinks in the dark boundaries.",
      facts: [
        "An individual granule measures over 1,550 kilometers across, roughly comparable to the size of Alaska.",
        "The convective life cycle of a single granule lasts only about 10 to 20 minutes before it splits and dissolves."
      ]
    }
  ],
  kepler186f: [
    {
      id: "terminator-twilight",
      name: "The Liquid Terminator Shore",
      coords: { x: 50, y: 50 },
      category: "Ocean",
      elevation: "Sea-level transition boundary",
      temperature: "12°C",
      description: "The perpetual twilight zone on this tidally-locked exoplanet, where the freezing dark side and scorching stellar side meet, creating moderate temperatures suitable for stable oceans.",
      facts: [
        "Because Kepler-186f is tidally locked, the red dwarf star remains frozen in one precise point on the horizon forever.",
        "Atmospheric winds distribute heat continuously, generating a permanent global atmospheric flow along the Shore."
      ]
    },
    {
      id: "highland-silicates",
      name: "Silicate Basaltic Highlands",
      coords: { x: 32, y: 32 },
      category: "Rift",
      elevation: "+3,200 meters",
      temperature: "-15°C",
      description: "Ancient, tectonic plate collision folds composed of heavy dark basaltic silicates, indicating a geologically active interior mantle powered by gravitational tidal friction.",
      facts: [
        "The rocks are deeply stained with iron and silicate compounds, giving them a rich charcoal-bronze tint.",
        "Deep canyons here are carved by liquid volatile condensates running down during high-cycle condensation periods."
      ]
    },
    {
      id: "greenhouse-vent-field",
      name: "Methane Geothermal Vents",
      coords: { x: 74, y: 66 },
      category: "Volcano",
      elevation: "+120 meters",
      temperature: "145°C (At vent nozzle)",
      description: "Widespread sub-surface volcanic vent chimneys discharging carbon dioxide and methane gases, which are essential for keeping Kepler-186f's atmosphere warm through greenhouse trapping.",
      facts: [
        "Because its parent red dwarf star emits red-spectrum light, these hydrothermal vents are crucial to prevent global glaciation.",
        "Sooty iron oxide crusts surround the vents, forming colorful thermal pools that are premium targets for biosignature probes."
      ]
    }
  ],
  sirius_a: [
    {
      id: "radiative-envelope-surge",
      name: "Radiative Convection Boundary",
      coords: { x: 50, y: 50 },
      category: "Core Feature",
      elevation: "Photospheric plasma limit",
      temperature: "9,940 K",
      description: "The turbulent gaseous outer surface of Sirius A. This highly luminous main-sequence star lacks a deep convective zone like the Sun's, transferring heat primarily through high-energy radiation.",
      facts: [
        "This star is twice as massive as the Sun and produces 25 times more luminosity, burning through fuel at extreme rates.",
        "Spectral absorption lines show high abundances of iron, helium, and metallic elements on the surface."
      ]
    }
  ],
  betelgeuse: [
    {
      id: "supergiant-convection-plume",
      name: "Colossal Convective Supercell",
      coords: { x: 45, y: 40 },
      category: "Core Feature",
      elevation: "+2.5 AU Peak",
      temperature: "3,200 K",
      description: "A gigantic bubbling convective cell on the surface of Betelgeuse. This supercell is so vast that it is larger than the entire orbit of Earth around the Sun.",
      facts: [
        "The convective motions cause extreme, unpredictable fluctuations in the star's overall brightness and shape.",
        "Vast clouds of silicate dust are ejected from these swelling hot plumes, cooling to form deep stellar fog around the binary system."
      ]
    },
    {
      id: "pulsating-envelope-flare",
      name: "Atmospheric Expansion Boundary",
      coords: { x: 55, y: 65 },
      category: "Magnetic Anomaly",
      elevation: "Outer Stellar Halo",
      temperature: "1,800 K",
      description: "The loosely-bound outer atmosphere of Betelgeuse, expanding and contracting violently. Here, radiation pressure is actively stripping mass from the star.",
      facts: [
        "Betelgeuse loses equivalent to one Earth-mass of material every single year through these massive gas surges.",
        "This halo represents the precursor stage to the giant runaway Type-II supernova eruption."
      ]
    }
  ],
  andromeda: [
    {
      id: "spiral-arm-nursery",
      name: "Andromeda Spiral Arm Star Nurseries",
      coords: { x: 65, y: 40 },
      category: "Rift",
      elevation: "Interstellar dust lane",
      temperature: "10 K to 100 K",
      description: "Dense, dark interstellar dust lanes rich in cold hydrogen gas, where cosmic pressure waves trigger gravitational collapse to form thousands of new stars.",
      facts: [
        "The dust is heavily ionized by cluster stars, emitting a bright pinkish emission light in space telescopes.",
        "This spiral arm houses some of the oldest globular clusters in the entire Local Group."
      ]
    }
  ],
  pillars: [
    {
      id: "pillar-head-evaporation",
      name: "Pillar Head Evaporating Gaseous Globule",
      coords: { x: 53, y: 22 },
      category: "Rift",
      elevation: "Pillar Head (Eagle Nebula)",
      temperature: "80 K",
      description: "The ultra-dense star-forming head of the topmost chimney. Here, intense ultraviolet winds from nearby massive stars are actively eroding the gas capsule, showing dense protrusions containing newborn proto-stars.",
      facts: [
        "The wind strips away the lighter gas envelope, leaving trailing fingers of ultra-dense material behind.",
        "Each finger is larger than our entire Solar System, housing embryonic star systems."
      ]
    }
  ],
  sagittarius_a: [
    {
      id: "relativistic-accretion",
      name: "ISCO Relativistic Accretion Zone",
      coords: { x: 42, y: 48 },
      category: "Accretion",
      elevation: "Event Horizon Radius",
      temperature: "10 Million K",
      description: "The Innermost Stable Circular Orbit (ISCO) where gas is compressed by gravitational tidal shear, heating it until it releases massive X-ray bursts.",
      facts: [
        "Matter in this boundary rotates at nearly 30% of the speed of light, experiencing severe gravitational time dilation.",
        "Relativistic Doppler boosting makes the gas rotating toward Earth appear much brighter."
      ]
    },
    {
      id: "gravitational-photon-ring",
      name: "Lensing Photon Ring Boundary",
      coords: { x: 50, y: 50 },
      category: "Accretion",
      elevation: "Photon Sphere",
      temperature: "Quantum Fluctuations",
      description: "A thin, concentric ring of light composed of photons that have been warped into circular orbits around Sgr A* by the extreme gravitational field before escaping to the telescope.",
      facts: [
        "The photon sphere is a region of unstable orbits where light can orbit the black hole multiple times.",
        "Observing this ring enables precision testing of Einstein's Theory of General Relativity in the strong field regime."
      ]
    }
  ],
  m87_blackhole: [
    {
      id: "supermassive-accretion",
      name: "M87* Relativistic Accretion Ring",
      coords: { x: 50, y: 50 },
      category: "Accretion",
      elevation: "Event Horizon Radius",
      temperature: "Billions of Kelvin (Gas plasma)",
      description: "An astronomical ring of plasma orbiting M87* at relativistic speeds, photographed by the global Event Horizon Telescope in 2019.",
      facts: [
        "The black hole's mass is an astonishing 6.5 billion solar masses, with an event horizon larger than the entire orbit of Pluto.",
        "The shadow cast in the ring of light is the direct silhouette of the black hole's event horizon."
      ]
    },
    {
      id: "relativistic-jet-nozzle",
      name: "M87* Relativistic Jet Nozzle",
      coords: { x: 48, y: 15 },
      category: "Magnetic Anomaly",
      elevation: "Magnetic collimation nozzle",
      temperature: "Extremely High (Energetic rays)",
      description: "The collimation zone of a 5,000-light-year long energetic jet, where plasma is propelled out of the supermassive black hole's poles by magnetic fields of tremendous twisting strain.",
      facts: [
        "The jet is composed of electrons and positrons accelerated to near-light speed (highly relativistic).",
        "It glows brightly in radio waves, optical light, and X-rays, venting gargantuan energy out of the host galaxy."
      ]
    }
  ]
};

export interface StellarFacts {
  coreTemp: string;
  fusionStage: string;
  spectralClass: string;
  luminosity: string;
}

export const STELLAR_FACTS: Record<string, StellarFacts> = {
  sun: {
    coreTemp: "15,000,000 K (Hydrogen Core)",
    fusionStage: "Main Sequence (Proton-Proton Chain Fusion)",
    spectralClass: "G2V (Yellow Dwarf Main-Sequence)",
    luminosity: "1.0 L☉ (Solar Base Standard)"
  },
  sirius_a: {
    coreTemp: "22,000,000 K (CNO Dominated Core)",
    fusionStage: "Main Sequence (CNO Cycle Hydrogen Burning)",
    spectralClass: "A1V (White-Blue High Luminosity)",
    luminosity: "25.4 L☉ (Solar Luminosity Equivalents)"
  },
  betelgeuse: {
    coreTemp: "150,000,000 K (Superdense Core)",
    fusionStage: "Core Helium Fusion (Triple-Alpha Carbon Synthesis)",
    spectralClass: "M1-M2Ia-ab (Red Supergiant Giant Phase)",
    luminosity: "126,000 L☉ (Extreme Supergiant Output)"
  }
};

export const getSuggestedDefaults = (bodyId: string, x: number, y: number) => {
  const defaults = {
    name: `Sector-${x}${y}`,
    category: "Crater" as GeologicalHotspot["category"],
    elevation: `${Math.round((x + y) * 95)} m`,
    temperature: "-80°C",
    description: `A brand new coordinates block explored by scholars at ${x}% X and ${y}% Y.`,
    facts: [
      "Spectrophotometry indicates high concentrations of silicates.",
      "Tectonic wave reflection suggests thick planetary crust underneath."
    ]
  };

  const id = bodyId.toLowerCase();
  if (id === "mars") {
    defaults.name = `Ares-Trench-${x}${y}`;
    defaults.category = "Canyon";
    defaults.elevation = `-${Math.round((x + y) * 120)} m`;
    defaults.temperature = "-63°C";
    defaults.description = `Iron-oxide rich sediment canyon discovered at local grid coordinate ${x}N / ${y}E.`;
    defaults.facts = [
      "Contains trace levels of frozen subterranean water ice crystals.",
      "Atmospheric density at floor is 0.08 psi, with dust devils detected."
    ];
  } else if (id === "earth") {
    defaults.name = `Terran-Vortex-${x}${y}`;
    defaults.category = "Ocean";
    defaults.elevation = `-${Math.round((x + y) * 150)} m`;
    defaults.temperature = "4°C";
    defaults.description = `A deep oceanic trench explored under high hydrostatic atmospheric pressures.`;
    defaults.facts = [
      "Hydrothermal abyssal chimney vents are active nearby.",
      "Rich chemotrophic extremophile microbial colonies thrive in total darkness."
    ];
  } else if (id === "jupiter") {
    defaults.name = `Storm-Swirl-${x}${y}`;
    defaults.category = "Storm";
    defaults.elevation = `Cloud Level +${Math.round(x * y)} km`;
    defaults.temperature = "-108°C";
    defaults.description = `A giant Jovian atmospheric storm system swirling with ammonia cloud decks.`;
    defaults.facts = [
      "Intensifying wind shear exceeding 620 km/h recorded.",
      "High frequency radio burst emissions are localized to this convective storm updraft."
    ];
  } else if (id === "saturn") {
    defaults.name = `Anomalous-Ringlet-${x}${y}`;
    defaults.category = "Accretion";
    defaults.elevation = "Ring Plane Zone";
    defaults.temperature = "-139°C";
    defaults.description = `A granular debris accretion belt fragment consisting primarily of pure water ice pebbles.`;
    defaults.facts = [
      "Gravitational density waves are observed propagating from nearby shepherd moons.",
      "Aesthetic ice sheen triggers significant solar reflection."
    ];
  } else if (id === "neptune") {
    defaults.name = `Cyan-Abyss-${x}${y}`;
    defaults.category = "Storm";
    defaults.elevation = `Level -${Math.round(x + y)} km`;
    defaults.temperature = "-201°C";
    defaults.description = `Superionic ice giant ocean boundary layer composed of highly compressed hydrogen and helium.`;
    defaults.facts = [
      "Precipitation of pure microscopic carbon crystals ('diamond rain') is highly probable.",
      "Extreme wind velocity reaching supersonic speeds."
    ];
  } else if (id === "sun") {
    defaults.name = `Sunspot-Corona-${x}${y}`;
    defaults.category = "Magnetic Anomaly";
    defaults.elevation = `Photosphere Surface`;
    defaults.temperature = "5,800 K";
    defaults.description = `A magnetic flux concentration zone with decreased local surface thermal radiation.`;
    defaults.facts = [
      "Intense localized magnetic loop lines exceeding 4,000 Gauss.",
      "Prone to coronal mass ejection (CME) acceleration streams."
    ];
  } else if (id === "betelgeuse") {
    defaults.name = `Supergiant-Plume-${x}${y}`;
    defaults.category = "Core Feature";
    defaults.elevation = `Photospheric Edge`;
    defaults.temperature = "3,500 K";
    defaults.description = `A violent convective boiling plasma supercell on the red supergiant's surface.`;
    defaults.facts = [
      "Pulsating mass loss rate of 10^-6 solar masses annually.",
      "Material extends up to the orbital distance of Jupiter relative to Sun standards."
    ];
  } else if (id === "sirius_a") {
    defaults.name = `Sirius-Corona-${x}${y}`;
    defaults.category = "Core Feature";
    defaults.elevation = `Core boundary +1.2 R☉`;
    defaults.temperature = "9,940 K";
    defaults.description = `Brilliant luminous atmospheric boundary glowing with intense white-blue radiation.`;
    defaults.facts = [
      "Extremely strong ultraviolet ionization emission levels.",
      "Subject to high solar radiation pressure drift velocities."
    ];
  }

  return defaults;
};


