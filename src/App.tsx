/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { jsPDF } from "jspdf";
import {
  Rocket,
  Globe,
  Sun,
  Compass,
  Award,
  Users,
  Terminal,
  Trophy,
  BookOpen,
  CheckCircle,
  XCircle,
  X,
  Play,
  Square,
  Pause,
  UserCheck,
  Plus,
  Radio,
  Clock,
  Send,
  Sparkles,
  HelpCircle,
  Shield,
  MapPin,
  Flame,
  User,
  ExternalLink,
  LogOut
} from "lucide-react";
import {
  COURSES_DATA,
  INITIAL_LEADERBOARD,
  INITIAL_SATELLITES,
  STAR_CONSTELLATIONS,
  MOCK_PROJECTS,
  Course,
  LeaderboardEntry,
  SatelliteInfo,
  SpaceProject
} from "./data";
import { TELESCOPE_DATABASE, TelescopeObject } from "./telescopeData";
import { PLANETARY_HOTSPOTS, GeologicalHotspot, STELLAR_FACTS, getSuggestedDefaults } from "./planetaryHotspots";
import {
  ResponsiveContainer,
  LineChart as ReChartsLineChart,
  Line as ReChartsLine,
  XAxis as ReChartsXAxis,
  YAxis as ReChartsYAxis,
  CartesianGrid as ReChartsCartesianGrid,
  Tooltip as ReChartsTooltip,
  Legend as ReChartsLegend
} from "recharts";

const safeStorage = {
  getItem: (key: string): string | null => {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn("Storage reading restricted: fallback active", e);
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn("Storage writing restricted: fallback active", e);
    }
  },
  clear: (): void => {
    try {
      localStorage.clear();
    } catch (e) {
      console.warn("Storage clear restricted", e);
    }
  }
};

function safeParse<T>(jsonStr: string | null, fallback: T): T {
  if (!jsonStr) return fallback;
  try {
    return JSON.parse(jsonStr) as T;
  } catch (e) {
    console.warn("Storage item parsing failed: fallback active", e);
    return fallback;
  }
}

// Web Audio API Space Telemetry & Booster Synthesizer
let audioCtx: AudioContext | null = null;
function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

const spaceSFX = {
  playTelemetryPing(): void {
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(1150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(750, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch (e) {
      console.warn("Audio telemetry ping failed", e);
    }
  },

  playIgnition(): void {
    try {
      const ctx = getAudioContext();
      const duration = 2.0;
      const bufferSize = ctx.sampleRate * duration;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(70, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(350, ctx.currentTime + duration);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.005, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + duration - 0.2);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      // Add low igniter hum
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(55, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(110, ctx.currentTime + duration);
      const oscGain = ctx.createGain();
      oscGain.gain.setValueAtTime(0.15, ctx.currentTime);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.connect(oscGain);
      oscGain.connect(ctx.destination);

      noise.start();
      osc.start();
      noise.stop(ctx.currentTime + duration);
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio ignition failed", e);
    }
  },

  playLiftoff(): void {
    try {
      const ctx = getAudioContext();
      const duration = 4.5;
      const bufferSize = ctx.sampleRate * duration;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(450, ctx.currentTime);
      filter.frequency.linearRampToValueAtTime(120, ctx.currentTime + duration);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 1.0);
      gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + duration - 0.5);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      // Low rumble osc
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(75, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(38, ctx.currentTime + duration);
      const oscGain = ctx.createGain();
      oscGain.gain.setValueAtTime(0.25, ctx.currentTime);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.connect(oscGain);
      oscGain.connect(ctx.destination);

      noise.start();
      osc.start();
      noise.stop(ctx.currentTime + duration);
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio liftoff failed", e);
    }
  },

  playLaunchSuccess(): void {
    try {
      const ctx = getAudioContext();
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99]; // C Major arpeggio
      notes.forEach((freq, index) => {
        const time = ctx.currentTime + index * 0.12;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(0.1, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.4);

        osc.start(time);
        osc.stop(time + 0.4);
      });
    } catch (e) {
      console.warn("Success audio failed", e);
    }
  },

  playLaunchFailure(): void {
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(320, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(60, ctx.currentTime + 1.2);

      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);

      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch (e) {
      console.warn("Failure audio failed", e);
    }
  }
};

export default function App() {
  // Navigation & Tabs
  const [activeTab, setActiveTab] = useState<"explore" | "astronomy" | "courses" | "sandbox" | "leaderboard" | "dashboard">("explore");
  
  // Storage state with defaults
  const [currentUser, setCurrentUser] = useState<{
    name: string;
    role: "student" | "teacher" | "admin";
    points: number;
    completedQuizzes: string[];
    rank: string;
    avatar: string;
  }>(() => {
    const saved = safeStorage.getItem("ssh_user");
    return safeParse(saved, {
      name: "Guest Cadet",
      role: "student",
      points: 120,
      completedQuizzes: [],
      rank: "Cadet Pioneer",
      avatar: "🪐"
    });
  });

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    const saved = safeStorage.getItem("ssh_leaderboard");
    return safeParse(saved, INITIAL_LEADERBOARD);
  });

  const [satellites, setSatellites] = useState<SatelliteInfo[]>(() => {
    const saved = safeStorage.getItem("ssh_satellites");
    return safeParse(saved, INITIAL_SATELLITES);
  });

  const [projects, setProjects] = useState<SpaceProject[]>(() => {
    const saved = safeStorage.getItem("ssh_projects");
    return safeParse(saved, MOCK_PROJECTS);
  });

  // Interactive Constellation selection
  const [selectedStar, setSelectedStar] = useState<typeof STAR_CONSTELLATIONS[0] | null>(STAR_CONSTELLATIONS[0]);
  
  // Orbit Visualizer states
  const [astronomySubTab, setAstronomySubTab] = useState<"chart" | "orbit" | "telescope">("chart");
  const [visualizerAltitude, setVisualizerAltitude] = useState<number>(2000); // 200km - 36000km
  const [visualizerInclination, setVisualizerInclination] = useState<number>(35); // 0deg - 90deg
  const [orbitAngle, setOrbitAngle] = useState<number>(0);
  const [activeDragging, setActiveDragging] = useState<"none" | "altitude" | "inclination">("none");

  // Telescope Hub states
  const [selectedTelescopeObject, setSelectedTelescopeObject] = useState<TelescopeObject>(TELESCOPE_DATABASE[0]);
  const [telescopeZoom, setTelescopeZoom] = useState<number>(50); // range 1x - 1000x
  const [telescopeSensorMode, setTelescopeSensorMode] = useState<"optical" | "infrared" | "radio-emission">("optical");
  const [telescopeSearch, setTelescopeSearch] = useState<string>("");
  const [telescopeCategoryFilter, setTelescopeCategoryFilter] = useState<string>("All");

  // Surface Exploration states
  const [isSurfaceModalOpen, setIsSurfaceModalOpen] = useState<boolean>(false);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(null);
  const [isSphereHovered, setIsSphereHovered] = useState<boolean>(false);
  const [customHotspots, setCustomHotspots] = useState<Record<string, GeologicalHotspot[]>>(() => {
    try {
      const stored = localStorage.getItem("scholars_custom_hotspots");
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  // Draft variables for adding/exploring custom coordinates
  const [newHotspotCoords, setNewHotspotCoords] = useState<{ x: number; y: number } | null>(null);
  const [newHotspotName, setNewHotspotName] = useState<string>("");
  const [newHotspotCategory, setNewHotspotCategory] = useState<GeologicalHotspot["category"]>("Crater");
  const [newHotspotElevation, setNewHotspotElevation] = useState<string>("");
  const [newHotspotTemp, setNewHotspotTemp] = useState<string>("");
  const [newHotspotDesc, setNewHotspotDesc] = useState<string>("");

  // Auto-Tour states
  const [isAutoTourActive, setIsAutoTourActive] = useState<boolean>(false);
  const [tourCountdown, setTourCountdown] = useState<number>(100);

  // Manual sphere rotation states
  const [sphereRotationX, setSphereRotationX] = useState<number>(0);
  const [sphereRotationY, setSphereRotationY] = useState<number>(0);
  const [isDraggingSphere, setIsDraggingSphere] = useState<boolean>(false);
  const [dragPointerStart, setDragPointerStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragRotationStart, setDragRotationStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hasSphereBeenDragged, setHasSphereBeenDragged] = useState<boolean>(false);

  const handleOrbitPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (activeDragging === "none") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;

    // Convert coordinates to standard 400x400 space
    const svgX = (clientX / rect.width) * 400;
    const svgY = (clientY / rect.height) * 400;

    if (activeDragging === "altitude") {
      // Altitude handle slides on horizontal axis from x=260 to x=375
      const trackX = svgX - 260;
      const ratio = Math.min(Math.max(trackX / 115, 0), 1);
      const newAlt = Math.round(200 + ratio * (36000 - 200));
      setVisualizerAltitude(newAlt);
    } else if (activeDragging === "inclination") {
      // Inclination uses polar angle around central barycenter (200, 200)
      const dx = svgX - 200;
      const dy = 200 - svgY; // Invert SVG vertical axis
      
      let angleRad = Math.atan2(dy, dx);
      let angleDeg = (angleRad * 180) / Math.PI;
      
      // we only care about 0 to 90 degrees vertical quadrant
      if (angleDeg < 0) angleDeg = 0;
      if (angleDeg > 90) angleDeg = 90;
      
      setVisualizerInclination(Math.round(angleDeg));
    }
  };

  const handleOrbitPointerUp = () => {
    setActiveDragging("none");
  };
  
  // Course Reader states
  const [selectedCourse, setSelectedCourse] = useState<Course>(COURSES_DATA[0]);
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  
  // Interactive Quiz states
  const [quizActive, setQuizActive] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswerIndex, setSelectedAnswerIndex] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Sandbox Rocket Launch parameters
  const [rocketName, setRocketName] = useState("SADAT-BOOSTER I");
  const [fuelPayload, setFuelPayload] = useState(70); // in percentage
  const [liveLaunchFuel, setLiveLaunchFuel] = useState(70);
  const [stages, setStages] = useState(2);
  const [engineType, setEngineType] = useState("Cryogenic LH2/LOX");
  const [nozzleType, setNozzleType] = useState("Bell Nozzle (Optimized)");
  const [launching, setLaunching] = useState(false);
  const [launchProgress, setLaunchProgress] = useState(0);
  const [launchTelemetry, setLaunchTelemetry] = useState<string[]>([]);
  const [launchSuccess, setLaunchSuccess] = useState<boolean | null>(null);

  // Advanced Step-by-Step Build & Flight Sandbox parameters
  const [sandboxBuildMode, setSandboxBuildMode] = useState<"guided" | "expert">("guided");
  const [guidedBuildStep, setGuidedBuildStep] = useState<number>(1);
  const [launchControlMode, setLaunchControlMode] = useState<"autopilot" | "manual">("autopilot");
  const [manualLaunchStep, setManualLaunchStep] = useState<number>(0); // 0: standby, 1: ignition, 2: max-q, 3: separation, 4: payload, 5: final orbit
  const [launchElapsedTime, setLaunchElapsedTime] = useState<number>(0);
  const [launchAltitudeTimeline, setLaunchAltitudeTimeline] = useState<{ time: number; altitude: number; velocity: number; fuel: number; stage: string }[]>([]);
  const [sandboxViewMode, setSandboxViewMode] = useState<"visualizer" | "telemetryChart">("visualizer");

  useEffect(() => {
    if (!launching) {
      setLiveLaunchFuel(fuelPayload);
    }
  }, [fuelPayload, launching]);

  // Real-time smooth fuel depletion animation during launch
  useEffect(() => {
    if (!launching) return;
    
    // Satisfies success condition (>=50% fuel & >= 2 stages) or runs to empty (crashes)
    const isSuccess = fuelPayload >= 50 && stages >= 2;
    const targetEndFuel = isSuccess ? Math.max(5, Math.round(fuelPayload * 0.08)) : 0;
    
    const durationMs = 7200; // 6 stages * 1200ms
    const tickIntervalMs = 40;
    const stepsCount = durationMs / tickIntervalMs;
    const fuelDeltaPerStep = (fuelPayload - targetEndFuel) / stepsCount;
    
    let currentF = fuelPayload;
    const timer = setInterval(() => {
      currentF = Math.max(targetEndFuel, currentF - fuelDeltaPerStep);
      setLiveLaunchFuel(Math.round(currentF));
    }, tickIntervalMs);
    
    return () => clearInterval(timer);
  }, [launching, fuelPayload, stages]);

  // Real-time telemetry tick update for Autopilot launch
  useEffect(() => {
    if (!launching || launchControlMode !== "autopilot") {
      return;
    }
    
    // Clear old telemetry history
    setLaunchAltitudeTimeline([]);
    setLaunchElapsedTime(0);
    
    const isSuccess = fuelPayload >= 50 && stages >= 2;
    const targetEndFuel = isSuccess ? Math.max(5, Math.round(fuelPayload * 0.08)) : 0;
    const totalDuration = 7.2; // seconds
    const tickIntervalMs = 150; // ms
    
    let elapsed = 0;
    const ticker = setInterval(() => {
      elapsed = Number((elapsed + 0.15).toFixed(2));
      if (elapsed > totalDuration) {
        clearInterval(ticker);
        return;
      }
      
      setLaunchElapsedTime(elapsed);
      
      // Calculate active stage
      let activeStageString = "Stage 1";
      if (stages === 2) {
        activeStageString = elapsed < 3.6 ? "Booster Stage 1" : "Upper Stage 2";
      } else if (stages === 3) {
        if (elapsed < 2.4) activeStageString = "Heavy Stage 1";
        else if (elapsed < 4.8) activeStageString = "Core Stage 2";
        else activeStageString = "Upper Stage 3";
      }

      // Compute fuel inline for the chart data point
      const currentFuel = isSuccess 
        ? Math.max(targetEndFuel, Math.round(fuelPayload - (fuelPayload - targetEndFuel) * (elapsed / totalDuration)))
        : Math.max(0, Math.round(fuelPayload - (fuelPayload * (elapsed / (totalDuration * 0.6)))));

      // Compute altitude / velocity
      let computedAlt = 0;
      let computedVel = 0;
      
      if (isSuccess) {
        computedAlt = Math.round(320 * Math.pow(elapsed / totalDuration, 2.2));
        computedVel = Number((7.82 * Math.pow(elapsed / totalDuration, 1.4)).toFixed(2));
      } else {
        const powerCoeff = fuelPayload / 65;
        computedAlt = Math.max(0, Math.round(8.5 * elapsed * (totalDuration - elapsed) * powerCoeff));
        computedVel = Number((Math.abs(3.6 - elapsed) * 1.1 + 0.4).toFixed(2));
        if (computedAlt === 0 && elapsed > 4.0) {
          computedVel = 0;
        }
      }
      
      setLaunchAltitudeTimeline(prev => [
        ...prev,
        {
          time: elapsed,
          altitude: computedAlt,
          velocity: computedVel,
          fuel: currentFuel,
          stage: activeStageString
        }
      ]);
      
    }, tickIntervalMs);
    
    return () => clearInterval(ticker);
  }, [launching, launchControlMode, fuelPayload, stages]);

  // User Accounts Database for login/registration
  const [accounts, setAccounts] = useState<any[]>(() => {
    try {
      const stored = localStorage.getItem("ssh_accounts");
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.warn("Failed to load accounts", e);
    }
    const seed = [
      {
        username: "student",
        password: "student",
        name: "Dia Sen",
        role: "student",
        points: 220,
        completedQuizzes: ["q-propulsion"],
        rank: "Space Cadet Scholar",
        avatar: "🧑‍🚀"
      },
      {
        username: "teacher",
        password: "teacher",
        name: "Instructor Sanyal",
        role: "teacher",
        points: 640,
        completedQuizzes: ["q-propulsion", "q-orbit"],
        rank: "Program Instructor",
        avatar: "📡"
      },
      {
        username: "admin",
        password: "admin",
        name: "Director Tanvir",
        role: "admin",
        points: 999,
        completedQuizzes: ["q-propulsion", "q-orbit"],
        rank: "Director & Founder",
        avatar: "🌌"
      }
    ];
    localStorage.setItem("ssh_accounts", JSON.stringify(seed));
    return seed;
  });

  const [authTab, setAuthTab] = useState<"login" | "register">("login");
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regFullName, setRegFullName] = useState("");
  const [regRoleSelect, setRegRoleSelect] = useState<"student" | "teacher">("student");
  const [authError, setAuthError] = useState("");
  const [isSatHovered, setIsSatHovered] = useState<boolean>(false);

  // Registration & Switch states
  const [regName, setRegName] = useState("");
  const [regRole, setRegRole] = useState<"student" | "teacher" | "admin">("student");
  const [showRegModal, setShowRegModal] = useState(false);

  // Teacher feedback inputs
  const [editingFeedback, setEditingFeedback] = useState<string>("");
  const [selectedProjectForGrade, setSelectedProjectForGrade] = useState<string | null>(null);

  // Certificate Name Builder
  const [certNameInput, setCertNameInput] = useState("");
  const [showCertPreview, setShowCertPreview] = useState(false);
  const [certCourseTitle, setCertCourseTitle] = useState("");

  const [notification, setNotification] = useState<{ message: string; type: "success" | "info" | "error" | null }>({ message: "", type: null });

  useEffect(() => {
    if (notification.message) {
      const timer = setTimeout(() => {
        setNotification({ message: "", type: null });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Satellite orbiting animation cycle based on physical speed
  useEffect(() => {
    const R_EARTH = 6371;
    const MU = 3.986004e14;
    const semiMajorM = (R_EARTH + visualizerAltitude) * 1000;
    const velocityMps = Math.sqrt(MU / semiMajorM);
    const velocityKms = velocityMps / 1000;

    let animId: number;
    const tick = () => {
      // Speed factor proportional to the satellite's orbital physical speed
      const speedFactor = (velocityKms / 7.6) * 1.5;
      setOrbitAngle(prev => (prev + speedFactor) % 360);
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [visualizerAltitude]);

  // Persist states to local storage
  useEffect(() => {
    safeStorage.setItem("ssh_user", JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    safeStorage.setItem("ssh_leaderboard", JSON.stringify(leaderboard));
  }, [leaderboard]);

  useEffect(() => {
    safeStorage.setItem("ssh_satellites", JSON.stringify(satellites));
  }, [satellites]);

  useEffect(() => {
    safeStorage.setItem("ssh_projects", JSON.stringify(projects));
  }, [projects]);

  // Auto-tour scheduler
  useEffect(() => {
    if (!isSurfaceModalOpen) {
      if (isAutoTourActive) {
        setIsAutoTourActive(false);
      }
      return;
    }

    if (!isAutoTourActive) return;

    // Get current target's hotspot list
    const baseHotspots = PLANETARY_HOTSPOTS[selectedTelescopeObject.id.toLowerCase()] || [];
    const userHotspots = customHotspots[selectedTelescopeObject.id.toLowerCase()] || [];
    const tourHotspots = [...baseHotspots, ...userHotspots];

    if (tourHotspots.length === 0) {
      setIsAutoTourActive(false);
      return;
    }

    // Interval to count down progress or cycle hotspots
    // If we want a clean countdown from 100 to 0 every 4.5 seconds,
    // we can update every 100ms by subtracting 2.222 (since 45 * 100ms = 4500ms, and 100 / 45 = 2.222)
    const intervalTime = 100;
    const decrement = 100 / (4500 / intervalTime); 

    const interval = setInterval(() => {
      setTourCountdown((prev) => {
        if (prev <= 1) {
          // Time's up! Advance to next hotspot
          setSelectedHotspotId((currId) => {
            const index = tourHotspots.findIndex((h) => h.id === currId);
            const nextIdx = (index + 1) % tourHotspots.length;
            const nextHotspot = tourHotspots[nextIdx];
            if (nextHotspot) {
              spaceSFX.playTelemetryPing();
              return nextHotspot.id;
            }
            return currId;
          });
          return 100; // Reset countdown
        }
        return prev - decrement;
      });
    }, intervalTime);

    return () => clearInterval(interval);
  }, [isAutoTourActive, isSurfaceModalOpen, selectedTelescopeObject, customHotspots]);

  // Smoothly center the active hotspot when selection or object changes
  useEffect(() => {
    if (!isSurfaceModalOpen) return;
    const baseHotspots = PLANETARY_HOTSPOTS[selectedTelescopeObject.id.toLowerCase()] || [];
    const userHotspots = customHotspots[selectedTelescopeObject.id.toLowerCase()] || [];
    const hotspots = [...baseHotspots, ...userHotspots];
    const activeHotspot = hotspots.find(h => h.id === selectedHotspotId) || hotspots.find(h => h.id === baseHotspots[0]?.id) || hotspots[0];
    
    if (activeHotspot && !isDraggingSphere) {
      // Scale x (0-100) and y (0-100) to degrees. 
      // 50% is center (0 deg).
      const targetY = -(activeHotspot.coords.x - 50) * 3.6;
      const targetX = (activeHotspot.coords.y - 50) * 1.8;
      
      setSphereRotationY(targetY);
      setSphereRotationX(targetX);
    }
  }, [selectedHotspotId, selectedTelescopeObject, customHotspots, isDraggingSphere, isSurfaceModalOpen]);

  // Handle lesson completion rewards
  const completeLesson = (lessonId: string) => {
    if (!completedLessons.includes(lessonId)) {
      const updated = [...completedLessons, lessonId];
      setCompletedLessons(updated);
      
      const ptsEarned = 25;
      const updatedUser = {
        ...currentUser,
        points: currentUser.points + ptsEarned
      };
      
      // Update Cadet rank based on score milestones
      updatedUser.rank = getRankTitle(updatedUser.points);
      setCurrentUser(updatedUser);
      updateLeaderboardPoints(currentUser.name, updatedUser.points);
    }
  };

  const getRankTitle = (points: number) => {
    if (points >= 800) return "Mission Commander";
    if (points >= 500) return "Satellite Designer";
    if (points >= 300) return "Astro-Physicist Scholar";
    if (points >= 150) return "Space Cadet Scholar";
    return "Cadet Pioneer";
  };

  const updateLeaderboardPoints = (name: string, points: number) => {
    setLeaderboard(prev => {
      const idx = prev.findIndex(item => item.name === name);
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], points: points };
        return copy.sort((a, b) => b.points - a.points);
      } else {
        const newEntry: LeaderboardEntry = {
          id: `lb-custom-${Date.now()}`,
          name: name,
          rank: getRankTitle(points),
          role: "student",
          points: points,
          completedQuizzes: currentUser.completedQuizzes.length,
          badge: "🚀 Active Explorer"
        };
        return [...prev, newEntry].sort((a, b) => b.points - a.points);
      }
    });
  };

  // Switch role to experience and evaluate all levels
  const handleRapidLogin = (role: "student" | "teacher" | "admin", name: string) => {
    const defaultPoints = role === "student" ? 220 : role === "teacher" ? 640 : 999;
    const profile = {
      name,
      role,
      points: defaultPoints,
      completedQuizzes: role === "student" ? ["q-propulsion"] : ["q-propulsion", "q-orbit"],
      rank: role === "student" ? "Space Cadet Scholar" : role === "teacher" ? "Program Instructor" : "Director & Founder",
      avatar: role === "student" ? "🧑‍🚀" : role === "teacher" ? "📡" : "🌌"
    };
    setCurrentUser(profile);
    updateLeaderboardPoints(name, defaultPoints);
  };

  const downloadCertificateAsPDF = () => {
    try {
      const doc = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4"
      });

      const width = doc.internal.pageSize.getWidth();
      const height = doc.internal.pageSize.getHeight();

      // 1. Solid Dark Space Background
      doc.setFillColor(9, 9, 11); // zinc-950
      doc.rect(0, 0, width, height, "F");

      // 2. Stars / Space background textures - subtle golden dots for stars
      doc.setFillColor(234, 179, 8); // gold
      for (let i = 0; i < 60; i++) {
        const rx = Math.random() * (width - 10) + 5;
        const ry = Math.random() * (height - 10) + 5;
        const radius = Math.random() * 0.4 + 0.15;
        doc.circle(rx, ry, radius, "F");
      }

      // Add colorful nebula dust circles (semi-transparent helper / radial feel)
      doc.setFillColor(6, 182, 212); // cyan-500
      for (let i = 0; i < 3; i++) {
        const rx = Math.random() * (width - 40) + 20;
        const ry = Math.random() * (height - 40) + 20;
      }

      // 3. Double golden border
      doc.setDrawColor(234, 179, 8); // gold #eab308
      doc.setLineWidth(1.2);
      doc.rect(10, 10, width - 20, height - 20, "S");

      doc.setDrawColor(63, 63, 70); // zinc-700
      doc.setLineWidth(0.4);
      doc.rect(12, 12, width - 24, height - 24, "S");

      // 4. Gold Seal Watermark in the corner (faded circle badge)
      doc.setDrawColor(234, 179, 8);
      doc.setLineWidth(0.3);
      // Draw outer dotted/slashed circle for seal
      const cx = width - 35;
      const cy = 35;
      doc.circle(cx, cy, 14, "S");
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(5);
      doc.setTextColor(115, 115, 115);
      doc.text("TS OFFICE", cx, cy - 6, { align: "center" });
      
      doc.setFont("times", "bold");
      doc.setFontSize(14);
      doc.setTextColor(234, 179, 8);
      doc.text("TS", cx, cy + 2, { align: "center" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(5);
      doc.setTextColor(115, 115, 115);
      doc.text("VERIFIED SEAL", cx, cy + 8, { align: "center" });

      // 5. Header: organization
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(234, 179, 8);
      doc.text("TS SPACE PROGRAM ACADEMY", width / 2, 26, { align: "center" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(161, 161, 170);
      doc.text("FOUNDER & PROGRAM DIRECTOR: TANVIR SADAT", width / 2, 32, { align: "center" });

      // Decorative line
      doc.setDrawColor(234, 179, 8);
      doc.setLineWidth(0.4);
      doc.line(width / 2 - 40, 36, width / 2 + 40, 36);

      // 6. Main Title
      doc.setFont("times", "italic");
      doc.setFontSize(26);
      doc.setTextColor(255, 255, 255);
      doc.text("Certificate of Orbit Competency", width / 2, 52, { align: "center" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(161, 161, 170); // zinc-405
      doc.text("This certifies that aspiring cadet", width / 2, 66, { align: "center" });

      // 7. Cadet Name
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(250, 204, 21); // yellow-400
      const cadetName = (certNameInput || currentUser.name || "Guest Cadet").trim();
      doc.text(cadetName, width / 2, 82, { align: "center" });

      // Underline name
      doc.setDrawColor(234, 179, 8);
      doc.setLineWidth(0.5);
      doc.line(width / 2 - 50, 88, width / 2 + 50, 88);

      // 8. Description statement
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(212, 212, 216); // zinc-300
      doc.text("has successfully passed all aerospace examination materials, completed technical readings,", width / 2, 102, { align: "center" });
      doc.text("and registered acceptable staging diagnostics benchmarks for:", width / 2, 108, { align: "center" });

      // 9. Course Name
      doc.setFont("courier", "bold");
      doc.setFontSize(14);
      doc.setTextColor(34, 211, 238); // cyan-400
      doc.text(certCourseTitle || "Foundations of Rocket Propulsion", width / 2, 122, { align: "center" });

      // 10. Seal badge representation
      doc.setDrawColor(34, 211, 238);
      doc.setLineWidth(0.4);
      doc.rect(width / 2 - 12, 134, 24, 8, "S");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);
      doc.setTextColor(34, 211, 238);
      doc.text("ORBIT VERIFIED", width / 2, 140, { align: "center" });

      // 11. Registry Signatures Row
      doc.setDrawColor(39, 39, 42); // zinc-800
      doc.setLineWidth(0.3);
      doc.line(30, 168, width - 30, 168);

      // Left Signature column: UUID
      doc.setFont("courier", "normal");
      doc.setFontSize(8);
      doc.setTextColor(115, 115, 115);
      doc.text("Registry UUID:", 30, 176);
      doc.setFont("courier", "bold");
      doc.setTextColor(161, 161, 170);
      doc.text(`TS-SSH-${Math.floor(Math.random() * 800000 + 100000)}`, 30, 182);

      // Right Signature column: Director Signature
      doc.setFont("times", "bolditalic");
      doc.setFontSize(14);
      doc.setTextColor(234, 179, 8);
      doc.text("Tanvir Sadat", width - 30, 176, { align: "right" });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(115, 115, 115);
      doc.text("Director Clearance Seal", width - 30, 182, { align: "right" });

      // Save File
      const sanitizedName = cadetName.toLowerCase().replace(/[^a-z0-9]/g, "-");
      doc.save(`TS-Space-Certificate-${sanitizedName || "cadet"}.pdf`);
      setNotification({ message: "🏆 Certificate downloaded as PDF successfully!", type: "success" });
    } catch (error) {
      console.error("PDF generation failed:", error);
      setNotification({ message: "❌ Failed to generate PDF. Please try again.", type: "error" });
    }
  };

  // Perform User Sign-up Registration
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim()) {
      setErrorMessage("Please input a valid cadet name.");
      return;
    }
    const profile = {
      name: regName.trim(),
      role: regRole,
      points: regRole === "student" ? 100 : 500,
      completedQuizzes: [],
      rank: regRole === "student" ? "Cadet Pioneer" : regRole === "teacher" ? "Program Instructor" : "Director & Founder",
      avatar: regRole === "student" ? "✨" : regRole === "teacher" ? "🔮" : "👑"
    };
    setCurrentUser(profile);
    updateLeaderboardPoints(profile.name, profile.points);
    setRegName("");
    setShowRegModal(false);
    setErrorMessage("");
    setActiveTab("dashboard");
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername.trim() || !loginPassword.trim()) {
      setAuthError("Please provide both Username and Security Password.");
      return;
    }
    
    const matched = accounts.find(
      (acc) => acc.username.toLowerCase() === loginUsername.trim().toLowerCase() && acc.password === loginPassword
    );
    
    if (matched) {
      const profile = {
        name: matched.name,
        role: matched.role as "student" | "teacher" | "admin",
        points: matched.points || 120,
        completedQuizzes: matched.completedQuizzes || [],
        rank: matched.rank || (matched.role === "student" ? "Cadet Pioneer" : "Program Instructor"),
        avatar: matched.avatar || (matched.role === "student" ? "🪐" : "📡")
      };
      setCurrentUser(profile);
      safeStorage.setItem("ssh_user", JSON.stringify(profile));
      setLoginUsername("");
      setLoginPassword("");
      setAuthError("");
      setNotification({ message: `🚀 Access Granted! Welcome back, ${profile.name}!`, type: "success" });
    } else {
      setAuthError("🚨 INVALID CREDENTIALS. Security handshake failed.");
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regUsername.trim() || !regPassword.trim() || !regFullName.trim()) {
      setAuthError("All registration fields are required.");
      return;
    }

    const usernameLower = regUsername.trim().toLowerCase();
    const exists = accounts.some((acc) => acc.username.toLowerCase() === usernameLower);
    if (exists) {
      setAuthError("🚨 SECURITY ERROR: Username already registered in system.");
      return;
    }

    const defaultPoints = regRoleSelect === "student" ? 100 : 500;
    const defaultRank = regRoleSelect === "student" ? "Cadet Pioneer" : "Program Instructor";
    const defaultAvatar = regRoleSelect === "student" ? "✨" : "📡";

    const newAccount = {
      username: usernameLower,
      password: regPassword,
      name: regFullName.trim(),
      role: regRoleSelect,
      points: defaultPoints,
      completedQuizzes: [],
      rank: defaultRank,
      avatar: defaultAvatar
    };

    const updatedAccounts = [...accounts, newAccount];
    setAccounts(updatedAccounts);
    localStorage.setItem("ssh_accounts", JSON.stringify(updatedAccounts));

    const profile = {
      name: newAccount.name,
      role: newAccount.role as "student" | "teacher" | "admin",
      points: newAccount.points,
      completedQuizzes: [],
      rank: newAccount.rank,
      avatar: newAccount.avatar
    };

    setCurrentUser(profile);
    safeStorage.setItem("ssh_user", JSON.stringify(profile));
    updateLeaderboardPoints(profile.name, profile.points);

    setRegUsername("");
    setRegPassword("");
    setRegFullName("");
    setAuthError("");
    setNotification({ message: `🎉 Account registered successfully! Welcome aboard, ${profile.name}!`, type: "success" });
  };

  const handleLogout = () => {
    const guest = {
      name: "Guest Cadet",
      role: "student" as const,
      points: 120,
      completedQuizzes: [],
      rank: "Cadet Pioneer",
      avatar: "🪐"
    };
    setCurrentUser(guest);
    safeStorage.setItem("ssh_user", JSON.stringify(guest));
    setNotification({ message: "👋 Logged out of Space Scholars Hub correctly.", type: "success" });
  };

  // Handle Interactive Quiz Navigation
  const startQuiz = (course: Course) => {
    setSelectedCourse(course);
    setQuizActive(true);
    setCurrentQuestionIndex(0);
    setSelectedAnswerIndex(null);
    setQuizScore(0);
    setQuizCompleted(false);
  };

  const handleSelectAnswer = (index: number) => {
    setSelectedAnswerIndex(index);
  };

  const handleNextQuestion = () => {
    if (selectedAnswerIndex === null) return;

    const isCorrect = selectedAnswerIndex === selectedCourse.quiz.questions[currentQuestionIndex].correctAnswerIndex;
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
    }

    if (currentQuestionIndex + 1 < selectedCourse.quiz.questions.length) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswerIndex(null);
    } else {
      // Calculate final outcomes
      setQuizCompleted(true);
      const passed = (quizScore + (isCorrect ? 1 : 0)) >= Math.ceil(selectedCourse.quiz.questions.length * 0.7);
      
      if (passed) {
        const isNewCompletion = !currentUser.completedQuizzes.includes(selectedCourse.quiz.id);
        const reward = isNewCompletion ? selectedCourse.quiz.pointsReward : 20;
        
        const updatedQuizzes = isNewCompletion 
          ? [...currentUser.completedQuizzes, selectedCourse.quiz.id]
          : currentUser.completedQuizzes;

        const finalPoints = currentUser.points + reward;
        setCurrentUser(prev => ({
          ...prev,
          points: finalPoints,
          completedQuizzes: updatedQuizzes,
          rank: getRankTitle(finalPoints)
        }));
        
        // Update Leaderboard entry count and points
        setLeaderboard(prev => {
          const idx = prev.findIndex(item => item.name === currentUser.name);
          if (idx !== -1) {
            const copy = [...prev];
            copy[idx] = { 
              ...copy[idx], 
              points: finalPoints, 
              completedQuizzes: updatedQuizzes.length,
              rank: getRankTitle(finalPoints)
            };
            return copy.sort((a, b) => b.points - a.points);
          }
          return prev;
        });
      }
    }
  };

  // Rocket ignition sequence sandbox calculator
  const triggerLaunch = () => {
    if (launching) return;

    setLaunchAltitudeTimeline([]);
    setLaunchElapsedTime(0);

    if (launchControlMode === "manual") {
      setLaunching(true);
      setLaunchProgress(0);
      setLaunchSuccess(null);
      setManualLaunchStep(1);
      setLaunchTelemetry([
        "MANUAL CONTROL SEQUENCE RECONSTRUCTED.",
        "System initiated in step-by-step flight procedure mode.",
        "T-Minus 10s... Press the [🔥 IGNITE PAYLOAD CORE] button to start ignition."
      ]);
      spaceSFX.playTelemetryPing();
      return;
    }

    setLaunching(true);
    setLaunchProgress(0);
    setLaunchSuccess(null);
    setLaunchTelemetry([
      "T-Minus 10s... Primary electrical loops checked.",
      "T-Minus 6s... Recirculation flow valves open.",
      "T-Minus 3s... Igniter system armed.",
      "0s... LIFT-OFF! TS Propulsion core operational."
    ]);

    // Play rocket ignition sfx immediately
    spaceSFX.playIgnition();

    // Trigger liftoff sound slightly later when clearance starts
    setTimeout(() => {
      spaceSFX.playLiftoff();
    }, 1200);

    const steps = [
      { progress: 15, msg: "Clearing gantry launchpad tower. Rocket velocity: 160 m/s." },
      { progress: 35, msg: `Atmospheric Max-Q reached. Fuel load: ${Math.round(fuelPayload * 0.7)}% remaining.` },
      { progress: 55, msg: `Stage 1 separation sequence confirmed. Core booster coasting.` },
      { progress: 75, msg: `${engineType} ignition validated. Nozzle angle adjusted.` },
      { progress: 90, msg: "Releasing upper protective payload fairings." },
      { progress: 100, msg: "Orbical insertion test calculation complete." }
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < steps.length) {
        setLaunchProgress(steps[i].progress);
        setLaunchTelemetry(prev => [...prev, `[TELEMETRY] ${steps[i].msg}`]);
        // Play telemetry ping bleep!
        spaceSFX.playTelemetryPing();
        i++;
      } else {
        clearInterval(interval);
        
        // Evaluate success criteria
        // Needs adequate fuel and standard configuration
        const isSuccess = fuelPayload >= 50 && stages >= 2;
        setLaunchSuccess(isSuccess);
        
        if (isSuccess) {
          // Play launch success space chime arpeggio
          spaceSFX.playLaunchSuccess();
          setLaunchTelemetry(prev => [
            ...prev,
            "SUCCESS: Safe orbit insertion verified at 320km perigee altitude!",
            "TS Space Program telemetry monitors show green status.",
            "Awarded +50 Space Points for dynamic aerospace engineering!"
          ]);
          setCurrentUser(prev => {
            const finalPoints = prev.points + 50;
            return {
              ...prev,
              points: finalPoints,
              rank: getRankTitle(finalPoints)
            };
          });
          updateLeaderboardPoints(currentUser.name, currentUser.points + 50);

          // Add a new project submission automatically
          const newProj: SpaceProject = {
            id: `proj-${Date.now()}`,
            studentName: currentUser.name,
            title: `${rocketName} Launch Configuration`,
            type: "Rocket Propulsive Setup",
            status: "APPROVED",
            parameters: {
              fuel: fuelPayload * 100,
              stages: stages,
              propulsion: engineType,
              payload: `Simulated satellite orbital run`
            },
            score: 85 + Math.round(Math.random() * 15),
            feedback: "Automated test ignition approved. Splended orbit trajectories!",
            submittedAt: new Date().toISOString().split("T")[0]
          };
          setProjects(prev => [newProj, ...prev]);

        } else {
          // Play launch failure sub-orbital descending alarm
          spaceSFX.playLaunchFailure();
          setLaunchTelemetry(prev => [
            ...prev,
            "CRITICAL WARNING: Thrust profile insufficient for structural gravity well.",
            "Result: Sub-orbital payload failure. Revise staging fuel limits."
          ]);
        }
        setLaunching(false);
      }
    }, 1200);
  };

  const generateManualStepTelemetryData = (step: number) => {
    const isSuccess = fuelPayload >= 50 && stages >= 2;
    const totalDuration = 7.2;
    const stepDuration = 1.2; // 1.2s per step
    
    const startT = (step - 1) * stepDuration;
    const endT = step * stepDuration;
    
    const newPoints: { time: number; altitude: number; velocity: number; fuel: number; stage: string }[] = [];
    const targetEndFuel = isSuccess ? Math.max(5, Math.round(fuelPayload * 0.08)) : 0;
    
    for (let t = startT; t <= endT; t = Number((t + 0.2).toFixed(1))) {
      const elapsed = t;
      const currentFuel = isSuccess 
        ? Math.max(targetEndFuel, Math.round(fuelPayload - (fuelPayload - targetEndFuel) * (elapsed / totalDuration)))
        : Math.max(0, Math.round(fuelPayload - (fuelPayload * (elapsed / (totalDuration * 0.6)))));

      let activeStageString = "Stage 1";
      if (stages === 2) {
        activeStageString = elapsed < 3.6 ? "Booster Stage 1" : "Upper Stage 2";
      } else if (stages === 3) {
        if (elapsed < 2.4) activeStageString = "Heavy Stage 1";
        else if (elapsed < 4.8) activeStageString = "Core Stage 2";
        else activeStageString = "Upper Stage 3";
      }

      let computedAlt = 0;
      let computedVel = 0;
      
      if (isSuccess) {
        computedAlt = Math.round(320 * Math.pow(elapsed / totalDuration, 2.2));
        computedVel = Number((7.82 * Math.pow(elapsed / totalDuration, 1.4)).toFixed(2));
      } else {
        const powerCoeff = fuelPayload / 65;
        computedAlt = Math.max(0, Math.round(8.5 * elapsed * (totalDuration - elapsed) * powerCoeff));
        computedVel = Number((Math.abs(3.6 - elapsed) * 1.1 + 0.4).toFixed(2));
        if (computedAlt === 0 && elapsed > 4.0) {
          computedVel = 0;
        }
      }
      
      newPoints.push({
        time: elapsed,
        altitude: computedAlt,
        velocity: computedVel,
        fuel: currentFuel,
        stage: activeStageString
      });
    }
    
    setLaunchAltitudeTimeline(prev => {
      const filtered = prev.filter(p => p.time < startT);
      return [...filtered, ...newPoints];
    });
  };

  const advanceManualLaunchStep = () => {
    if (!launching) return;
    
    const nextStep = manualLaunchStep + 1;
    setManualLaunchStep(nextStep);
    
    // Generate corresponding realtime chart telemetry points step-by-step
    generateManualStepTelemetryData(nextStep - 1);
    
    // Play telemetry ping
    spaceSFX.playTelemetryPing();
    
    if (nextStep === 2) {
      // Ignition & Liftoff preparation
      setLaunchProgress(15);
      spaceSFX.playIgnition();
      setLaunchTelemetry(prev => [
        ...prev,
        "[MANUAL STAGE 1] Core spark ignited. High pressure LH2 propellant flow locked.",
        "[TELEMETRY] Core booster combustion pressure nominal. Ready to release mechanical clamps."
      ]);
    } else if (nextStep === 3) {
      // Liftoff & Ascent
      setLaunchProgress(35);
      spaceSFX.playLiftoff();
      setLaunchTelemetry(prev => [
        ...prev,
        "[MANUAL STAGE 2] Launch clamps released! LIFT-OFF achieved.",
        `[TELEMETRY] Velocity: 220 m/s and climbing. Altitude: 12km. Heading 90 East. Fuel Load: ${Math.round(liveLaunchFuel * 0.8)}%`
      ]);
    } else if (nextStep === 4) {
      // Max-Q stress corridor
      setLaunchProgress(55);
      setLaunchTelemetry(prev => [
        ...prev,
        "[MANUAL STAGE 3] Rocket entering transonic Max-Q boundary.",
        "[TELEMETRY] Aerodynamic pressure peaks. Maintaining constant gimbal vector parameters."
      ]);
    } else if (nextStep === 5) {
      // separation & Stage 2
      setLaunchProgress(75);
      // Play a separation sound effect optionally
      spaceSFX.playIgnition(); 
      setLaunchTelemetry(prev => [
        ...prev,
        "[MANUAL STAGE 4] Booster burnout detected. Jettison Stage 1 casing authorized.",
        `[TELEMETRY] Casing decoupled! Upper engine initiated in space vacuum. Fuel load remaining: ${Math.round(liveLaunchFuel * 0.4)}%`
      ]);
    } else if (nextStep === 6) {
      // Fairings
      setLaunchProgress(90);
      setLaunchTelemetry(prev => [
        ...prev,
        "[MANUAL STAGE 5] Exiting dense atmospheric layers. Decoupling cargo fairings.",
        "[TELEMETRY] Satellite payload completely exposed to vacuum. Ready for circular orbit vector input."
      ]);
    } else if (nextStep === 7) {
      // Finalized Orbital Insertion check
      setLaunchProgress(100);
      
      const isSuccess = fuelPayload >= 50 && stages >= 2;
      setLaunchSuccess(isSuccess);
      setLaunching(false);
      setManualLaunchStep(0); // Reset tracking
      
      if (isSuccess) {
        spaceSFX.playLaunchSuccess();
        setLaunchTelemetry(prev => [
          ...prev,
          "SUCCESS: Safely circularized spacecraft trajectory!",
          "Telemetry shows clean orbit, eccentricity 0.001 at 320km perigee.",
          "Awarded +50 Space Points for precise manual staging flight control execution!"
        ]);
        
        setCurrentUser(prev => {
          const finalPoints = prev.points + 50;
          return {
            ...prev,
            points: finalPoints,
            rank: getRankTitle(finalPoints)
          };
        });
        updateLeaderboardPoints(currentUser.name, currentUser.points + 50);

        // Add to projects list
        const newProj: SpaceProject = {
          id: `proj-${Date.now()}`,
          studentName: currentUser.name,
          title: `${rocketName} Hand-Piloted Ascent`,
          type: "Manual Rocket Ascent",
          status: "APPROVED",
          parameters: {
            fuel: fuelPayload * 100,
            stages: stages,
            propulsion: engineType,
            payload: `Manual orbital insertion run`
          },
          score: 95 + Math.round(Math.random() * 5),
          feedback: "Outstanding multi-stage hand-aligned timing procedures verified secure!",
          submittedAt: new Date().toISOString().split("T")[0]
        };
        setProjects(prev => [newProj, ...prev]);
      } else {
        spaceSFX.playLaunchFailure();
        setLaunchTelemetry(prev => [
          ...prev,
          "CRITICAL WARNING: Thrust trajectory insufficient (Requires >= 50% propellant and >= 2 structural stages).",
          "Result: Sub-orbital payload failure. Craft crashed down. Revise configurations!"
        ]);
      }
    }
  };

  // Submit custom telemetry/satellite setup (as a project from Dashboard)
  const [customProjTitle, setCustomProjTitle] = useState("");
  const [customProjPropulsion, setCustomProjPropulsion] = useState("Dry Cold Gas");
  const [customProjPayload, setCustomProjPayload] = useState("");

  const submitCustomProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customProjTitle.trim()) return;

    const newProj: SpaceProject = {
      id: `proj-${Date.now()}`,
      studentName: currentUser.name,
      title: customProjTitle.trim(),
      type: "Satellite Payload Spec",
      status: "SUBMITTED",
      parameters: {
        fuel: 80,
        stages: 1,
        propulsion: customProjPropulsion,
        payload: customProjPayload || "Scientific Thermometer telemetry unit"
      },
      score: 0,
      feedback: "",
      submittedAt: new Date().toISOString().split("T")[0]
    };

    setProjects(prev => [newProj, ...prev]);
    setCustomProjTitle("");
    setCustomProjPayload("");
    setNotification({ message: "🚀 Technical design proposal registered into Teacher queue!", type: "success" });
  };

  // Teacher feedback submission
  const saveTeacherGrade = (projectId: string, score: number, status: "APPROVED" | "REVISE") => {
    setProjects(prev => prev.map(p => {
      if (p.id === projectId) {
        return {
          ...p,
          score: score,
          status: status,
          feedback: editingFeedback || "Superb structural approach verified by directorate."
        };
      }
      return p;
    }));
    
    // Reward points to student
    const finishedProj = projects.find(p => p.id === projectId);
    if (finishedProj && status === "APPROVED") {
      setLeaderboard(prev => prev.map(entry => {
        if (entry.name === finishedProj.studentName) {
          return { ...entry, points: entry.points + 100 };
        }
        return entry;
      }));
    }

    setSelectedProjectForGrade(null);
    setEditingFeedback("");
    setNotification({ message: "Submission validated. Telemetry grade broadcasted!", type: "success" });
  };

  // Certificate triggers
  const triggerCertificateBuild = (courseTitle: string) => {
    setCertCourseTitle(courseTitle);
    setCertNameInput(currentUser.name === "Guest Cadet" ? "" : currentUser.name);
    setShowCertPreview(true);
  };

  return (
    <div id="space-hub-container" className="min-h-screen bg-neutral-950 text-slate-100 flex flex-col font-sans relative overflow-x-hidden space-grid">
      
      {/* Decorative Starscape Effect in deep background */}
      <div className="absolute inset-0 pointer-events-none opacity-40 overflow-hidden">
        <div className="absolute w-2 h-2 bg-white rounded-full top-[10%] left-[20%] animate-twinkle"></div>
        <div className="absolute w-1.5 h-1.5 bg-cyan-400 rounded-full top-[25%] left-[80%] animate-twinkle" style={{ animationDelay: '1s' }}></div>
        <div className="absolute w-2 h-2 bg-purple-400 rounded-full top-[40%] left-[50%] animate-twinkle" style={{ animationDelay: '2s' }}></div>
        <div className="absolute w-1 h-1 bg-white rounded-full top-[70%] left-[15%] animate-twinkle" style={{ animationDelay: '3s' }}></div>
        <div className="absolute w-2.5 h-2.5 bg-cyan-300 rounded-full top-[85%] left-[65%] animate-twinkle" style={{ animationDelay: '1.5s' }}></div>
        <div className="absolute w-1.5 h-1.5 bg-blue-500 rounded-full top-[55%] left-[90%] animate-twinkle" style={{ animationDelay: '2.5s' }}></div>
      </div>

      {/* Cybernetic Header / Mission Control Center Navbar */}
      <header id="control-hub-navbar" className="sticky top-0 z-40 bg-zinc-950/80 backdrop-blur-md border-b border-cyan-950/60 px-4 py-3 md:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand original identity */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute -inset-1 rounded-full bg-cyan-500/20 blur-md animate-pulse"></div>
            <div className="bg-neutral-900 border border-cyan-400/50 p-2 rounded-lg text-cyan-400 flex items-center justify-center">
              <Globe className="w-6 h-6 animate-spin-slow" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 tracking-wider">
                SPACE SCHOLARS HUB
              </span>
              <span className="bg-cyan-500/10 text-cyan-400 font-mono text-[10px] uppercase border border-cyan-500/20 px-1.5 py-0.5 rounded">
                v2.6
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 font-mono">TS Space Program • Founder: Tanvir Sadat</p>
          </div>
        </div>

        {/* Console Navigation System */}
        <nav id="navbar-selections" className="flex items-center flex-wrap gap-1.5 bg-zinc-900/40 p-1 rounded-lg border border-zinc-805/30">
          <button
            id="nav-explore"
            onClick={() => { setActiveTab("explore"); setQuizActive(false); }}
            className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center gap-1.5 ${
              activeTab === "explore" ? "bg-cyan-500 text-neutral-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.4)]" : "text-zinc-400 hover:text-white"
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            Mission Control
          </button>
          <button
            id="nav-astronomy"
            onClick={() => { setActiveTab("astronomy"); setQuizActive(false); }}
            className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center gap-1.5 ${
              activeTab === "astronomy" ? "bg-cyan-500 text-neutral-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.4)]" : "text-zinc-400 hover:text-white"
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            Astronomy Hub
          </button>
          <button
            id="nav-courses"
            onClick={() => { setActiveTab("courses"); setQuizActive(false); }}
            className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center gap-1.5 ${
              activeTab === "courses" ? "bg-cyan-500 text-neutral-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.4)]" : "text-zinc-400 hover:text-white"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Cosmos University
          </button>
          <button
            id="nav-sandbox"
            onClick={() => { setActiveTab("sandbox"); setQuizActive(false); }}
            className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center gap-1.5 ${
              activeTab === "sandbox" ? "bg-cyan-500 text-neutral-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.4)]" : "text-zinc-400 hover:text-white"
            }`}
          >
            <Rocket className="w-3.5 h-3.5" />
            Rocket Sandbox
          </button>
          <button
            id="nav-leaderboard"
            onClick={() => { setActiveTab("leaderboard"); setQuizActive(false); }}
            className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center gap-1.5 ${
              activeTab === "leaderboard" ? "bg-cyan-500 text-neutral-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.4)]" : "text-zinc-400 hover:text-white"
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            High Standings
          </button>
          <button
            id="nav-dashboard"
            onClick={() => { setActiveTab("dashboard"); setQuizActive(false); }}
            className={`px-3 py-1.5 rounded text-xs font-mono transition-all flex items-center gap-1.5 ${
              activeTab === "dashboard" ? "bg-cyan-500 text-neutral-950 font-bold shadow-[0_0_10px_rgba(6,182,212,0.4)]" : "text-zinc-400 hover:text-white"
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            Personal Uplink ({currentUser.role})
          </button>
        </nav>

        {/* User Telemetry Status Badge */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="font-mono text-zinc-400 text-[10px] block">AUTHORIZED SIGNAL</span>
            <div id="user-status-display" className="flex items-center gap-2">
              <span className="text-xs font-bold text-cyan-400">{currentUser.name}</span>
              <span className="text-[10px] bg-cyan-950 text-cyan-300 font-mono border border-cyan-400/30 px-1 py-0.2 rounded uppercase">
                {currentUser.rank}
              </span>
            </div>
          </div>
          <div onClick={() => setShowRegModal(true)} className="cursor-pointer bg-zinc-900 border border-cyan-950 hover:border-cyan-400 p-2 rounded-full text-lg w-9 h-9 flex items-center justify-center transition" title="Modify Authentication Signal">
            {currentUser.avatar}
          </div>
          {currentUser.name !== "Guest Cadet" && (
            <button 
              onClick={handleLogout}
              className="cursor-pointer bg-zinc-900 border border-red-950 hover:border-red-500/40 text-red-400 px-2.5 py-1.5 rounded-lg text-xs font-mono transition flex items-center gap-1 uppercase font-bold"
              title="Deauthorize Session"
            >
              <LogOut className="w-3.5 h-3.5" />
              Exit
            </button>
          )}
        </div>
      </header>

      {/* Main Core Platform Layout */}
      <main id="core-scholars-feed" className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8">

        {/* TAB 1: EXPLORE / MISSION CONTROL LANDING PAGE */}
        {activeTab === "explore" && (
          <div id="explore-tab-panel" className="space-y-8">
            
            {/* Mission Control Hero Interface */}
            <section id="mission-control-hero" className="relative rounded-2xl bg-zinc-900/40 border border-cyan-950/50 overflow-hidden p-6 md:p-12 flex flex-col lg:flex-row items-center justify-between gap-10">
              <div className="absolute top-0 right-0 bg-cyan-500/5 w-80 h-80 rounded-full blur-[100px] pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 bg-purple-500/5 w-80 h-80 rounded-full blur-[100px] pointer-events-none"></div>

              {/* Text Specs */}
              <div className="flex-1 space-y-6 z-10 max-w-2xl text-left">
                <div className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-950 to-neutral-900 border border-cyan-400/30 px-3 py-1.5 rounded-full text-cyan-400 text-xs font-mono">
                  <span className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></span>
                  GLOBAL PROGRAM LIVE SIGNAL ACCESS
                </div>
                
                <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight leading-tight uppercase font-heading">
                  Learn Space Science. <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400">
                    Build Real Projects.
                  </span> <br />
                  Explore the Universe.
                </h1>

                <p className="text-sm md:text-md text-zinc-300 antialiased leading-relaxed font-sans">
                  Space Scholars Hub is the flagship educational launchpad of the <strong className="text-cyan-300">TS Space Program</strong>, directed directly by <strong className="text-cyan-300">Tanvir Sadat</strong>. Interact with realistic spacecraft configurations, take certified science examinations, track orbital systems telemetry, and master multi-stage propulsion physics of tomorrow.
                </p>

                {/* Statistics display */}
                <div id="statistics-indicators" className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 max-w-lg">
                  <div className="bg-zinc-950/60 border border-zinc-800/40 p-3 rounded-xl">
                    <span className="text-2xl font-extrabold text-cyan-400 block font-mono">15,000+</span>
                    <span className="text-[11px] text-zinc-400 font-mono uppercase">Cadet Scholars</span>
                  </div>
                  <div className="bg-zinc-950/60 border border-zinc-800/40 p-3 rounded-xl">
                    <span className="text-2xl font-extrabold text-purple-400 block font-mono">4 Core</span>
                    <span className="text-[11px] text-zinc-400 font-mono uppercase">Missions</span>
                  </div>
                  <div className="bg-zinc-950/60 border border-zinc-800/40 p-3 rounded-xl">
                    <span className="text-2xl font-extrabold text-blue-400 block font-mono">1,850+</span>
                    <span className="text-[11px] text-zinc-400 font-mono uppercase">Certifications</span>
                  </div>
                  <div className="bg-zinc-950/60 border border-zinc-800/40 p-3 rounded-xl">
                    <span className="text-2xl font-extrabold text-cyan-300 block font-mono">32 Orbits</span>
                    <span className="text-[11px] text-zinc-400 font-mono uppercase">Satellites Live</span>
                  </div>
                </div>

                {/* Dynamic Call to Action Buttons */}
                <div className="flex flex-wrap gap-4 z-15">
                  <button
                    onClick={() => setActiveTab("courses")}
                    className="cursor-pointer bg-gradient-to-r from-cyan-500 to-blue-500 text-neutral-950 font-extrabold text-sm px-6 py-3 rounded-xl transition hover:shadow-[0_0_20px_rgba(6,182,212,0.6)] flex items-center gap-2"
                  >
                    <BookOpen className="w-4 h-4" /> Start Learning Now
                  </button>
                  <button
                    onClick={() => setActiveTab("sandbox")}
                    className="cursor-pointer bg-neutral-900 hover:bg-neutral-800 text-white font-bold border border-zinc-800 text-sm px-6 py-3 rounded-xl transition flex items-center gap-2"
                  >
                    <Rocket className="w-4 h-4 text-cyan-400" /> Explore Missions sandbox
                  </button>
                </div>
              </div>

              {/* Dynamic Animated Vector Space Screen (Rotating Earth + Satellites) */}
              <div className="relative w-72 h-72 md:w-96 md:h-96 flex items-center justify-center rounded-full bg-zinc-950/30 border border-cyan-950/40 overflow-visible">
                
                {/* Outer Stars Simulation inside panel */}
                <span className="absolute text-[10px] top-4 left-6 text-zinc-600 font-mono uppercase">COSMIC TELEMETRY SIGNAL S-43</span>

                {/* Radar sweep layer */}
                <div className="absolute inset-0 rounded-full border border-cyan-500/10 pointer-events-none"></div>
                <div className="absolute inset-10 rounded-full border border-cyan-500/5 pointer-events-none"></div>
                <div className="absolute inset-20 rounded-full border border-cyan-500/5 pointer-events-none"></div>
                
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-cyan-500/0 via-cyan-500/0 to-cyan-500/5 animate-radar pointer-events-none origin-center"></div>

                {/* Orbit trajectory rings */}
                <div className="absolute w-[240px] h-[240px] rounded-full border border-dashed border-cyan-500/20 pointer-events-none animate-spin-slow"></div>
                <div className="absolute w-[340px] h-[340px] rounded-full border border-dotted border-purple-500/20 pointer-events-none"></div>

                {/* Rotating Earth Vector Globe */}
                <div className="relative w-36 h-36 bg-neutral-950 rounded-full flex items-center justify-center border-2 border-cyan-400/40 shadow-[0_0_50px_rgba(6,182,212,0.3)] overflow-hidden">
                  
                  {/* Glowing Earth atmosphere boundary */}
                  <div className="absolute inset-0 bg-radial from-transparent to-cyan-950/85"></div>
                  
                  {/* Continents drawing */}
                  <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-cyan-400/60 stroke-[1.5] scale-125 animate-aurora">
                    {/* Simulated continents sliding across to represent spin */}
                    <path d="M 20 50 Q 30 20, 50 30 T 80 40 T 95 60 T 60 80 Z" className="fill-cyan-500/10" />
                    <path d="M 10 30 Q 30 45, 45 10 T 70 30" />
                    <circle cx="50" cy="50" r="48" className="stroke-cyan-500/20" />
                  </svg>

                  {/* Program Core Signal Badge center */}
                  <div className="absolute bg-neutral-950/90 border border-cyan-400/30 px-2 py-0.5 rounded text-[9px] font-mono text-cyan-400 tracking-wide">
                    TS-EARTH
                  </div>
                </div>

                {/* Orbit Satellite A1 (Fast Inner Track) */}
                <div className="absolute w-full h-full animate-orbit pointer-events-none">
                  <div className="absolute top-1/2 left-1/2 -translate-x-[6px] -translate-y-[6px] w-3 h-3 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(6,182,212,1)] flex items-center justify-center">
                    <span className="block w-1.5 h-1.5 bg-neutral-950 rounded-full"></span>
                  </div>
                  {/* Little satellite label */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-[6px] -translate-y-6 bg-zinc-900 border border-cyan-400/40 rounded px-1 text-[8px] font-mono text-cyan-400 select-none">
                    SADAT-A1
                  </div>
                </div>

                {/* Orbit Satellite B2 (Slow Outer Track) */}
                <div className="absolute w-full h-full animate-orbit-outer pointer-events-none">
                  <div className="absolute top-1/2 left-1/2 -translate-x-[4px] -translate-y-[4px] w-2.5 h-2.5 bg-purple-400 rounded-full shadow-[0_0_8px_rgba(168,85,247,1)] flex items-center justify-center"></div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-[4px] -translate-y-5 bg-zinc-900 border border-purple-400/40 rounded px-1 text-[8px] font-mono text-purple-400 select-none">
                    TS-COMM
                  </div>
                </div>

                {/* Rising rocket visual simulation */}
                <div className="absolute bottom-[20%] left-[8%] animate-float pointer-events-none">
                  <div className="flex flex-col items-center">
                    <Rocket className="w-5 h-5 text-cyan-400 rotate-[45deg] filter drop-shadow-[0_0_4px_#22d3ee]" />
                    <div className="w-1 h-3 bg-gradient-to-t from-transparent via-orange-500 to-amber-400 rounded"></div>
                  </div>
                </div>
              </div>
            </section>

            {/* Platform Quick links Grid bar */}
            <div id="quick-links-dashboard" className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Box 1: Start Learning Course Box */}
              <div className="bg-zinc-900/30 hover:bg-zinc-900/50 border border-zinc-800/40 hover:border-cyan-400/30 transition p-6 rounded-2xl flex flex-col justify-between text-left space-y-4">
                <div className="flex items-center gap-3">
                  <div className="bg-cyan-950 text-cyan-400 p-3 rounded-xl border border-cyan-500/20">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white uppercase">Aerospace Academy</h2>
                    <p className="text-xs text-zinc-400 font-mono">TS Space Program Core Curriculums</p>
                  </div>
                </div>
                <p className="text-xs text-zinc-400">
                  Read complete units curated directly by Program Director Tanvir Sadat, discussing real-life cryogenic propulsion mechanics, Kepler laws, astrobiology and stellar thermodynamics.
                </p>
                <button onClick={() => setActiveTab("courses")} className="cursor-pointer text-left inline-flex items-center gap-1.5 text-xs text-cyan-400 font-mono font-bold hover:underline">
                  OPEN ACADEMY <ExternalLink className="w-3 h-3" />
                </button>
              </div>

              {/* Box 2: Rocket Sandbox Box */}
              <div className="bg-zinc-900/30 hover:bg-zinc-900/50 border border-zinc-800/40 hover:border-cyan-400/30 transition p-6 rounded-2xl flex flex-col justify-between text-left space-y-4">
                <div className="flex items-center gap-3">
                  <div className="bg-purple-950 text-purple-400 p-3 rounded-xl border border-purple-500/20">
                    <Rocket className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white uppercase">Rocket Sandbox</h2>
                    <p className="text-xs text-zinc-400 font-mono">Ignition Telemetry Simulator</p>
                  </div>
                </div>
                <p className="text-xs text-zinc-400">
                  Configure multi-stage payload thrust requirements. Test-launch custom boosters like the SADAT-BOOSTER to gather status logs and check if orbit entry executes safely.
                </p>
                <button onClick={() => setActiveTab("sandbox")} className="cursor-pointer text-left inline-flex items-center gap-1.5 text-xs text-purple-400 font-mono font-bold hover:underline">
                  LAUNCH PAYLOAD SIMULATOR <ExternalLink className="w-3 h-3" />
                </button>
              </div>

              {/* Box 3: Verification Certificate Box */}
              <div className="bg-zinc-900/30 hover:bg-zinc-900/50 border border-zinc-800/40 hover:border-cyan-400/30 transition p-6 rounded-2xl flex flex-col justify-between text-left space-y-4">
                <div className="flex items-center gap-3">
                  <div className="bg-indigo-950 text-indigo-400 p-3 rounded-xl border border-indigo-500/20">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white uppercase">Earn Certifications</h2>
                    <p className="text-xs text-zinc-400 font-mono">Verified TS Space Program Seal</p>
                  </div>
                </div>
                <p className="text-xs text-zinc-400">
                  Score a passing mark of 75% or higher on our comprehensive quizzes to craft a customized completion certificate signed by Founder & Director Tanvir Sadat.
                </p>
                <button onClick={() => setActiveTab("courses")} className="cursor-pointer text-left inline-flex items-center gap-1.5 text-xs text-indigo-400 font-mono font-bold hover:underline">
                  GRADE QUIZZES NOW <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Radar Telemetry Live Feed Section */}
            <section id="satellites-radar" className="bg-zinc-900/20 border border-zinc-800/40 rounded-2xl p-6 text-left">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-zinc-800/60 pb-4 mb-6">
                <div>
                  <span className="text-cyan-400 font-mono text-xs uppercase block tracking-wider">REAL-TIME ORBITAL SYSTEMS TRACKING</span>
                  <h3 className="text-xl font-bold text-white">TS SPACE TELESCOPE & COMMUNICATION SATELLITES</h3>
                </div>
                <div className="flex items-center gap-2 bg-slate-900 border border-cyan-500/10 px-3 py-1.5 rounded-lg">
                  <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-ping"></span>
                  <span className="text-xs font-mono text-green-400 uppercase">3 ACTIVE ORBITS MONITORING</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Satellites List */}
                <div className="lg:col-span-1 space-y-3">
                  {satellites.map(sat => (
                    <div
                      key={sat.id}
                      className="bg-zinc-950/60 transition border border-zinc-800/50 hover:border-cyan-400/40 p-3 rounded-xl space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <strong className="text-white font-mono">{sat.name}</strong>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold ${
                          sat.status === "ACTIVE" ? "bg-green-950 text-green-400 border border-green-400/30" : "bg-yellow-950 text-yellow-400 border border-yellow-400/30"
                        }`}>
                          {sat.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[10px] text-zinc-400 font-mono">
                        <div>Altitude: {sat.altitude}</div>
                        <div>Orbit: {sat.inclination}</div>
                        <div>Speed: {sat.speed}</div>
                        <div>Node: {sat.coordinates}</div>
                      </div>
                      <p className="text-[11px] text-zinc-400 leading-relaxed pt-1 border-t border-zinc-800/30">
                        {sat.description}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Radar Grid Graphic View */}
                <div className="lg:col-span-2 bg-zinc-950 border border-cyan-950/40 rounded-xl relative overflow-hidden h-[300px] flex items-center justify-center p-4">
                  
                  {/* Digital Compass grid lines */}
                  <div className="absolute inset-0 bg-radial from-neutral-900/0 via-neutral-950/20 to-neutral-950/90 pointer-events-none"></div>
                  
                  {/* Radar grid overlay */}
                  <div className="absolute w-[260px] h-[260px] rounded-full border border-dashed border-cyan-500/5"></div>
                  <div className="absolute w-[180px] h-[180px] rounded-full border border-dashed border-cyan-500/10"></div>
                  <div className="absolute w-[100px] h-[100px] rounded-full border border-dashed border-cyan-500/15"></div>
                  <div className="absolute w-[20px] h-[20px] rounded-full bg-cyan-500/10 border border-cyan-500/20"></div>

                  {/* Horizontal and vertical axes */}
                  <div className="absolute h-full w-[1px] bg-cyan-500/5"></div>
                  <div className="absolute w-full h-[1px] bg-cyan-500/5"></div>

                  {/* Sweeping radar scanner */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-cyan-400/0 via-cyan-400/0 to-cyan-400/10 origin-center animate-radar pointer-events-none"></div>

                  {/* Satellite Dots floating across radar */}
                  <div className="absolute top-[28%] left-[32%] text-center">
                    <span className="block w-2.5 h-2.5 bg-cyan-400 rounded-full animate-ping"></span>
                    <span className="block w-2.5 h-2.5 bg-cyan-400 rounded-full absolute top-0"></span>
                    <span className="text-[9px] text-cyan-400 font-mono block mt-1 bg-zinc-950/80 px-1 rounded">SADAT-A1</span>
                  </div>

                  <div className="absolute bottom-[40%] right-[25%] text-center">
                    <span className="block w-2 h-2 bg-purple-400 rounded-full animate-ping"></span>
                    <span className="block w-2 h-2 bg-purple-400 rounded-full absolute top-0"></span>
                    <span className="text-[9px] text-purple-400 font-mono block mt-1 bg-zinc-950/80 px-1 rounded">TS-COMM</span>
                  </div>

                  <div className="absolute top-[68%] left-[70%] text-center">
                    <span className="block w-2 h-2 bg-yellow-400 rounded-full animate-ping"></span>
                    <span className="block w-2 h-2 bg-yellow-300 rounded-full absolute top-0"></span>
                    <span className="text-[9px] text-yellow-300 font-mono block mt-1 bg-zinc-950/80 px-1 rounded">CUBESAT-ION</span>
                  </div>

                  {/* Operational diagnostics overlay */}
                  <div className="absolute top-2 left-2 text-[10px] text-zinc-500 font-mono space-y-0.5 pointer-events-none bg-neutral-950/90 p-1.5 rounded border border-zinc-900">
                    <div>SCANNING VECTOR: AZ-185</div>
                    <div>TELEMETRY RECV: SECURE_LINK</div>
                    <div>ANTENNA ELEV: 42.1°</div>
                  </div>

                  <div className="absolute bottom-2 right-2 text-[10px] text-neutral-400 font-mono pointer-events-none bg-neutral-900/90 px-2 py-1 rounded border border-cyan-950">
                    TS SPACE DIVISION MONITORS
                  </div>
                </div>
              </div>
            </section>

            {/* Program Founders Spotlight Banner */}
            <section id="program-founder-spotlight" className="bg-gradient-to-r from-neutral-950 via-zinc-900 to-indigo-950/20 border border-zinc-800/40 rounded-2xl p-6 md:p-8 text-left flex flex-col md:flex-row items-center gap-6 justify-between">
              <div className="flex-1 space-y-3">
                <div className="bg-cyan-950 text-cyan-400 inline-flex items-center gap-2 px-3 py-1 rounded text-xs font-mono font-bold uppercase border border-cyan-400/20">
                  TS Space Program Leadership
                </div>
                <h3 className="text-2xl font-black text-white">Director&apos;s Message</h3>
                <blockquote className="text-sm text-zinc-300 italic leading-relaxed">
                  &quot;The human journey to understand outer cosmological systems is just beginning. Through TS Space Program, we aim to provide elite space science literacy, mechanical training, and rocket propulsion simulations to youth and engineers alike. Let your curiosity ignite your trajectory.&quot;
                </blockquote>
                <div className="pt-2">
                  <strong className="text-white block text-sm">Tanvir Sadat</strong>
                  <span className="text-xs text-zinc-400 font-mono">Founder & Program Director</span>
                </div>
              </div>
              <div className="bg-zinc-900/60 border border-cyan-400/20 rounded-xl p-5 w-full md:w-64 flex flex-col items-center justify-center text-center space-y-2 shrink-0">
                <span className="text-4xl">🪐</span>
                <span className="text-xs font-mono uppercase text-cyan-400 tracking-widest font-extrabold">Seal of Excellence</span>
                <p className="text-[10px] text-zinc-400">All student certificates are registered in the TS Space Program database registry under Director clearance.</p>
              </div>
            </section>

            {/* Program FAQ Accordion Section */}
            <section id="faq-accordions" className="bg-zinc-900/10 border border-zinc-850/40 rounded-2xl p-6 text-left">
              <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-wide">TS Space Academy FAQs</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-800/20 space-y-1.5">
                  <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase">Who is Tanvir Sadat?</h4>
                  <p className="text-xs text-zinc-300">
                    Tanvir Sadat is the Founder & Program Director of the TS Space Program. Under his administrative directorate, the organization publishes free, premium simulated space mechanical architectures to students.
                  </p>
                </div>
                <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-800/20 space-y-1.5">
                  <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase">Is this affiliated with NASA or ISRO?</h4>
                  <p className="text-xs text-zinc-300">
                    As specified on our footer, this platform is an independent educational initiative and is not affiliated with, endorsed by, or operated by ISRO, NASA, YUVIKA, ESA, or any Government organization.
                  </p>
                </div>
                <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-800/20 space-y-1.5">
                  <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase">How do you earn validated Certificates?</h4>
                  <p className="text-xs text-zinc-300">
                    To earn an official certificate, select any astronomy course, read the corresponding lessons with technical accuracy, and submit the quiz. Scoring over 75% unlocks the certificate generator under Tanvir Sadat&apos;s legal signature.
                  </p>
                </div>
                <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-800/20 space-y-1.5">
                  <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase">Is the Rocket Sandbox real?</h4>
                  <p className="text-xs text-zinc-300">
                    The rocket booster sandbox mimics standard staging velocity physics (Tsiolkovsky equation). Selecting inappropriate cryogenic or stage combinations results in orbit insertion failure, stimulating critical technical thinking!
                  </p>
                </div>
              </div>
            </section>

          </div>
        )}

        {/* TAB 2: INTERACTIVE ASTRONOMY HUB & TELESCOPE */}
        {activeTab === "astronomy" && (
          <div id="astronomy-tab-panel" className="space-y-8 text-left">
            
            <div className="border-b border-zinc-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-cyan-400 font-mono text-xs uppercase block tracking-wider">TELESCOPE VIEW & SPACE MECHANICS</span>
                <h2 className="text-2xl font-black text-white">INTERACTIVE ASTRONOMY PORTAL</h2>
                <p className="text-xs text-zinc-400">Explore night sky constellations or click & drag to adjust a satellite&apos;s altitude and inclination under dynamic orbit physics.</p>
              </div>
              <div className="flex bg-zinc-950 p-1 rounded-lg border border-zinc-850/60 max-w-max self-start md:self-auto">
                <button
                  onClick={() => setAstronomySubTab("chart")}
                  className={`cursor-pointer px-3 py-1.5 rounded font-mono text-xs uppercase transition-all ${
                    astronomySubTab === "chart" ? "bg-cyan-500 text-neutral-950 font-bold" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  🌌 Constellations
                </button>
                <button
                  onClick={() => setAstronomySubTab("orbit")}
                  className={`cursor-pointer px-3 py-1.5 rounded font-mono text-xs uppercase transition-all ${
                    astronomySubTab === "orbit" ? "bg-cyan-500 text-neutral-950 font-bold" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  🛰 Orbit Visualizer
                </button>
                <button
                  onClick={() => setAstronomySubTab("telescope")}
                  className={`cursor-pointer px-3 py-1.5 rounded font-mono text-xs uppercase transition-all ${
                    astronomySubTab === "telescope" ? "bg-cyan-500 text-neutral-950 font-bold" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  🔭 Telescope Hub
                </button>
              </div>
            </div>

            {astronomySubTab === "chart" ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: Telescope Star Dome map */}
                <div className="lg:col-span-2 bg-black border border-cyan-950 rounded-2xl relative h-[450px] overflow-hidden flex items-center justify-center">
                  
                  {/* Cyber coordinates lines */}
                  <div className="absolute inset-0 border border-cyan-400/5 rounded-2xl pointer-events-none"></div>
                  <div className="absolute inset-12 border border-dotted border-cyan-500/10 rounded-full pointer-events-none"></div>
                  <div className="absolute inset-28 border border-dotted border-cyan-500/5 rounded-full pointer-events-none"></div>

                  <div className="absolute w-full h-[1px] bg-cyan-500/10 top-1/2"></div>
                  <div className="absolute h-full w-[1px] bg-cyan-500/10 left-1/2"></div>

                  {/* Scope target crosshair center */}
                  <div className="absolute w-12 h-12 border border-cyan-400/30 rounded-full flex items-center justify-center animate-pulse-glow">
                    <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full"></div>
                  </div>

                  {/* Stars plotting loop */}
                  {STAR_CONSTELLATIONS.map(star => {
                    const isSelected = selectedStar?.name === star.name;
                    return (
                      <button
                        key={star.name}
                        onClick={() => setSelectedStar(star)}
                        className="cursor-pointer absolute group transition-all"
                        style={{ top: star.y, left: star.x }}
                      >
                        <div className="relative flex items-center justify-center">
                          <span className={`absolute w-6 h-6 rounded-full bg-cyan-400/10 scale-0 group-hover:scale-110 transition ${isSelected ? 'scale-125 bg-cyan-400/20' : ''}`}></span>
                          <div className={`w-3.5 h-3.5 rounded-full bg-white shadow-[0_0_8px_#ffffff] transition group-hover:bg-cyan-300 ${isSelected ? 'bg-cyan-400 shadow-[0_0_12px_#22d3ee]' : ''}`}></div>
                          
                          {/* Glowing radial star ring */}
                          <div className="absolute -inset-2 border border-cyan-400/20 rounded-full opacity-0 group-hover:opacity-100 transition"></div>
                        </div>
                        <span className="absolute left-4 -top-1 font-mono text-[9px] text-zinc-400 bg-neutral-950/95 px-1 rounded opacity-60 group-hover:opacity-100 transition whitespace-nowrap">
                          {star.name}
                        </span>
                      </button>
                    );
                  })}

                  <div className="absolute bottom-3 left-4 text-[10px] text-zinc-500 font-mono tracking-wider pointer-events-none">
                    MAP MODE: STELLAR APERTURE RADIAL V3.2
                  </div>
                  <div className="absolute top-3 right-4 text-[10px] text-zinc-500 font-mono pointer-events-none bg-zinc-950/80 px-2 py-1 rounded border border-zinc-900">
                    OBSERVATORY APERTURE LINK STATUS: GREEN
                  </div>
                </div>

                {/* Right: Star spectrology specifications panel */}
                <div className="bg-zinc-900/40 border border-zinc-800/60 p-6 rounded-2xl flex flex-col justify-between space-y-6">
                  {selectedStar ? (
                    <div className="space-y-4 text-left">
                      <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase bg-cyan-950/50 border border-cyan-400/20 px-3 py-1.5 rounded-lg w-max">
                        <Sun className="w-3.5 h-3.5 animate-spin-slow" /> Target Spectrogram locked
                      </div>

                      <div>
                        <h3 className="text-2xl font-black text-white uppercase tracking-tight">{selectedStar.name}</h3>
                        <p className="text-xs text-zinc-400 font-mono">Constellation Zone: {selectedStar.constellation}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs font-mono py-2 border-y border-zinc-800/60">
                        <div className="bg-zinc-950/50 p-2.5 rounded-lg">
                          <span className="text-[10px] text-zinc-500 block uppercase">Luminosity Magnitude</span>
                          <span className="text-cyan-400 font-bold text-sm block">{selectedStar.brightness} Mag</span>
                        </div>
                        <div className="bg-zinc-950/50 p-2.5 rounded-lg">
                          <span className="text-[10px] text-zinc-500 block uppercase">Stellar Distance</span>
                          <span className="text-purple-400 font-bold text-sm block">{selectedStar.distance}</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <strong className="text-xs text-zinc-300 block uppercase font-mono tracking-wider">Atmospheric Analysis Brief:</strong>
                        <p className="text-xs text-zinc-400 leading-relaxed bg-zinc-950/40 p-3 rounded-xl border border-zinc-900">
                          {selectedStar.desc}
                        </p>
                      </div>

                      <div className="bg-zinc-900 p-3 rounded-lg border border-cyan-950 flex items-center gap-3">
                        <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
                        <p className="text-[10px] text-zinc-400 leading-tight">
                          Astronomy Hub observations are pre-computed using actual astrophysical coordinate calculations provided under TS Space Program guidance.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center text-zinc-500 space-y-2">
                      <HelpCircle className="w-10 h-10 text-zinc-700" />
                      <p className="text-xs">No star targeted. Select a stellar coordinate node inside the dome grid.</p>
                    </div>
                  )}

                  <div className="bg-neutral-950 p-4 rounded-xl border border-zinc-850/40 text-xs space-y-2 text-left">
                    <span className="text-[10px] text-zinc-500 font-mono uppercase block">Spectroscopy Radio Receiver</span>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></span>
                      <span className="text-[11px] text-cyan-300 font-mono">TUNED FREQ: 1420.4 MHz (Hydrogen emission)</span>
                    </div>
                    <p className="text-[11px] text-zinc-400">
                      Students can study stellar fuel types by observing the Hydrogen radio telemetry frequency.
                    </p>
                  </div>
                </div>
              </div>
            ) : astronomySubTab === "orbit" ? (
              // SUB TAB: SATELLITE ORBIT SIMULATOR
              (() => {
                const R_EARTH = 6371; // km
                const MU = 3.986004e14; // m^3/s^2

                // Map altitude (200 - 36,000) to SVG pixels (65px - 175px)
                const orbitRx = 65 + ((visualizerAltitude - 200) / (36000 - 200)) * 110;
                // Foreshortening multiplier for 3D inclined perspective tilt
                const orbitRy = orbitRx * 0.42;

                const semiMajorM = (R_EARTH + visualizerAltitude) * 1000;
                const periodSec = 2 * Math.PI * Math.sqrt(Math.pow(semiMajorM, 3) / MU);
                const speedMps = Math.sqrt(MU / semiMajorM);
                const speedKms = speedMps / 1000;

                const periodHrs = periodSec / 3600;
                let periodFormatted = "";
                if (periodHrs < 1) {
                  periodFormatted = `${Math.round(periodSec / 60)} Minutes`;
                } else {
                  const hours = Math.floor(periodHrs);
                  const minutes = Math.round((periodHrs - hours) * 60);
                  periodFormatted = minutes === 0 ? `${hours} Hours` : `${hours}h ${minutes}m`;
                }

                const accelMps2 = MU / Math.pow(semiMajorM, 2);
                const accelG = accelMps2 / 9.80665;

                const orbitClassification = 
                  visualizerAltitude < 2000 ? "Low Earth Orbit (LEO)" :
                  visualizerAltitude < 35000 ? "Medium Earth Orbit (MEO)" : "Geostationary Orbit (GEO)";

                const altRatio = (visualizerAltitude - 200) / (36000 - 200);
                const altHandleX = 260 + altRatio * 115;
                const altHandleY = 200;

                return (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left side: SVG Simulation Screen */}
                    <div className="lg:col-span-8 bg-zinc-950 border-2 border-cyan-500/10 rounded-2xl p-6 relative flex flex-col justify-between">
                      <div className="absolute top-2 left-3 flex items-center gap-1.5 text-[9px] font-mono text-cyan-400 bg-neutral-900 border border-cyan-500/20 px-2 py-0.5 rounded">
                        <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping animate-pulse"></span>
                        SIM FRAME: ORBIT PHYSICS V1.5
                      </div>
                      <div className="absolute top-2 right-3 text-[9px] font-mono text-zinc-500 uppercase">
                        Barycenter: Earth (5.97e24 kg)
                      </div>

                      {/* Interactive Guides Banner */}
                      <div className="mt-4 bg-cyan-950/20 p-2.5 border border-cyan-500/10 rounded-xl text-center">
                        <p className="text-[11px] text-zinc-300 leading-normal">
                          💡 <strong className="text-cyan-400">Physics Sandtable:</strong> Drag the blue <strong className="text-cyan-400">Altitude marker (X-axis)</strong> or the yellow <strong className="text-yellow-400">Inclination angle (Curved arc)</strong> directly in the SVG panel below. Real-time Keplerian telemetry updates instantly!
                        </p>
                      </div>

                      {/* SVG Canvas Container */}
                      <div className="relative w-full h-[380px] mt-4 flex items-center justify-center select-none overflow-hidden bg-black/80 rounded-xl border border-zinc-900">
                        <svg
                          id="orbit-svg-canvas"
                          viewBox="0 0 400 400"
                          className="w-full h-full max-w-[400px] max-h-[400px]"
                          onPointerMove={handleOrbitPointerMove}
                          onPointerUp={handleOrbitPointerUp}
                          onPointerLeave={handleOrbitPointerUp}
                        >
                          <defs>
                            {/* Starfield / Grid shading */}
                            <radialGradient id="spaceAtmosphere" cx="50%" cy="50%" r="50%">
                              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.4" />
                              <stop offset="60%" stopColor="#1d4ed8" stopOpacity="0.12" />
                              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                            </radialGradient>
                            
                            {/* Realistic Earth Gradient */}
                            <radialGradient id="earthShine" cx="30%" cy="30%" r="70%">
                              <stop offset="0%" stopColor="#38bdf8" />
                              <stop offset="65%" stopColor="#1d4ed8" />
                              <stop offset="100%" stopColor="#172554" />
                            </radialGradient>

                            {/* Neon path glow */}
                            <filter id="glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
                              <feGaussianBlur stdDeviation="3.5" result="blur" />
                              <feComposite in="SourceGraphic" in2="blur" operator="over" />
                            </filter>
                          </defs>

                          {/* Cyber Coordinate Grid */}
                          <g stroke="rgba(34, 211, 238, 0.04)" strokeWidth="0.5">
                            <line x1="0" y1="50" x2="400" y2="50" />
                            <line x1="0" y1="100" x2="400" y2="100" />
                            <line x1="0" y1="150" x2="400" y2="150" />
                            <line x1="0" y1="200" x2="400" y2="200" />
                            <line x1="0" y1="250" x2="400" y2="250" />
                            <line x1="0" y1="300" x2="400" y2="300" />
                            <line x1="0" y1="350" x2="400" y2="350" />

                            <line x1="50" y1="0" x2="50" y2="400" />
                            <line x1="100" y1="0" x2="100" y2="400" />
                            <line x1="150" y1="0" x2="150" y2="400" />
                            <line x1="200" y1="0" x2="200" y2="400" />
                            <line x1="250" y1="0" x2="250" y2="400" />
                            <line x1="300" y1="0" x2="300" y2="400" />
                            <line x1="350" y1="0" x2="350" y2="400" />
                          </g>

                          {/* Equator/Equatorial reference line */}
                          <line x1="30" y1="200" x2="370" y2="200" stroke="rgba(255, 255, 255, 0.12)" strokeWidth="1" strokeDasharray="3 3" />
                          {/* Polar Reference Axis */}
                          <line x1="200" y1="30" x2="200" y2="370" stroke="rgba(255, 255, 255, 0.12)" strokeWidth="1" strokeDasharray="3 3" />

                          {/* Golden Protractor Dial Arc */}
                          <path 
                            d="M 360 200 A 160 160 0 0 0 200 40" 
                            fill="none" 
                            stroke="rgba(234, 179, 8, 0.15)" 
                            strokeWidth="1.5" 
                          />
                          <text x="345" y="190" fill="rgba(234, 179, 8, 0.4)" fontSize="8" fontFamily="monospace">0°</text>
                          <text x="205" y="52" fill="rgba(234, 179, 8, 0.4)" fontSize="8" fontFamily="monospace">90°</text>

                          {/* Altitude horizontal reference guide track axis */}
                          <line x1="260" y1="200" x2="375" y2="200" stroke="rgba(6, 182, 212, 0.15)" strokeWidth="2.5" strokeLinecap="round" />
                          <circle cx="260" cy="200" r="1.5" fill="rgba(6, 182, 212, 0.5)" />
                          <circle cx="375" cy="200" r="1.5" fill="rgba(6, 182, 212, 0.5)" />

                          {/* The Rotated Orbital System */}
                          <g transform={`rotate(${-visualizerInclination}, 200, 200)`}>
                            
                            {/* Glowing focus trajectory */}
                            <ellipse 
                              cx="200" 
                              cy="200" 
                              rx={orbitRx} 
                              ry={orbitRy} 
                              fill="none" 
                              stroke="rgba(6, 182, 212, 0.4)" 
                              strokeWidth="1.5" 
                              strokeDasharray="4 4" 
                              style={{ filter: "url(#glow-cyan)" }}
                            />

                            {/* In-plane major axis tracing lines */}
                            <line x1={200 - orbitRx} y1="200" x2={200 + orbitRx} y2="200" stroke="rgba(6, 182, 212, 0.08)" strokeWidth="1" />

                            {/* Standard Satellite revolves inside rotated plane */}
                            {(() => {
                              const angleRad = (orbitAngle * Math.PI) / 180;
                              const satX = 200 + orbitRx * Math.cos(angleRad);
                              const satY = 200 + orbitRy * Math.sin(angleRad);
                              return (
                                <g 
                                  transform={`translate(${satX}, ${satY})`}
                                  onMouseEnter={() => setIsSatHovered(true)}
                                  onMouseLeave={() => setIsSatHovered(false)}
                                  className="cursor-pointer group/sat"
                                >
                                  {/* Center vector line to Earth */}
                                  <line 
                                    x1="0" 
                                    y1="0" 
                                    x2={200 - satX} 
                                    y2={200 - satY} 
                                    stroke="rgba(34, 211, 238, 0.15)" 
                                    strokeWidth="1" 
                                    strokeDasharray="2 2" 
                                    transform={`rotate(${visualizerInclination}, 0, 0)`}
                                  />
                                  
                                  {/* High tech radar ping */}
                                  <circle r="9" fill="rgba(34, 211, 238, 0.25)" className="animate-ping" />
                                  <circle r="4" fill="#22d3ee" className="shadow-[0_0_10px_#22d3ee] group-hover/sat:fill-cyan-200 transition" />
 
                                  {/* Panel solar array models */}
                                  <rect x="-7" y="-1.5" width="3" height="3" fill="#38bdf8" stroke="rgba(255,255,255,0.3)" strokeWidth="0.5" />
                                  <rect x="4" y="-1.5" width="3" height="3" fill="#38bdf8" stroke="rgba(255,255,255,0.3)" strokeWidth="0.5" />
                                  <rect x="-1" y="-4.5" width="2" height="9" fill="#94a3b8" />
                                  
                                  <text x="10" y="3" fill="#22d3ee" className="font-mono text-[9px] font-bold group-hover/sat:fill-white transition" transform={`rotate(${visualizerInclination}, 0, 0)`}>
                                    SSH-TEL-1
                                  </text>
                                </g>
                              );
                            })()}
                          </g>

                          {/* Earth Outer Atmosphere Corona overlay */}
                          <circle cx="200" cy="200" r="70" fill="url(#spaceAtmosphere)" pointerEvents="none" />

                          {/* Earth Globe Sphere */}
                          <circle cx="200" cy="200" r="45" fill="url(#earthShine)" stroke="#1d4ed8" strokeWidth="1.5" pointerEvents="none" />

                          {/* Continents graphics overlay mapping */}
                          <g fill="rgba(16, 185, 129, 0.45)" stroke="none" pointerEvents="none">
                            <path d="M 188 175 Q 192 165 200 162 Q 205 168 208 175 Q 212 185 208 195 Q 202 210 195 215 Q 187 205 185 195 Z" />
                            <path d="M 205 160 Q 215 158 225 162 Q 235 155 240 168 Q 235 182 220 180 Q 215 190 208 185 Z" />
                            <path d="M 160 178 Q 165 170 170 175 Q 175 182 178 190 Q 172 208 165 220 Q 158 215 158 200 Z" strokeWidth="0.5" stroke="rgba(16,185,129,0.3)" />
                          </g>

                          {/* Equator curvature segment on planet foreground */}
                          <path d="M 156 200 Q 200 205 244 200" fill="none" stroke="rgba(255, 255, 255, 0.35)" strokeWidth="1" pointerEvents="none" />

                          {/* Draggable handle for Inclination */}
                          {(() => {
                            const incRad = (visualizerInclination * Math.PI) / 180;
                            const dialX = 200 + 160 * Math.cos(incRad);
                            const dialY = 200 - 160 * Math.sin(incRad);
                            return (
                              <g 
                                transform={`translate(${dialX}, ${dialY})`}
                                className="cursor-pointer group"
                                onPointerDown={(e) => {
                                  e.preventDefault();
                                  setActiveDragging("inclination");
                                }}
                              >
                                <circle r="14" fill="rgba(234, 179, 8, 0.08)" className="group-hover:fill-rgba(234, 179, 8, 0.18) transition" />
                                <circle r="7.5" fill="#eab308" className="stroke-zinc-950 stroke-[1.5] shadow-[0_0_12px_rgba(234,179,8,0.6)] transition-transform group-hover:scale-115" />
                                <circle r="2.5" fill="#ffffff" />
                                <text x="12" y="-5" fill="#eab308" className="font-mono text-[9px] font-extrabold bg-neutral-950/80 px-1.5 py-0.5 rounded border border-zinc-800 whitespace-nowrap pointer-events-none">
                                  TILT: {visualizerInclination}°
                                </text>
                              </g>
                            );
                          })()}

                          {/* Draggable handle for Altitude */}
                          {(() => {
                            return (
                              <g 
                                transform={`translate(${altHandleX}, ${altHandleY})`}
                                className="cursor-pointer group"
                                onPointerDown={(e) => {
                                  e.preventDefault();
                                  setActiveDragging("altitude");
                                }}
                              >
                                <circle r="14" fill="rgba(6, 182, 212, 0.08)" className="group-hover:fill-rgba(6, 182, 212, 0.18) transition" />
                                <circle r="7.5" fill="#06b6d4" className="stroke-zinc-950 stroke-[1.5] shadow-[0_0_12px_rgba(6,182,212,0.6)] transition-transform group-hover:scale-115" />
                                <line x1="-3" y1="0" x2="3" y2="0" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
                                <text x="-12" y="-12" fill="#06b6d4" className="font-mono text-[9px] font-extrabold bg-neutral-950/80 px-1.5 py-0.5 rounded border border-zinc-800 whitespace-nowrap pointer-events-none">
                                  ALT: {visualizerAltitude.toLocaleString()} km
                                </text>
                              </g>
                            );
                          })()}

                          {/* Interactive Tooltip on Satellite Hover */}
                          {(() => {
                            const angleRad = (orbitAngle * Math.PI) / 180;
                            const satX = 200 + orbitRx * Math.cos(angleRad);
                            const satY = 200 + orbitRy * Math.sin(angleRad);
                            
                            const thetaRad = (-visualizerInclination * Math.PI) / 180;
                            const dx = satX - 200;
                            const dy = satY - 200;
                            const finalSatX = 200 + dx * Math.cos(thetaRad) - dy * Math.sin(thetaRad);
                            const finalSatY = 200 + dx * Math.sin(thetaRad) + dy * Math.cos(thetaRad);

                            const dragPercentage = Math.max(0, Math.min(100, Math.exp(-(visualizerAltitude - 200) / 400) * 100));
                            
                            if (!isSatHovered) return null;

                            return (
                              <g transform={`translate(${finalSatX}, ${finalSatY - 15})`} className="pointer-events-none select-none z-50">
                                {/* Connector lines and points */}
                                <line x1="0" y1="15" x2="0" y2="0" stroke="#22d3ee" strokeWidth="1" strokeDasharray="2 2" />
                                <circle cx="0" cy="15" r="2" fill="#22d3ee" />

                                <g transform="translate(-80, -68)">
                                  {/* Tooltip Background with glow */}
                                  <rect 
                                    width="160" 
                                    height="58" 
                                    rx="8" 
                                    fill="rgba(9, 9, 11, 0.95)" 
                                    stroke="#22d3ee" 
                                    strokeWidth="1.5"
                                    className="shadow-lg"
                                    style={{ filter: "drop-shadow(0 0 8px rgba(34, 211, 238, 0.35))" }}
                                  />
                                  
                                  {/* Title */}
                                  <text x="8" y="14" fill="#22d3ee" fontSize="9" fontFamily="monospace" fontWeight="bold">
                                    🛰️ SSH-TEL-1 TELEMETRY
                                  </text>
                                  <line x1="8" y1="18" x2="152" y2="18" stroke="rgba(34, 211, 238, 0.25)" strokeWidth="1" />
                                  
                                  {/* Speed */}
                                  <text x="8" y="32" fill="#e4e4e7" fontSize="8.5" fontFamily="monospace">
                                    SPEED: {speedKms.toFixed(3)} km/s
                                  </text>
                                  
                                  {/* Drag */}
                                  <text x="8" y="46" fill="#e4e4e7" fontSize="8.5" fontFamily="monospace">
                                    DRAG: 
                                  </text>
                                  <text x="45" y="46" fill={dragPercentage > 50 ? "#f87171" : dragPercentage > 10 ? "#fbbf24" : "#34d399"} fontSize="8.5" fontFamily="monospace" fontWeight="bold">
                                    {dragPercentage.toFixed(1)}%
                                  </text>

                                  {/* Altitude reference */}
                                  <text x="152" y="46" textAnchor="end" fill="#71717a" fontSize="7.5" fontFamily="monospace">
                                    {visualizerAltitude.toLocaleString()} km
                                  </text>
                                </g>
                              </g>
                            );
                          })()}
                        </svg>
                      </div>

                      <div className="flex justify-between items-center mt-3 text-[10px] text-zinc-500 font-mono tracking-wide border-t border-zinc-900 pt-3">
                        <span>DRAG SYSTEM: {activeDragging !== "none" ? `DRAGGING ${activeDragging.toUpperCase()}` : "STABLE IDLE TELEMETRY"}</span>
                        <span>GRID SCALE: ISOMETRIC PROFILE</span>
                      </div>
                    </div>

                    {/* Right side: Real-time telemetry calculations */}
                    <div className="lg:col-span-4 flex flex-col justify-between space-y-6">
                      
                      <div className="bg-zinc-900/40 border border-zinc-800/60 p-6 rounded-2xl space-y-5">
                        <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase bg-cyan-950/50 border border-cyan-400/20 px-3 py-1.5 rounded-lg w-max">
                          <Radio className="w-3.5 h-3.5 animate-pulse" /> Telemetry Stream Active
                        </div>

                        <div>
                          <span className="text-[10px] text-zinc-500 block uppercase font-mono">Telemetry Categorization</span>
                          <h3 className="text-xl font-black text-white uppercase tracking-tight">{orbitClassification}</h3>
                          <p className="text-xs text-zinc-400 font-sans pt-1 leading-normal">
                            This satellite completes multiple orbits each earth rotation. Keplerian mechanics regulate continuous centripetal acceleration.
                          </p>
                        </div>

                        {/* Calculations readout console */}
                        <div className="space-y-3 font-mono text-xs">
                          <div className="bg-zinc-950/80 p-3 rounded-lg border border-zinc-900">
                            <span className="text-[9px] text-zinc-500 block uppercase">Calculated Period (T)</span>
                            <span className="text-cyan-400 font-bold text-sm block">{periodFormatted}</span>
                            <span className="text-[9px] text-zinc-400 block mt-0.5">Time to complete 1 revolution</span>
                          </div>

                          <div className="bg-zinc-950/80 p-3 rounded-lg border border-zinc-900">
                            <span className="text-[9px] text-zinc-500 block uppercase">Calculated Speed (V)</span>
                            <span className="text-purple-400 font-bold text-sm block">{speedKms.toFixed(3)} km/s</span>
                            <span className="text-[9px] text-zinc-400 block mt-0.5">Equivalent to {Math.round(speedKms * 3600).toLocaleString()} km/h</span>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="bg-zinc-950/60 p-2.5 rounded-lg border border-zinc-900">
                              <span className="text-[9px] text-zinc-500 block uppercase leading-tight">G-force Load</span>
                              <span className="text-green-400 font-semibold text-xs block">{accelG.toFixed(4)} G</span>
                            </div>
                            <div className="bg-zinc-950/60 p-2.5 rounded-lg border border-zinc-900">
                              <span className="text-[9px] text-zinc-500 block uppercase leading-tight">Radius (a)</span>
                              <span className="text-pink-400 font-semibold text-xs block">{(R_EARTH + visualizerAltitude).toLocaleString()} km</span>
                            </div>
                          </div>
                        </div>

                        {/* Back-up range sliders for perfect keyboard, mouse, and touch fallback accessibility */}
                        <div className="space-y-4 pt-4 border-t border-zinc-800/60 font-mono text-xs">
                          <div>
                            <div className="flex justify-between text-zinc-400 text-[9px] uppercase mb-1">
                              <span>Altitude Console Input</span>
                              <span className="text-cyan-400 font-bold">{visualizerAltitude.toLocaleString()} km</span>
                            </div>
                            <input 
                              type="range"
                              min="200"
                              max="36000"
                              value={visualizerAltitude}
                              onChange={(e) => setVisualizerAltitude(Number(e.target.value))}
                              className="w-full accent-cyan-500 cursor-pointer h-1 bg-zinc-800 rounded-lg appearance-none"
                            />
                          </div>

                          <div>
                            <div className="flex justify-between text-zinc-400 text-[9px] uppercase mb-1">
                              <span>Inclination Console Input</span>
                              <span className="text-yellow-500 font-bold">{visualizerInclination}°</span>
                            </div>
                            <input 
                              type="range"
                              min="0"
                              max="90"
                              value={visualizerInclination}
                              onChange={(e) => setVisualizerInclination(Number(e.target.value))}
                              className="w-full accent-yellow-500 cursor-pointer h-1 bg-zinc-800 rounded-lg appearance-none"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Brief explanatory notes */}
                      <div className="bg-neutral-950 p-4 rounded-xl border border-zinc-850/40 text-xs text-left">
                        <span className="text-[10px] text-zinc-500 font-mono uppercase block">Technical Formulation</span>
                        <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                          Under Keplerian astrophysics rules, orbital period is determined primarily by altitude. A satellite&apos;s inclination is the tilt of its orbit plane relative to the equator, altering coordinates mapping tracking without reducing linear speed.
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : (
              /* DYNAMIC TELESCOPE OBSERVATION HUB UI */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 font-sans">
                {/* Left Column: Categorized Celestial Selector and Filtering Options - col-span-4 */}
                <div className="lg:col-span-4 bg-zinc-900/40 border border-zinc-800/60 p-5 rounded-2xl flex flex-col space-y-4 h-[580px]">
                  <div className="space-y-1">
                    <h3 className="text-sm font-mono font-bold text-cyan-400 uppercase tracking-widest">COSMIC CATALOG</h3>
                    <p className="text-[11px] text-zinc-400">Select any world, star, deep galaxy or black hole to align the telescope.</p>
                  </div>

                  {/* Search & Filtering deck */}
                  <div className="space-y-2">
                    <input
                      type="text"
                      placeholder="Search solar body, nebula, black hole..."
                      value={telescopeSearch}
                      onChange={(e) => setTelescopeSearch(e.target.value)}
                      className="w-full bg-zinc-950/80 border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white placeholder-zinc-500 font-mono focus:outline-none focus:border-cyan-400"
                    />
                    
                    {/* Category Tabs */}
                    <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-zinc-800">
                      {["All", "Solar System", "Milky Way Stars", "Deep Space & Galaxies", "Extreme Anomalies"].map((cat) => (
                        <button
                          key={cat}
                          onClick={() => {
                            setTelescopeSearch("");
                            setTelescopeCategoryFilter(cat);
                          }}
                          className={`text-[9px] font-mono font-bold uppercase px-2 py-1 rounded border shrink-0 transition-all cursor-pointer ${
                            telescopeCategoryFilter === cat && !telescopeSearch
                              ? "bg-cyan-950 border-cyan-400 text-cyan-300"
                              : "bg-zinc-950 border-zinc-850/65 text-zinc-400 hover:text-white"
                          }`}
                        >
                          {cat === "Deep Space & Galaxies" ? "Deep Space" : cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Objects selection list - scrollable container */}
                  <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin scrollbar-thumb-zinc-805">
                    {TELESCOPE_DATABASE.filter((obj) => {
                      if (telescopeSearch) {
                        return obj.name.toLowerCase().includes(telescopeSearch.toLowerCase()) || 
                               obj.category.toLowerCase().includes(telescopeSearch.toLowerCase());
                      }
                      return telescopeCategoryFilter === "All" || obj.category === telescopeCategoryFilter;
                    }).map((body) => {
                      const isSelected = selectedTelescopeObject.id === body.id;
                      return (
                        <button
                          key={body.id}
                          onClick={() => {
                            setSelectedTelescopeObject(body);
                            // Auto-adjust default zoom for spectacular focus
                            if (body.category === "Solar System") {
                              setTelescopeZoom(body.id === "sun" ? 15 : 60);
                            } else if (body.category === "Milky Way Stars") {
                              setTelescopeZoom(120);
                            } else if (body.category === "Deep Space & Galaxies") {
                              setTelescopeZoom(320);
                            } else {
                              setTelescopeZoom(750);
                            }
                            spaceSFX.playTelemetryPing();
                          }}
                          className={`w-full text-left p-2.5 rounded-lg border flex items-center justify-between transition-all cursor-pointer ${
                            isSelected 
                              ? "bg-gradient-to-r from-cyan-950/40 to-transparent border-cyan-400/85 shadow-[0_0_10px_rgba(34,211,238,0.1)]" 
                              : "bg-zinc-955/60 border-zinc-850 hover:bg-zinc-900/40 hover:border-zinc-800"
                          }`}
                        >
                          <div>
                            <span className="text-[11px] text-white font-bold block">{body.name}</span>
                            <span className="text-[9px] text-zinc-400 font-mono block truncate max-w-[150px]">{body.coords}</span>
                          </div>
                          <div className="text-right shrink-0">
                            <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded border block ${
                              body.category === "Solar System" ? "bg-amber-950/40 border-amber-500/20 text-amber-400" :
                              body.category === "Milky Way Stars" ? "bg-blue-950/40 border-blue-500/20 text-blue-400" :
                              body.category === "Deep Space & Galaxies" ? "bg-purple-950/40 border-purple-500/20 text-purple-400" :
                              "bg-red-950/40 border-red-500/20 text-red-400"
                            }`}>
                              {body.category === "Deep Space & Galaxies" ? "Galaxy" : body.category === "Extreme Anomalies" ? "Anomaly" : body.category}
                            </span>
                            <span className="text-[8px] text-zinc-500 font-mono block mt-1">Dist: {body.distance.split(" ")[0]}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Brief operational status note */}
                  <div className="bg-zinc-950/80 border border-zinc-850 p-2.5 rounded-lg text-[10px] text-zinc-400 font-mono">
                    <span className="text-[9px] text-zinc-500 block uppercase">MISSION CONTROL CHEST</span>
                    Select objects to swing the telescope coordinates. Adjust the optical zoom slider to unveil atmospheric bands, star flares, or singularities!
                  </div>
                </div>

                {/* Center Column: Live Telescope Circular Lens / aperture - col-span-4 */}
                <div className="lg:col-span-4 bg-black border border-zinc-850 p-5 rounded-2xl flex flex-col justify-between h-[580px] relative overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_40%,_rgba(0,0,0,0.95)_95%)] pointer-events-none z-10"></div>
                  
                  {/* Telescope Status Header */}
                  <div className="flex justify-between items-center z-10 font-mono text-[9px] bg-zinc-950/40 p-1.5 rounded border border-zinc-900">
                    <div className="flex items-center gap-1.5 text-cyan-400">
                      <span className="inline-block w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping"></span>
                      <span className="font-bold">DEEP SPACE FOCUS LOCK</span>
                    </div>
                    <div className="text-zinc-500">
                      APERTURE: TS-GEO-V2
                    </div>
                  </div>

                  {/* Circular Aperture Viewport */}
                  <div className="flex-1 my-4 relative flex items-center justify-center">
                    <div className="w-[280px] h-[280px] sm:w-[290px] sm:h-[290px] rounded-full border-[8px] border-zinc-900 bg-neutral-950 relative overflow-hidden flex items-center justify-center shadow-[0_0_30px_rgba(0,0,0,1)] ring-1 ring-zinc-850">
                      {/* Ambient stellar backdrop */}
                      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_#020617_0%,_#090d16_100%)] opacity-85"></div>
                      <div className="absolute inset-4 border border-zinc-800/10 rounded-full pointer-events-none"></div>
                      <div className="absolute inset-16 border border-zinc-800/10 rounded-full pointer-events-none"></div>
                      <div className="absolute inset-28 border border-zinc-800/5 rounded-full pointer-events-none"></div>

                      {/* Reticle guide crosshair */}
                      <div className="absolute inset-x-0 h-[1.5px] bg-zinc-800/20 pointer-events-none z-10"></div>
                      <div className="absolute inset-y-0 w-[1.5px] bg-zinc-800/20 pointer-events-none z-10"></div>
                      
                      {/* Sensor overlay scopes depending on state */}
                      {telescopeSensorMode === "infrared" && (
                        <div className="absolute inset-0 bg-red-950/20 mix-blend-color-add pointer-events-none z-10 border border-red-500/15">
                          <span className="absolute top-3 left-3 text-[8px] font-mono text-red-400 bg-red-950/80 border border-red-500/20 px-1 py-0.5 rounded uppercase">IR SENSOR OVERLAY</span>
                        </div>
                      )}
                      {telescopeSensorMode === "radio-emission" && (
                        <div className="absolute inset-0 bg-indigo-950/30 mix-blend-color-dodge pointer-events-none z-10 border border-indigo-500/15">
                          <span className="absolute top-3 left-3 text-[8px] font-mono text-indigo-300 bg-indigo-950/80 border border-indigo-500/20 px-1 py-0.5 rounded uppercase">RADIO EMISSION OVERLAY</span>
                        </div>
                      )}
                      {telescopeSensorMode === "optical" && (
                        <div className="absolute inset-0 pointer-events-none z-15">
                          <span className="absolute top-3 left-3 text-[8px] font-mono text-cyan-400 bg-zinc-950/80 border border-cyan-400/20 px-1 py-0.5 rounded uppercase">OPTICAL VISUAL</span>
                        </div>
                      )}

                      {/* CELESTIAL VECTOR CONTAINER - ZOOM SCALED */}
                      {(() => {
                        const baseScale = 0.35 + (telescopeZoom / 280); // interactive zoom multiplier
                        const vp = selectedTelescopeObject.visualParams;
                        
                        return (
                          <div 
                            className="relative transition-all duration-300 ease-out flex items-center justify-center z-15"
                            style={{ transform: `scale(${baseScale})` }}
                          >
                            {/* Nebula gas envelope in background */}
                            {(vp.nebulaGas || selectedTelescopeObject.category === "Deep Space & Galaxies") && (
                              <div 
                                className="absolute rounded-full w-56 h-56 opacity-50 mix-blend-screen animate-pulse"
                                style={{
                                  background: `radial-gradient(circle, ${vp.primaryColor}55 0%, ${vp.secondaryColor}11 70%, transparent 100%)`,
                                  filter: 'blur(28px)'
                                }}
                              ></div>
                            )}

                            {/* Sparkling light rays for active stars */}
                            {vp.starRays && (
                              <div className="absolute w-48 h-48 animate-spin-slow pointer-events-none">
                                <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[2px]" style={{ background: `linear-gradient(to bottom, transparent, ${vp.primaryColor}, transparent)` }}></div>
                                <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px]" style={{ background: `linear-gradient(to right, transparent, ${vp.primaryColor}, transparent)` }}></div>
                                <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] rotate-45" style={{ background: `linear-gradient(to bottom, transparent, ${vp.secondaryColor}, transparent)` }}></div>
                                <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] -rotate-45" style={{ background: `linear-gradient(to bottom, transparent, ${vp.secondaryColor}, transparent)` }}></div>
                              </div>
                            )}

                            {/* Singularity / Accretion disks (for deep black holes) */}
                            {vp.singularity && (
                              <div className="relative flex items-center justify-center">
                                {/* Relativistic accretion disk warped sphere profile */}
                                <div 
                                  className="absolute rounded-full w-40 h-40 animate-spin-slow"
                                  style={{
                                    border: `8px solid ${vp.primaryColor}`,
                                    borderRightColor: 'transparent',
                                    borderBottomColor: 'transparent',
                                    filter: 'blur(3px) drop-shadow(0 0 16px ' + vp.primaryColor + ')',
                                    transform: 'rotate(-25deg) skewX(45deg)'
                                  }}
                                ></div>
                                <div 
                                  className="absolute rounded-full w-32 h-32 animate-reverse-spin"
                                  style={{
                                    border: `4px double ${vp.primaryColor}`,
                                    borderLeftColor: 'transparent',
                                    filter: 'blur(2px) drop-shadow(0 0 12px ' + vp.glowColor + ')',
                                    transform: 'rotate(15deg) skewY(30deg)'
                                  }}
                                ></div>
                                
                                {/* Jet Particle Stream */}
                                <div className="absolute w-1 h-56 bg-gradient-to-t from-transparent via-cyan-400/60 to-transparent blur-[1px] pointer-events-none z-15 -rotate-12"></div>
                                
                                {/* Dark Event Horizon Singularity Shadow */}
                                <div className="w-14 h-14 bg-black rounded-full border border-zinc-900 relative shadow-[0_0_24px_rgba(0,0,0,1)] z-10">
                                  <div className="absolute inset-1 rounded-full border border-white/5 bg-zinc-950/20"></div>
                                </div>
                              </div>
                            )}

                            {/* Solid Celestial body Sphere drawing */}
                            {!vp.singularity && !vp.nebulaGas && (
                              <div 
                                className="relative rounded-full w-24 h-24 shadow-[inset_-16px_-16px_36px_rgba(0,0,0,0.85)] border transition-all flex items-center justify-center"
                                style={{ 
                                  backgroundColor: vp.primaryColor,
                                  borderColor: vp.primaryColor + "33",
                                  boxShadow: `inset -16px -16px 32px rgba(0,0,0,0.85), 0 0 25px ${vp.glowColor}`
                                }}
                              >
                                {/* Planetary Atmospheric Bands */}
                                {vp.cloudy && (
                                  <div className="absolute inset-0 rounded-full overflow-hidden opacity-35 mix-blend-overlay">
                                    <div className="w-full h-2.5 bg-white/60 absolute top-4 animate-pulse rounded-full"></div>
                                    <div className="w-full h-3.5 bg-white/40 absolute top-10 animate-bounce rounded-full"></div>
                                    <div className="w-full h-2 bg-white/70 absolute top-16 rounded-full"></div>
                                    <div className="w-full h-2 bg-white/55 absolute top-20 rounded-full"></div>
                                  </div>
                                )}

                                {/* Crater markers for desert bodies */}
                                {vp.surfaceCrater && (
                                  <div className="absolute inset-0 rounded-full overflow-hidden opacity-30">
                                    <div className="w-4 h-4 border border-black/45 rounded-full bg-black/10 absolute top-4 left-6 shadow-inner"></div>
                                    <div className="w-6 h-6 border border-black/45 rounded-full bg-black/10 absolute bottom-5 right-6 shadow-inner"></div>
                                    <div className="w-3.5 h-3.5 border border-black/45 rounded-full bg-black/10 absolute top-12 right-12 shadow-inner"></div>
                                  </div>
                                )}

                                {/* Exoplanet Biosignatures */}
                                {vp.exoplanet && (
                                  <div className="absolute inset-0 rounded-full overflow-hidden opacity-45 mix-blend-color-burn">
                                    <div className="w-8 h-8 rounded-full bg-teal-800/40 absolute top-5 left-4"></div>
                                    <div className="w-10 h-10 rounded-full bg-indigo-900/30 absolute bottom-4 right-2"></div>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Back rings under world segment (3D depth simulation) */}
                            {vp.hasRings && (
                              <div 
                                className="absolute pointer-events-none animate-pulse"
                                style={{
                                  width: '180px',
                                  height: '24px',
                                  border: `12px double ${vp.ringColor}`,
                                  borderColor: vp.ringColor,
                                  borderRadius: '50%',
                                  transform: `rotate(-${vp.ringTilt || 15}deg)`,
                                  boxShadow: '0 0 15px ' + vp.ringColor,
                                  mixBlendMode: 'screen',
                                  clipPath: 'polygon(0% 0%, 100% 0%, 100% 65%, 0% 65%)'
                                }}
                              ></div>
                            )}

                            {/* Front rings segment overlapping the world */}
                            {vp.hasRings && (
                              <div 
                                className="absolute pointer-events-none z-10"
                                style={{
                                  width: '180px',
                                  height: '24px',
                                  border: `12px double ${vp.ringColor}`,
                                  borderColor: vp.ringColor,
                                  borderRadius: '50%',
                                  transform: `rotate(-${vp.ringTilt || 15}deg)`,
                                  boxShadow: '0 0 15px ' + vp.ringColor,
                                  mixBlendMode: 'screen',
                                  clipPath: 'polygon(0% 50%, 100% 50%, 100% 100%, 0% 100%)'
                                }}
                              ></div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Telescopic focal panel bar & mode switches */}
                  <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-xl space-y-4">
                    {/* Zoom details */}
                    <div className="space-y-1.5 font-mono">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-400 uppercase text-[9px] block">FLIGHT MAGNIFICATION:</span>
                        <strong className="text-cyan-400 font-bold">{telescopeZoom}x Zoom</strong>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] text-zinc-600">1x</span>
                        <input
                          type="range"
                          min="1"
                          max="1000"
                          value={telescopeZoom}
                          onChange={(e) => setTelescopeZoom(Number(e.target.value))}
                          className="flex-1 accent-cyan-400 cursor-pointer h-1 bg-zinc-90 w-full rounded-lg appearance-none"
                        />
                        <span className="text-[10px] text-zinc-650">1000x</span>
                      </div>
                    </div>

                    {/* Sensor Type toggle */}
                    <div className="grid grid-cols-3 gap-1.5 font-mono text-[8px] uppercase border-t border-zinc-900 pt-3 text-center">
                      <button
                        onClick={() => {
                          setTelescopeSensorMode("optical");
                          spaceSFX.playTelemetryPing();
                        }}
                        className={`py-1.5 rounded border cursor-pointer transition ${
                          telescopeSensorMode === "optical"
                            ? "bg-cyan-950/40 border-cyan-400 text-cyan-300 font-bold"
                            : "bg-zinc-900/40 border-zinc-900 text-zinc-500 hover:text-white"
                        }`}
                      >
                        Optical
                      </button>
                      <button
                        onClick={() => {
                          setTelescopeSensorMode("infrared");
                          spaceSFX.playTelemetryPing();
                        }}
                        className={`py-1.5 rounded border cursor-pointer transition ${
                          telescopeSensorMode === "infrared"
                            ? "bg-red-950/40 border-red-500 text-red-400 font-bold"
                            : "bg-zinc-900/40 border-zinc-900 text-zinc-500 hover:text-white"
                        }`}
                      >
                        Infrared
                      </button>
                      <button
                        onClick={() => {
                          setTelescopeSensorMode("radio-emission");
                          spaceSFX.playTelemetryPing();
                        }}
                        className={`py-1.5 rounded border cursor-pointer transition ${
                          telescopeSensorMode === "radio-emission"
                            ? "bg-indigo-950/40 border-indigo-400 text-indigo-300 font-bold"
                            : "bg-zinc-900/40 border-zinc-900 text-zinc-500 hover:text-white"
                        }`}
                      >
                        Radio Spec
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Column: High Fidelity Astrometric Readouts and Coordinate Matrix - col-span-8 */}
                <div className="lg:col-span-8 bg-zinc-900/10 border border-zinc-850 p-6 rounded-2xl flex flex-col justify-between space-y-6">
                  {/* Metadata display */}
                  <div className="space-y-4">
                    <div>
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex-1">
                          <span className="font-mono text-purple-400 text-[9px] uppercase tracking-wider block font-bold">ASTRONOMIC CLASSIFICATION: {selectedTelescopeObject.category.toUpperCase()}</span>
                          <h2 className="text-3xl font-black text-white">{selectedTelescopeObject.name}</h2>
                        </div>
                        <button
                          id="explore-surface-btn"
                          onClick={() => {
                            setIsSurfaceModalOpen(true);
                            setSelectedHotspotId(null);
                            spaceSFX.playTelemetryPing();
                          }}
                          className="cursor-pointer font-mono text-[10px] uppercase font-bold shrink-0 bg-cyan-950 hover:bg-cyan-905 border border-cyan-400/40 text-cyan-300 px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 hover:shadow-[0_0_15px_rgba(34,211,238,0.25)] ring-1 ring-cyan-500/10 active:scale-95"
                        >
                          <Compass className="w-3.5 h-3.5 text-cyan-400" />
                          {selectedTelescopeObject.category === "Solar System" && selectedTelescopeObject.id !== "sun" || selectedTelescopeObject.id === "kepler186f" ? "Explore Surface" : "Explore Dynamics"}
                        </button>
                      </div>
                      <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                        {selectedTelescopeObject.description}
                      </p>
                    </div>

                    {/* Sensor parameters list */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 font-mono text-xs pt-1">
                      <div className="bg-zinc-950/80 border border-zinc-850 p-3 rounded-lg">
                        <span className="text-[9px] text-zinc-500 block uppercase">SYSTEM COORDINATES</span>
                        <strong className="text-white font-bold block truncate mt-0.5">{selectedTelescopeObject.coords}</strong>
                      </div>
                      <div className="bg-zinc-950/80 border border-zinc-850 p-3 rounded-lg">
                        <span className="text-[9px] text-zinc-500 block uppercase">DISTANCE FROM EARTH</span>
                        <strong className="text-cyan-400 font-bold block truncate mt-0.5">{selectedTelescopeObject.distance}</strong>
                      </div>
                      <div className="bg-zinc-950/80 border border-zinc-850 p-3 rounded-lg">
                        <span className="text-[9px] text-zinc-500 block uppercase">APPARENT MAG (mv)</span>
                        <strong className="text-yellow-500 font-bold block truncate mt-0.5">{selectedTelescopeObject.magnitude}</strong>
                      </div>
                      <div className="bg-zinc-950/80 border border-zinc-850 p-3 rounded-lg">
                        <span className="text-[9px] text-zinc-500 block uppercase">MEAN COLD/HOT TEMP</span>
                        <strong className="text-red-400 font-bold block truncate mt-0.5">{selectedTelescopeObject.temperature}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Composition Spectroscopy graph bar visualizer */}
                  <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-xl space-y-3 font-mono">
                    <div className="flex justify-between items-center text-[10px] pb-1 border-b border-zinc-900/60">
                      <span className="text-zinc-400 uppercase font-bold flex items-center gap-1.5">
                        <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" /> COMPOSITION SPECTROSCOPY CHART
                      </span>
                      <span className="text-zinc-500">MASS FRACTION ATOM %</span>
                    </div>

                    <div className="space-y-3 text-[11px]">
                      {/* Hydrogen bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-zinc-400">
                          <span>Hydrogen Atoms (H-1)</span>
                          <span className="text-cyan-400 font-bold">{selectedTelescopeObject.spectralProfile.Hydrogen}%</span>
                        </div>
                        <div className="w-full bg-zinc-900 border border-zinc-850 h-2 rounded-full overflow-hidden">
                          <div className="bg-cyan-400 h-full transition-all duration-500" style={{ width: `${selectedTelescopeObject.spectralProfile.Hydrogen}%` }}></div>
                        </div>
                      </div>

                      {/* Helium bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-zinc-400">
                          <span>Helium Atoms (He-4)</span>
                          <span className="text-indigo-400 font-bold">{selectedTelescopeObject.spectralProfile.Helium}%</span>
                        </div>
                        <div className="w-full bg-zinc-900 border border-zinc-850 h-2 rounded-full overflow-hidden">
                          <div className="bg-indigo-400 h-full transition-all duration-500" style={{ width: `${selectedTelescopeObject.spectralProfile.Helium}%` }}></div>
                        </div>
                      </div>

                      {/* Iron core metals bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-zinc-400">
                          <span>Heavier Iron Core Metals (Fe-26)</span>
                          <span className="text-amber-400 font-bold">{selectedTelescopeObject.spectralProfile.Iron}%</span>
                        </div>
                        <div className="w-full bg-zinc-900 border border-zinc-850 h-2 rounded-full overflow-hidden">
                          <div className="bg-amber-400 h-full transition-all duration-500" style={{ width: `${selectedTelescopeObject.spectralProfile.Iron}%` }}></div>
                        </div>
                      </div>

                      {/* Remaining volatiles */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-zinc-400">
                          <span>Silicates/Sulfides/Heavy Volatiles</span>
                          <span className="text-pink-400 font-bold">{selectedTelescopeObject.spectralProfile.Other}%</span>
                        </div>
                        <div className="w-full bg-zinc-900 border border-zinc-850 h-2 rounded-full overflow-hidden">
                          <div className="bg-pink-400 h-full transition-all duration-500" style={{ width: `${selectedTelescopeObject.spectralProfile.Other}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Fact box */}
                  <div className="bg-gradient-to-r from-zinc-950 to-zinc-900/4 w-full border border-l-4 border-l-cyan-400 border-zinc-800 p-4 rounded-r-xl rounded-l text-left space-y-1">
                    <span className="text-[10px] text-zinc-500 font-mono uppercase block font-bold tracking-wider">ACADEMIC TELEMETRY BRIEF</span>
                    <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                      {selectedTelescopeObject.educationalFact}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ACADEMY COURSES AND INTERACTIVE TESTS */}
        {activeTab === "courses" && (
          <div id="courses-tab-panel" className="space-y-8 text-left">
            
            {/* Main Header / Selector block */}
            <div className="border-b border-zinc-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-indigo-400 font-mono text-xs uppercase block tracking-wider">TS SPACE CURRICULUM DISCIPLINE</span>
                <h2 className="text-2xl font-black text-white">COSMOS UNIVERSITY CORE MANUALS</h2>
                <p className="text-xs text-zinc-400">Read our specialized university modules, earn reading points, and test your knowledge to earn verified certificates.</p>
              </div>
              <div className="bg-zinc-900 border border-zinc-850 px-3 py-1.5 rounded-lg flex items-center gap-2">
                <span className="text-xs font-mono text-zinc-400 uppercase">COMPLETED MANUALS:</span>
                <span className="bg-cyan-950 text-cyan-300 text-xs font-mono font-bold px-2 py-0.5 rounded border border-cyan-400/20">
                  {currentUser.completedQuizzes.length} / {COURSES_DATA.length}
                </span>
              </div>
            </div>

            {/* If Quiz is actively running */}
            {quizActive ? (
              <section id="quiz-interaction-screen" className="bg-neutral-950 border-2 border-cyan-400/20 rounded-2xl p-6 md:p-8 max-w-2xl mx-auto text-left relative">
                
                {/* Decorative glowing element */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent"></div>

                <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-6">
                  <div>
                    <span className="text-[10px] text-cyan-400 font-mono uppercase block">ACTIVE COSMIC ACADEMY EXAM</span>
                    <strong className="text-white text-md uppercase">{selectedCourse.title}</strong>
                  </div>
                  <button
                    onClick={() => setQuizActive(false)}
                    className="cursor-pointer text-xs text-zinc-400 hover:text-white font-mono bg-zinc-900 border border-zinc-800 px-3 py-1 rounded"
                  >
                    Abort Exam
                  </button>
                </div>

                {!quizCompleted ? (
                  <div className="space-y-6">
                    {/* Question bar info */}
                    <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                      <span>Question {currentQuestionIndex + 1} of {selectedCourse.quiz.questions.length}</span>
                      <span className="text-purple-400">Passing Grade: 70%+</span>
                    </div>

                    {/* Progress Indicator */}
                    <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-cyan-500 h-full transition-all duration-300"
                        style={{ width: `${((currentQuestionIndex + 1) / selectedCourse.quiz.questions.length) * 100}%` }}
                      ></div>
                    </div>

                    <p className="text-lg font-bold text-white leading-relaxed">
                      {selectedCourse.quiz.questions[currentQuestionIndex].question}
                    </p>

                    <div className="space-y-3 pt-2">
                      {selectedCourse.quiz.questions[currentQuestionIndex].options.map((option, index) => {
                        const isSelected = selectedAnswerIndex === index;
                        return (
                          <button
                            key={index}
                            onClick={() => handleSelectAnswer(index)}
                            className={`cursor-pointer w-full text-left p-4 rounded-xl text-xs font-semibold border transition-all flex items-center justify-between ${
                              isSelected
                                ? "bg-cyan-950/40 border-cyan-400 text-cyan-300"
                                : "bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white"
                            }`}
                          >
                            <span>{option}</span>
                            <span className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${isSelected ? 'border-cyan-400' : 'border-zinc-700'}`}>
                              {isSelected && <span className="w-2 h-2 bg-cyan-400 rounded-full"></span>}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <button
                      onClick={handleNextQuestion}
                      disabled={selectedAnswerIndex === null}
                      className={`cursor-pointer w-full py-3 rounded-xl font-bold transition flex items-center justify-center gap-1.5 text-xs ${
                        selectedAnswerIndex === null
                          ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                          : "bg-cyan-500 text-neutral-950 hover:bg-cyan-400"
                      }`}
                    >
                      <span>
                        {currentQuestionIndex + 1 === selectedCourse.quiz.questions.length ? "Finish Examination" : "Validate & Continue"}
                      </span>
                      <Play className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  // Quiz completed results container
                  <div className="text-center py-6 space-y-6">
                    {quizScore >= Math.ceil(selectedCourse.quiz.questions.length * 0.70) ? (
                      <div className="space-y-3">
                        <div className="w-16 h-16 bg-cyan-950/80 border border-cyan-400 rounded-full flex items-center justify-center mx-auto text-cyan-400 text-3xl animate-bounce">
                          🏆
                        </div>
                        <h3 className="text-xl font-black text-white uppercase uppercase">Space Science Exam Passed!</h3>
                        <p className="text-xs text-zinc-300 max-w-md mx-auto">
                          Congratulations Scholar! You finished with a total score of <strong className="text-cyan-400 font-mono">{quizScore} / {selectedCourse.quiz.questions.length} correct responses</strong>.
                        </p>
                        <p className="text-xs text-green-400 font-mono">
                          Awarded points added into your global leaderboard standings.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="w-16 h-16 bg-red-950/80 border border-red-500 rounded-full flex items-center justify-center mx-auto text-red-500 text-3xl">
                          ⚠️
                        </div>
                        <h3 className="text-xl font-black text-white uppercase uppercase">Thrust Profile Failed</h3>
                        <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                          You scored <span className="text-red-400 font-mono">{quizScore} / {selectedCourse.quiz.questions.length}</span>. Review the aerospace course manuals and execute a re-ignition run. Passing requires 70% accuracy.
                        </p>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3 pt-4 justify-center">
                      {quizScore >= Math.ceil(selectedCourse.quiz.questions.length * 0.70) && (
                        <button
                          onClick={() => triggerCertificateBuild(selectedCourse.title)}
                          className="cursor-pointer bg-gradient-to-r from-yellow-500 to-amber-500 text-neutral-950 font-black text-xs px-6 py-2.5 rounded-xl uppercase transition hover:scale-105 flex items-center justify-center gap-1.5"
                        >
                          <Award className="w-4 h-4" /> Print TS Program Certificate
                        </button>
                      )}
                      <button
                        onClick={() => { setQuizActive(false); setQuizCompleted(false); }}
                        className="cursor-pointer bg-zinc-900 border border-zinc-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl uppercase transition hover:bg-zinc-800"
                      >
                        Return to Academy
                      </button>
                    </div>
                  </div>
                )}
              </section>
            ) : (
              // Navigation split courses
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left col: Course categories selectors */}
                <div className="lg:col-span-4 space-y-3">
                  {COURSES_DATA.map(course => {
                    const isSelected = selectedCourse.id === course.id;
                    const canDisplayCert = currentUser.completedQuizzes.includes(course.quiz.id);
                    
                    return (
                      <button
                        key={course.id}
                        onClick={() => { setSelectedCourse(course); setActiveLessonIndex(0); }}
                        className={`cursor-pointer w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 ${
                          isSelected
                            ? "bg-zinc-900 border-cyan-500/60 shadow-[0_0_15px_rgba(6,182,212,0.15)]"
                            : "bg-zinc-900/30 border-zinc-800/40 hover:border-zinc-700 hover:bg-zinc-900/50"
                        }`}
                      >
                        <div className={`p-2 rounded-lg ${isSelected ? 'bg-cyan-950 text-cyan-400' : 'bg-zinc-950 text-zinc-400'}`}>
                          {course.icon === "Rocket" && <Rocket className="w-5 h-5 animate-float" />}
                          {course.icon === "Globe" && <Globe className="w-5 h-5" />}
                          {course.icon === "Sun" && <Sun className="w-5 h-5 animate-pulse" />}
                          {course.icon === "Compass" && <Compass className="w-5 h-5" />}
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-mono uppercase bg-neutral-950 text-zinc-400 px-1.5 py-0.2 rounded border border-zinc-800">
                              {course.category}
                            </span>
                            <span className={`text-[9px] font-bold font-mono px-1.5 py-0.2 rounded ${
                              course.difficulty === "Beginner" ? "bg-green-950 text-green-400" :
                              course.difficulty === "Intermediate" ? "bg-yellow-950 text-yellow-400" : "bg-red-950 text-red-400"
                            }`}>
                              {course.difficulty}
                            </span>
                          </div>
                          <h4 className="text-xs font-mono font-extrabold text-white leading-tight uppercase block pt-1">
                            {course.title}
                          </h4>
                          <div className="flex items-center gap-2 text-[10px] text-zinc-500 uppercase font-mono pt-1">
                            <Clock className="w-3 h-3" /> {course.duration}
                            {canDisplayCert && (
                              <span className="text-cyan-400 flex items-center gap-0.5">
                                <Award className="w-3 h-3" /> CERTIFIED
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Right col: Selected Active Course content viewer */}
                <div className="lg:col-span-8 bg-zinc-900/20 border border-zinc-800/40 rounded-2xl p-6 space-y-6 text-left">
                  
                  {/* Title Area */}
                  <div className="border-b border-zinc-800 pb-4">
                    <span className="text-[10px] font-mono uppercase text-cyan-400">{selectedCourse.category} manual</span>
                    <h3 className="text-xl font-bold text-white uppercase leading-snug">{selectedCourse.title}</h3>
                    <p className="text-xs text-zinc-400 pt-0.5">{selectedCourse.description}</p>
                  </div>

                  {/* Manual Chapters Tabs selectors */}
                  <div className="flex flex-wrap items-center gap-1.5 bg-zinc-950/80 p-1 rounded-lg border border-zinc-900 w-max">
                    {selectedCourse.lessons.map((lesson, index) => {
                      const isChapterActive = activeLessonIndex === index;
                      const isCompleted = completedLessons.includes(lesson.id);
                      return (
                        <button
                          key={lesson.id}
                          onClick={() => setActiveLessonIndex(index)}
                          className={`cursor-pointer px-3 py-1.5 rounded text-[10px] font-mono uppercase transition flex items-center gap-1.5 ${
                            isChapterActive ? "bg-cyan-500 text-neutral-950 font-bold" : "text-zinc-400 hover:text-white"
                          }`}
                        >
                          Chap {index + 1}
                          {isCompleted && <span className="w-1.5 h-1.5 bg-green-400 rounded-full"></span>}
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Lesson Display area */}
                  <div className="bg-zinc-950 p-5 rounded-xl border border-zinc-850/40 space-y-4">
                    <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                      <h4 className="font-mono text-cyan-300 font-extrabold text-xs uppercase tracking-wide">
                        Chapter {activeLessonIndex + 1}: {selectedCourse.lessons[activeLessonIndex].title}
                      </h4>
                      <span className="text-[10px] font-mono text-zinc-500 bg-neutral-900 px-2 py-0.5 rounded border border-zinc-800">
                        Reward: +{selectedCourse.lessons[activeLessonIndex].readingPoints} XP
                      </span>
                    </div>
                    
                    <p className="text-xs text-zinc-200 leading-relaxed font-sans text-justify">
                      {selectedCourse.lessons[activeLessonIndex].content}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-zinc-900">
                      <span className="text-[10px] text-zinc-400 font-mono block">Finished reading this aerospace chapter?</span>
                      <button
                        onClick={() => completeLesson(selectedCourse.lessons[activeLessonIndex].id)}
                        disabled={completedLessons.includes(selectedCourse.lessons[activeLessonIndex].id)}
                        className={`cursor-pointer px-4 py-1.5 rounded text-[10px] font-mono uppercase transition-all flex items-center gap-1 ${
                          completedLessons.includes(selectedCourse.lessons[activeLessonIndex].id)
                            ? "bg-zinc-900 text-zinc-500 border border-zinc-800 cursor-not-allowed"
                            : "bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-400/30"
                        }`}
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        {completedLessons.includes(selectedCourse.lessons[activeLessonIndex].id) ? "Manual Checked" : "Mark Chapter Read"}
                      </button>
                    </div>
                  </div>

                  {/* Academic Actions footer bar (Exam and Certifiers) */}
                  <div className="bg-gradient-to-r from-zinc-950 to-neutral-950 p-4 rounded-xl border border-zinc-850/40 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="space-y-1">
                      <strong className="text-xs text-white uppercase font-mono block">Academic Assessment Available</strong>
                      <p className="text-[10px] text-zinc-400 font-sans leading-tight">
                        Complete this core quiz to confirm qualification for structural certificates. Rewards +{selectedCourse.quiz.pointsReward} XP.
                      </p>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                      {currentUser.completedQuizzes.includes(selectedCourse.quiz.id) && (
                        <button
                          onClick={() => triggerCertificateBuild(selectedCourse.title)}
                          className="cursor-pointer bg-zinc-900 border border-zinc-800 text-yellow-400 font-bold font-mono text-[10px] px-4 py-2.5 rounded hover:text-yellow-300"
                        >
                          Certificate Display
                        </button>
                      )}
                      
                      <button
                        onClick={() => startQuiz(selectedCourse)}
                        className="cursor-pointer bg-cyan-500 hover:bg-cyan-400 text-neutral-950 font-bold font-mono text-[10px] px-5 py-2.5 rounded uppercase flex items-center gap-1 shrink-0"
                      >
                        <Award className="w-3.5 h-3.5" /> Launch Examination
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 4: INTERACTIVE AEROSPACE ROCKET BUILDER SANDBOX */}
        {activeTab === "sandbox" && (
          <div id="sandbox-tab-panel" className="space-y-8 text-left">
            <div className="border-b border-zinc-805 pb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="text-cyan-405 font-mono text-xs uppercase block tracking-wider font-extrabold text-cyan-400">TS AEROSPACE IGNITION LABS</span>
                <h2 className="text-2xl font-extrabold text-white">ROCKET PROPULSION SANDBOX & BOOST SIMULATOR</h2>
                <p className="text-xs text-zinc-400">Assemble multi-stage payload thrust metrics to break gravitational atmospheric resistance. Check live diagnostics logs.</p>
              </div>

              {/* Assembly mode toggle at the top boundary */}
              <div className="flex items-center gap-2 bg-zinc-950 p-1.5 rounded-xl border border-zinc-900 w-fit shrink-0">
                <button
                  onClick={() => { setSandboxBuildMode("guided"); spaceSFX.playTelemetryPing(); }}
                  className={`px-3 py-1 bg-transparent cursor-pointer rounded-lg text-[10px] font-mono uppercase font-bold transition-all ${sandboxBuildMode === "guided" ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30" : "text-zinc-500 hover:text-white"}`}
                >
                  🚀 Guided Assembly
                </button>
                <button
                  onClick={() => { setSandboxBuildMode("expert"); spaceSFX.playTelemetryPing(); }}
                  className={`px-3 py-1 bg-transparent cursor-pointer rounded-lg text-[10px] font-mono uppercase font-bold transition-all ${sandboxBuildMode === "expert" ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30" : "text-zinc-500 hover:text-white"}`}
                >
                  ⚙️ Expert Console
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Interactive Param Controllers */}
              <div className="lg:col-span-5 bg-zinc-900/30 border border-zinc-800/40 p-6 rounded-2xl space-y-6 text-left">
                
                {sandboxBuildMode === "guided" ? (
                  /* GUIDED ASSEMBLY WIZARD */
                  <div className="space-y-5 bg-zinc-950/40 p-4 border border-zinc-900 rounded-xl">
                    <div className="flex justify-between items-center border-b border-zinc-900 pb-2">
                      <span className="text-[10px] bg-cyan-950 text-cyan-400 font-mono border border-cyan-400/30 px-2 py-0.5 rounded uppercase font-bold">Guided Staging Wizard</span>
                      <span className="text-[10px] font-mono text-zinc-500">Step {guidedBuildStep} of 3</span>
                    </div>

                    {/* Step wizard dots indicator */}
                    <div className="flex items-center justify-around py-1">
                      {[1, 2, 3].map(num => (
                        <div key={num} className="flex items-center gap-1.5">
                          <div 
                            onClick={() => { setGuidedBuildStep(num); spaceSFX.playTelemetryPing(); }}
                            className={`cursor-pointer w-6 h-6 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-all ${
                              guidedBuildStep === num
                                ? "bg-cyan-500 text-neutral-900 ring-4 ring-cyan-950"
                                : guidedBuildStep > num
                                ? "bg-cyan-950 text-cyan-400 border border-cyan-500/30"
                                : "bg-zinc-900 text-zinc-650 border border-zinc-800"
                            }`}
                          >
                            {num}
                          </div>
                          <span className="text-[9px] font-mono uppercase text-zinc-500 hidden sm:inline">
                            {num === 1 ? "Identity" : num === 2 ? "Propellants" : "Staging"}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Active Step Content */}
                    {guidedBuildStep === 1 && (
                      <div className="space-y-4 pt-1">
                        <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                          🚀 Establish your rocket mission configuration serial and select a chemical propulsion system appropriate for your mission payload trajectory.
                        </p>

                        <div className="space-y-1.5">
                          <label htmlFor="guided-name-inp" className="block text-[10px] font-mono uppercase text-zinc-500">Launch Designation Serial:</label>
                          <input
                            id="guided-name-inp"
                            type="text"
                            value={rocketName}
                            onChange={(e) => setRocketName(e.target.value)}
                            placeholder="E.g. COPERNICUS-SL1"
                            className="w-full bg-zinc-950/80 border border-zinc-850 rounded px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                          />
                        </div>

                        <div className="space-y-2">
                          <span className="block text-[10px] font-mono uppercase text-zinc-500">Propulsion Cycle core:</span>
                          <div className="space-y-2">
                            {[
                              { label: "Cryogenic (Liquid H2 + Liquid O2)", val: "Cryogenic LH2/LOX", desc: "Highest chemical ISP. Supercooled, highly efficient liquid gases require complex cryo-pumps. Standard for modern heavy launch escape vehicles." },
                              { label: "Hypergolic Hydrazine", val: "Hypergolic Hydrazine", desc: "Reliable, self-igniting propellants. High storage durability and instant restart action, but chemicals are extremely toxic." },
                              { label: "Solid Booster Pellet", val: "Solid Composite Pellet", desc: "Simple configuration with enormous takeoff thrust. However, combustion is non-throttleable once ignited!" },
                              { label: "Nuclear Thermal Core", val: "Nuclear Thermal Helium", desc: "Futuristic core using raw reactor energy to heat helium payload. Yields spectacular engine Isp, optimal for outer planetary cruises." }
                            ].map((cycle) => (
                              <button
                                key={cycle.val}
                                onClick={() => { setEngineType(cycle.val); spaceSFX.playTelemetryPing(); }}
                                className={`cursor-pointer w-full text-left p-2.5 rounded-lg border transition ${
                                  engineType === cycle.val
                                    ? "bg-cyan-950/35 border-cyan-450/60 ring-1 ring-cyan-500/20"
                                    : "bg-zinc-950/85 border-zinc-900 hover:border-zinc-800"
                                }`}
                              >
                                <div className="flex justify-between items-center">
                                  <span className="text-[11px] font-bold text-white font-mono">{cycle.label}</span>
                                  {engineType === cycle.val && <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full"></span>}
                                </div>
                                <p className="text-[9px] text-zinc-450 pt-0.5 leading-normal">{cycle.desc}</p>
                              </button>
                            ))}
                          </div>
                        </div>

                        <button
                          onClick={() => { setGuidedBuildStep(2); spaceSFX.playTelemetryPing(); }}
                          className="w-full py-2 bg-cyan-950 hover:bg-cyan-900 border border-cyan-400/35 rounded text-[10px] font-mono uppercase text-cyan-300 font-bold transition flex items-center justify-center gap-1.5"
                        >
                          Next Step: Propellant Load & Tankage →
                        </button>
                      </div>
                    )}

                    {guidedBuildStep === 2 && (
                      <div className="space-y-4 pt-1">
                        <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                          ⚡ Load the liquid oxygen and hydrogen volumes. Higher levels provide sustained flight trajectory thrust, but heavy propellant weight increases launch inertia.
                        </p>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                            <span>Propellant Loading Ratio:</span>
                            <strong className="text-cyan-400 font-bold">{fuelPayload}% Capacity</strong>
                          </div>
                          <input
                            type="range"
                            min="10"
                            max="100"
                            value={fuelPayload}
                            onChange={(e) => setFuelPayload(Number(e.target.value))}
                            className="w-full h-1 bg-zinc-800 accent-cyan-400 rounded-lg appearance-none cursor-pointer"
                          />
                          <div className="flex items-center justify-between text-[8px] text-zinc-550 font-mono">
                            <span>Sub-optimal limit (10%)</span>
                            <span>Max Tankage Limit (100%)</span>
                          </div>
                        </div>

                        {/* Interactive dynamic visual tank gauge rendering */}
                        <div className="relative w-full h-24 bg-zinc-950 border border-zinc-850 rounded-xl flex items-center justify-center overflow-hidden">
                          <div 
                            className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-cyan-950 to-cyan-500/20 transition-all duration-300 border-t border-cyan-400/40" 
                            style={{ height: `${fuelPayload}%` }}
                          >
                            {/* Animated digital grids */}
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(34,211,238,0.12)_2px,_transparent_10px)] bg-[size:16px_16px] animate-pulse"></div>
                          </div>
                          <div className="z-10 font-mono text-center px-4">
                            <span className="text-[9px] text-zinc-500 block uppercase font-bold tracking-wider">FUEL PROPULSION RESERVOIR</span>
                            <strong className="text-md text-white font-black">{fuelPayload}% TOTAL RATIO LOX/LH2</strong>
                            <p className="text-[8px] text-cyan-400 block font-bold mt-0.5 uppercase tracking-wide">Inertial Weight: {Math.round(fuelPayload * 1.5)} METRIC METRIC TONS</p>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-mono uppercase text-zinc-500">Exhaust Expansion Nozzle:</label>
                          <select
                            value={nozzleType}
                            onChange={(e) => setNozzleType(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-850 rounded px-2.5 py-1.5 text-xs text-zinc-300 font-mono focus:outline-none"
                          >
                            <option value="Bell Nozzle (Optimized)">Bell Nozzle (Standard sea-level expansion)</option>
                            <option value="Aerospike Altitude-Compensating">Aerospike Nozzle (Altitude self-adjustment wedge)</option>
                            <option value="Conical Sea-Level Shell">Conical Expansion nozzle (Heavy takeoff booster)</option>
                          </select>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => { setGuidedBuildStep(1); spaceSFX.playTelemetryPing(); }}
                            className="w-1/3 py-2 bg-zinc-950 border border-zinc-900 text-zinc-400 hover:text-white rounded text-[10px] font-mono uppercase transition"
                          >
                            ← Back
                          </button>
                          <button
                            onClick={() => { setGuidedBuildStep(3); spaceSFX.playTelemetryPing(); }}
                            className="w-2/3 py-2 bg-cyan-950 hover:bg-cyan-900 border border-cyan-405/35 text-cyan-300 rounded text-[10px] font-mono uppercase font-bold transition flex items-center justify-center gap-1.5"
                          >
                            Staging Division Layout →
                          </button>
                        </div>
                      </div>
                    )}

                    {guidedBuildStep === 3 && (
                      <div className="space-y-4 pt-1">
                        <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                          ⚙️ Configure multi-stage structural divisions. Dropping heavy depleted lower boosters reduces structural dry-mass, allowing upper core stages to reach orbit velocity easily.
                        </p>

                        <div className="space-y-2">
                          <span className="block text-[10px] font-mono uppercase text-zinc-500">Staging Structural Architecture:</span>
                          <div className="grid grid-cols-3 gap-2">
                            {[1, 2, 3].map(num => (
                              <button
                                key={num}
                                onClick={() => { setStages(num); spaceSFX.playTelemetryPing(); }}
                                className={`cursor-pointer border py-2 rounded text-xs font-semibold font-mono uppercase text-center transition-all ${
                                  stages === num
                                    ? "bg-cyan-950/40 border-cyan-400 text-cyan-300 ring-1 ring-cyan-500/20"
                                    : "bg-zinc-950 border-zinc-900 text-zinc-450 hover:text-white"
                                }`}
                              >
                                {num} {num === 1 ? "Single Stage" : "Stages"}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Staging descriptive parameters */}
                        <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-lg font-mono text-[9px] text-zinc-450 space-y-1 leading-normal">
                          <div className="text-cyan-400 font-bold uppercase pb-0.5">🚀 Staging Diagnostics:</div>
                          <div>• Stage 1 Configuration: Sea level heavy atmospheric escape stage.</div>
                          {stages >= 2 && <div>• Stage 2 Configuration: Vacuum optimized upper engine.</div>}
                          {stages >= 3 && <div>• Stage 3 Configuration: Final hypergolic circularization kick booster.</div>}
                          <p className="pt-1 text-[8px] text-zinc-500 italic">"Multi-staging minimizes mass inertia dynamically according to Tsiolkovsky Formula."</p>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => { setGuidedBuildStep(2); spaceSFX.playTelemetryPing(); }}
                            className="w-1/3 py-2 bg-zinc-950 border border-zinc-900 text-zinc-400 hover:text-white rounded text-[10px] font-mono uppercase transition"
                          >
                            ← Back
                          </button>
                          <button
                            onClick={() => {
                              spaceSFX.playLaunchSuccess();
                              setSandboxBuildMode("expert");
                              setGuidedBuildStep(1);
                              setNotification({ message: `Boom! ${rocketName} successfully optimized & compiled for ignition runway parameters!`, type: "success" });
                            }}
                            className="w-2/3 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-neutral-950 font-black rounded text-[10px] font-mono uppercase flex items-center justify-center gap-1 transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                          >
                            🔒 Compile & Lock Booster
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* EXPERT PARAMETERS PANEL */
                  <div className="space-y-6">
                    {/* Rocket name input */}
                    <div className="space-y-2">
                      <label htmlFor="rocket-name-inp" className="block text-[11px] font-mono uppercase text-zinc-400">Launch Configuration Serial:</label>
                      <input
                        id="rocket-name-inp"
                        type="text"
                        value={rocketName}
                        onChange={(e) => setRocketName(e.target.value)}
                        placeholder="E.g. SADAT-BOOSTER-SL1"
                        className="w-full bg-zinc-950/80 border border-zinc-800/80 rounded px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                      />
                    </div>

                    {/* Propulsion fuel volume slider */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                        <span>Propellant Load / Tankage:</span>
                        <strong className="text-cyan-400 font-bold">{fuelPayload}%</strong>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="100"
                        value={fuelPayload}
                        onChange={(e) => setFuelPayload(Number(e.target.value))}
                        className="w-full h-1 bg-zinc-800 accent-cyan-400 rounded-lg appearance-none cursor-pointer"
                      />
                      <div className="flex items-center justify-between text-[9px] text-zinc-500 font-mono uppercase">
                        <span>Sub-optimal limit (10%)</span>
                        <span>Max Overload (100%)</span>
                      </div>
                    </div>

                    {/* Rocket Stages Selectors */}
                    <div className="space-y-2">
                      <span className="block text-[11px] font-mono uppercase text-zinc-400">Structural Stage Division:</span>
                      <div className="grid grid-cols-3 gap-2">
                        {[1, 2, 3].map(num => (
                          <button
                            key={num}
                            onClick={() => setStages(num)}
                            className={`cursor-pointer border py-2.5 rounded text-xs font-semibold font-mono uppercase text-center ${
                              stages === num
                                ? "bg-cyan-950/40 border-cyan-400 text-cyan-300"
                                : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white"
                            }`}
                          >
                            {num} {num === 1 ? "Stage (Heavy)" : "Stages"}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Propulsion cycles */}
                    <div className="space-y-2">
                      <span className="block text-[11px] font-mono uppercase text-zinc-400">Chemical Propulsion Cycle:</span>
                      <select
                        value={engineType}
                        onChange={(e) => setEngineType(e.target.value)}
                        className="w-full bg-zinc-950/80 border border-zinc-800/80 rounded px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                      >
                        <option value="Cryogenic LH2/LOX">Cryogenic System (Liquid H2 + Liquid O2)</option>
                        <option value="Hypergolic Hydrazine">Hypergolic Hydrazine (Instant self-ignition)</option>
                        <option value="Solid Composite Pellet">Solid Booster composite (Zero mechanical throttle)</option>
                        <option value="Nuclear Thermal Helium">Nuclear Thermal (High theoretical Specific Impulse)</option>
                      </select>
                    </div>

                    {/* Nozzle nozzle configuration */}
                    <div className="space-y-2">
                      <span className="block text-[11px] font-mono uppercase text-zinc-400">De Laval Nozzle Configuration:</span>
                      <select
                        value={nozzleType}
                        onChange={(e) => setNozzleType(e.target.value)}
                        className="w-full bg-zinc-950/80 border border-zinc-800/80 rounded px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                      >
                        <option value="Bell Nozzle (Optimized)">Bell Nozzle (Optimized for ambient backpressure)</option>
                        <option value="Aerospike Altitude-Compensating">Aerospike (Altitude-Compensating wedge plug)</option>
                        <option value="Conical Sea-Level Shell">Conical expansion nozzle (Sea-Level Booster)</option>
                      </select>
                    </div>
                  </div>
                )}

                <div className="border-t border-zinc-800/60 pt-4 space-y-4">
                  {/* Simulation launcher controller mode (Autopilot vs Manual steps) */}
                  <div className="flex items-center gap-2 bg-zinc-950 p-1.5 rounded-xl border border-zinc-900 w-full justify-between">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase font-bold pl-1.5">Simulation Engine:</span>
                    <div className="flex gap-1 shrink-0">
                      <button
                        disabled={launching}
                        onClick={() => { setLaunchControlMode("autopilot"); spaceSFX.playTelemetryPing(); }}
                        className={`px-3 py-1 bg-transparent cursor-pointer rounded text-[10px] font-mono uppercase font-black transition-all ${launchControlMode === "autopilot" ? "bg-cyan-500 text-neutral-950" : "text-zinc-500 hover:text-zinc-300 disabled:opacity-50"}`}
                      >
                        🤖 Autopilot
                      </button>
                      <button
                        disabled={launching}
                        onClick={() => { setLaunchControlMode("manual"); spaceSFX.playTelemetryPing(); }}
                        className={`px-3 py-1 bg-transparent cursor-pointer rounded text-[10px] font-mono uppercase font-black transition-all ${launchControlMode === "manual" ? "bg-cyan-500 text-neutral-950" : "text-zinc-500 hover:text-zinc-300 disabled:opacity-50"}`}
                      >
                        🎮 Manual
                      </button>
                    </div>
                  </div>

                  {/* Ignition Action controls */}
                  {launchControlMode === "manual" && launching ? (
                    /* STEP-BY-STEP MANUAL FLIGHT INSTRUCTIONS ENGINE BUTTONS */
                    <div className="bg-zinc-950 p-3.5 border border-amber-500/20 rounded-xl space-y-3 animate-pulse">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono text-amber-400 font-extrabold uppercase tracking-widest flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping"></span> MANUAL SEQUENCER ACTIVE
                        </span>
                        <span className="text-[9px] font-mono text-zinc-450">Step {manualLaunchStep} / 6</span>
                      </div>

                      <button
                        onClick={advanceManualLaunchStep}
                        className="cursor-pointer w-full py-3 bg-gradient-to-r from-amber-550 to-orange-550 hover:from-amber-400 hover:to-orange-400 text-neutral-950 rounded-xl font-mono text-xs font-black uppercase text-center shadow-[0_0_20px_rgba(245,158,11,0.3)] animate-pulse"
                      >
                        {manualLaunchStep === 1 && "🔥 FIRE CORE SPARKS (IGNITION)"}
                        {manualLaunchStep === 2 && "🚀 RELEASE CLAMPS (LIFT-OFF ASCENT)"}
                        {manualLaunchStep === 3 && "🛡️ BYPASS MAX-Q DYNAMIC TRANSISTOR"}
                        {manualLaunchStep === 4 && "⚙️ DETACH LOWER BOOSTER STAGE-1"}
                        {manualLaunchStep === 5 && "📦 SHED OUTSIDE PROTECTIVE FAIRINGS"}
                        {manualLaunchStep === 6 && "💫 CIRCULARIZATION ORBIT BURN (FINAL)"}
                      </button>

                      <p className="text-[8px] font-mono text-zinc-500 text-center leading-relaxed">
                        Assess real-time digital feed or telemetry charting arrays on right columns while engaging manual stages!
                      </p>
                    </div>
                  ) : (
                    /* STANDARD MASTER IGNITION SWITCH BUTTON */
                    <button
                      onClick={triggerLaunch}
                      disabled={launching}
                      className={`cursor-pointer w-full py-3 rounded-xl font-mono text-xs font-extrabold uppercase transition-all flex items-center justify-center gap-2 ${
                        launching
                          ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700/30"
                          : "bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-neutral-950 hover:shadow-[0_0_20px_rgba(249,115,22,0.4)]"
                      }`}
                    >
                      <Flame className={`w-4 h-4 ${launching ? '' : 'animate-pulse'}`} />
                      {launchControlMode === "manual" ? "INITIATE MANUAL SEQUENCER" : "ACTIVATE AUTOPILOT LAUNCH"}
                    </button>
                  )}
                </div>
              </div>

              {/* Right Column: Visual Booster display and Diagnostic terminal */}
              <div className="lg:col-span-7 bg-black border border-zinc-850 p-6 rounded-2xl flex flex-col justify-between h-[525px] relative">
                
                {/* Visual telemetry screening subtabs */}
                <div className="flex justify-between items-center bg-zinc-950 p-2 rounded-xl border border-zinc-900 mb-4">
                  <span className="text-[10px] text-cyan-400 font-mono font-bold uppercase tracking-wider pl-1 font-extrabold flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" /> telemetry screen
                  </span>
                  <div className="flex bg-zinc-900 rounded p-0.5 border border-zinc-850">
                    <button
                      onClick={() => { setSandboxViewMode("visualizer"); spaceSFX.playTelemetryPing(); }}
                      className={`px-3 py-1 cursor-pointer rounded text-[9px] font-mono uppercase font-semibold transition-all ${sandboxViewMode === "visualizer" ? "bg-zinc-800 text-cyan-400 font-bold" : "text-zinc-500 hover:text-zinc-300"}`}
                    >
                      🎥 Live Feed
                    </button>
                    <button
                      onClick={() => { setSandboxViewMode("telemetryChart"); spaceSFX.playTelemetryPing(); }}
                      className={`px-3 py-1 cursor-pointer rounded text-[9px] font-mono uppercase font-semibold transition-all ${sandboxViewMode === "telemetryChart" ? "bg-zinc-800 text-cyan-400 font-bold" : "text-zinc-500 hover:text-zinc-300"}`}
                    >
                      📈 Line Chart
                    </button>
                  </div>
                </div>

                {/* Subtab Content Area */}
                <div className="flex-1 rounded-xl bg-zinc-950/40 relative overflow-hidden flex items-center justify-center border border-zinc-900 mb-4 py-4 px-2">
                  <div className="absolute inset-0 bg-radial from-transparent to-neutral-950 pointer-events-none"></div>

                  {sandboxViewMode === "visualizer" ? (
                    /* VIEW MODE: VISUALIZER OPTICAL TELESCOPE FEED */
                    <div className="w-full h-full flex flex-col items-center justify-center space-y-4">
                      {launching ? (
                        /* ACTIVELY FLIGHT SIMULATION ANIMATIONS */
                        <div className="text-center space-y-3 w-full">
                          {/* Live high altitude rocket telemetry stats overlay */}
                          <div className="absolute top-2 left-3 flex justify-between right-3 font-mono text-[8px] text-zinc-550">
                            <div>CAMERA FEED: CORE_CAM_A</div>
                            <div className="text-cyan-400 font-black animate-pulse">● TELEMETRY STREAM LIVE</div>
                          </div>

                          {/* Rising fire rocket vector */}
                          <div className="relative inline-block animate-bounce">
                            <Rocket className="w-12 h-12 text-cyan-400 mx-auto" style={{ transform: 'rotate(-45deg)' }} />
                            <div className="absolute top-10 left-1/2 -translate-x-1/2 space-y-1">
                              {/* Glowing live deplete propellant exhaust tail */}
                              <div className="w-4 h-12 bg-gradient-to-b from-orange-500 via-yellow-400 to-transparent mx-auto rounded-full animate-pulse"></div>
                              <div className="w-2 h-7 bg-gradient-to-b from-red-650 to-transparent mx-auto rounded-full"></div>
                            </div>
                          </div>

                          <div className="space-y-1 mt-2">
                            <span className="block text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-bold">ALTITUDE CLIMBING PROFILE</span>
                            <div className="text-2xl font-mono font-black text-white">{launchProgress}% Done</div>
                          </div>

                          {/* Dynamic visual smooth depletion horizontal fuel gauge */}
                          <div className="w-48 bg-zinc-950 border border-zinc-900 p-0.5 rounded-full mx-auto overflow-hidden relative">
                            <div className="bg-gradient-to-r from-orange-550 to-amber-400 h-2 rounded-full transition-all duration-300" style={{ width: `${liveLaunchFuel}%` }}></div>
                            <span className="absolute top-0 right-2 font-mono text-[8px] font-bold text-zinc-400 uppercase">Fuel: {Math.round(liveLaunchFuel)}%</span>
                          </div>
                        </div>
                      ) : launchSuccess === true ? (
                        /* Successful Staging Outcome View */
                        <div className="text-center space-y-3 max-w-sm px-4">
                          <div className="w-12 h-12 bg-green-950/60 text-green-400 rounded-full border border-green-500/40 flex items-center justify-center text-3xl mx-auto animate-bounce">
                            🚀
                          </div>
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Atmospheric insertion success</h4>
                          <p className="text-[10px] text-zinc-400 leading-normal">
                            The {rocketName} achieved orbital entry velocity using {engineType} propellant. Velocity: 7.82 km/s.
                          </p>
                        </div>
                      ) : launchSuccess === false ? (
                        /* Unsuccessful Staging Outcome screen */
                        <div className="text-center space-y-3 max-w-sm px-4">
                          <div className="w-12 h-12 bg-red-950/60 text-red-500 rounded-full border border-red-500/40 flex items-center justify-center text-2xl mx-auto">
                            💥
                          </div>
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Sub-orbital payload crash</h4>
                          <p className="text-[10px] text-zinc-400 leading-normal">
                            Thrust payload failure. The current stage division ({stages} stage) with fuel load ({fuelPayload}%) ran dry prior to exit validation bounds.
                          </p>
                        </div>
                      ) : (
                        /* Static Blueprint layout of Selected Rocket configuration with vertical fuel gauge */
                        <div className="flex flex-col items-center space-y-2 font-mono w-full">
                          
                          {/* Interactive Blueprint diagram vector schema */}
                          <div className="border border-zinc-900 rounded-xl p-4 bg-zinc-950/50 flex flex-col items-center relative w-max px-8">
                            <div className="absolute left-2.5 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1 font-mono text-[7px] text-zinc-650">
                              <span className="rotate-270 uppercase inline-block pr-1 font-bold">tankage</span>
                              {/* Visual sidebar mini fuel gauge */}
                              <div className="w-2.5 h-16 bg-zinc-900 border border-zinc-800 rounded relative overflow-hidden">
                                <div className="absolute bottom-0 left-0 right-0 bg-cyan-500" style={{ height: `${fuelPayload}%` }}></div>
                              </div>
                              <span className="text-cyan-400 font-bold">{fuelPayload}%</span>
                            </div>

                            <div className="w-3.5 h-3.5 bg-cyan-400/20 border border-cyan-400 rounded-full mb-1"></div>
                            <div className="w-6 h-10 border border-cyan-500/30 rounded flex items-center justify-center mb-1 text-[8px] text-cyan-400">PAYLOAD</div>
                            
                            {stages >= 2 && (
                              <div className="w-7 h-8 border border-cyan-500/30 rounded flex items-center justify-center mb-1 text-[8px] text-cyan-505 text-cyan-453">STAGE 2</div>
                            )}
                            {stages >= 3 && (
                              <div className="w-8 h-8 border border-purple-500/30 rounded flex items-center justify-center mb-1 text-[8px] text-purple-400">STAGE 3</div>
                            )}

                            <div className="w-9 h-12 border border-cyan-400/40 rounded flex flex-col items-center justify-center mb-1 bg-zinc-950/80">
                              <span className="text-[7px] text-cyan-400">FUEL CORE</span>
                              <span className="text-[8px] text-cyan-300 font-bold">{fuelPayload}% VO</span>
                            </div>
                            {/* Nozzles base vector */}
                            <div className="w-6 h-3 bg-red-400/20 border-x border-t border-red-400/60 rounded-t"></div>
                            <div className="w-8 h-3.5 border-x border-b border-red-400/40 rounded-b"></div>
                          </div>

                          <div className="text-center pt-1">
                            <h4 className="text-[10px] font-bold text-white uppercase">{rocketName} STAGING SCHEMATICS</h4>
                            <span className="text-[8px] text-zinc-550 uppercase font-mono">{nozzleType} Installed • {engineType} Core</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* VIEW MODE: TELEMETRY RECHARTS LINE CHART */
                    <div className="w-full h-full flex flex-col justify-between py-1 px-1">
                      {/* Sub-header inside chart area */}
                      <div className="flex border-b border-zinc-900 pb-1.5 justify-between items-center text-[8px] font-mono text-zinc-500">
                        <span>FLIGHT PROFILE PLOTTER V2</span>
                        <span className="text-cyan-400 font-bold">SOLID: Active Altitude (km) • DASH: Target Optimal Pathway</span>
                      </div>

                      {/* Line Chart rendering container */}
                      <div className="flex-1 w-full min-h-[175px] pt-1">
                        <ResponsiveContainer width="99%" height="100%">
                          <ReChartsLineChart
                            data={launchAltitudeTimeline.length === 0 ? [
                              { time: 0, altitude: 0, velocity: 0, referenceAltitude: 0, referenceVelocity: 0 },
                              { time: 1.2, altitude: 0, velocity: 0, referenceAltitude: 35, referenceVelocity: 1.5 },
                              { time: 2.4, altitude: 0, velocity: 0, referenceAltitude: 85, referenceVelocity: 3.2 },
                              { time: 3.6, altitude: 0, velocity: 0, referenceAltitude: 145, referenceVelocity: 4.8 },
                              { time: 4.8, altitude: 0, velocity: 0, referenceAltitude: 210, referenceVelocity: 6.2 },
                              { time: 6.0, altitude: 0, velocity: 0, referenceAltitude: 275, referenceVelocity: 7.1 },
                              { time: 7.2, altitude: 0, velocity: 0, referenceAltitude: 320, referenceVelocity: 7.8 }
                            ] : launchAltitudeTimeline.map(point => ({
                              ...point,
                              // Draw reference line on top nicely as a goal
                              referenceAltitude: Math.round(320 * Math.pow(point.time / 7.2, 2.2))
                            }))}
                          >
                            <ReChartsCartesianGrid stroke="#161b22" strokeDasharray="3 3" />
                            <ReChartsXAxis 
                              dataKey="time" 
                              stroke="#57606a" 
                              fontSize={8} 
                              fontFamily="monospace"
                              tickFormatter={(val) => `${val}s`}
                              label={{ value: 'Flight Elapsed Time', position: 'insideBottom', offset: -2, fill: '#57606a', fontSize: 8 }}
                            />
                            <ReChartsYAxis 
                              yAxisId="left"
                              orientation="left"
                              domain={[0, 400]}
                              stroke="#06b6d4" 
                              fontSize={8} 
                              fontFamily="monospace"
                              tickFormatter={(val) => `${val}km`}
                            />
                            <ReChartsYAxis 
                              yAxisId="right"
                              orientation="right"
                              domain={[0, 10]}
                              stroke="#3b82f6" 
                              fontSize={8} 
                              fontFamily="monospace"
                              tickFormatter={(val) => `${val}km/s`}
                            />
                            <ReChartsTooltip 
                              contentStyle={{ backgroundColor: "#090d16", borderColor: "#21262d", borderRadius: "8px", fontSize: "9px" }} 
                              itemStyle={{ color: "#f0f6fc" }}
                            />
                            <ReChartsLegend wrapperStyle={{ fontSize: "8px", fontFamily: "monospace", color: "#8b949e", paddingTop: 4 }} />
                            
                            {/* Live Drawing Solid Lines */}
                            <ReChartsLine 
                              yAxisId="left"
                              type="monotone" 
                              dataKey="altitude" 
                              stroke="#06b6d4" 
                              strokeWidth={2} 
                              dot={false}
                              activeDot={{ r: 5 }}
                              name="Alt (km)"
                            />
                            <ReChartsLine 
                              yAxisId="right"
                              type="monotone" 
                              dataKey="velocity" 
                              stroke="#3b82f6" 
                              strokeWidth={1.5} 
                              dot={false}
                              activeDot={{ r: 4 }}
                              name="Vel (km/s)"
                            />

                            {/* Dotted target trajectory lines */}
                            <ReChartsLine 
                              yAxisId="left"
                              type="monotone" 
                              dataKey="referenceAltitude" 
                              stroke="#30363d" 
                              strokeWidth={1} 
                              strokeDasharray="4 4" 
                              dot={false}
                              name="Target Path-Al"
                            />
                          </ReChartsLineChart>
                        </ResponsiveContainer>
                      </div>

                      {/* Display live flight coordinates readouts */}
                      <div className="flex font-mono text-[9px] text-zinc-500 justify-between items-center bg-zinc-950 p-2.5 rounded border border-zinc-900">
                        <div>ELAPSED: <span className="text-white font-bold">{launchElapsedTime}s</span></div>
                        <div>ALTITUDE: <span className="text-cyan-405 font-bold text-cyan-400">
                          {launchAltitudeTimeline.length === 0 ? "0 km" : `${launchAltitudeTimeline[launchAltitudeTimeline.length - 1].altitude} km`}
                        </span></div>
                        <div>VELOCITY: <span className="text-blue-450 font-bold text-blue-400">
                          {launchAltitudeTimeline.length === 0 ? "0 km/s" : `${launchAltitudeTimeline[launchAltitudeTimeline.length - 1].velocity} km/s`}
                        </span></div>
                        <div className="hidden sm:block">STATUS: <span className="text-yellow-400 uppercase font-bold text-[8px]">
                          {launchAltitudeTimeline.length === 0 ? "Awaiting Core" : launchAltitudeTimeline[launchAltitudeTimeline.length - 1].stage}
                        </span></div>
                      </div>
                    </div>
                  )}

                </div>

                {/* Telemetry scrolling readout terminal */}
                <div className="h-44 bg-zinc-950 border border-zinc-850/60 text-xs font-mono p-4 rounded-xl flex flex-col justify-between">
                  <span className="text-[9px] text-cyan-400 uppercase tracking-widest pb-1 border-b border-zinc-900 block font-bold">Scofield Control Center Telemetry Logs</span>
                  
                  <div className="flex-1 overflow-y-auto space-y-1.5 py-2 text-justify select-zinc text-[10px] text-zinc-400">
                    {launchTelemetry.length === 0 ? (
                      <div>[SYSTEM_STATUS] Online and awaiting ignition input variables...</div>
                    ) : (
                      launchTelemetry.map((log, idx) => (
                        <div key={idx} className={log.includes("SUCCESS") ? "text-green-400" : log.includes("CRITICAL") ? "text-red-400 block font-bold" : ""}>
                          {log}
                        </div>
                      ))
                    )}
                  </div>

                  <span className="text-[9px] text-zinc-650 block text-right">TS-SPACE COMPILER CORE SIGNAL ACCESS</span>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* TAB 5: LEADERBOARD OF ACADEMY SCHOLARS */}
        {activeTab === "leaderboard" && (
          <div id="leaderboard-tab-panel" className="space-y-8 text-left">
            <div className="border-b border-zinc-800 pb-4">
              <span className="text-cyan-400 font-mono text-xs uppercase block tracking-wider font-extrabold font-mono">Global Program Ranks</span>
              <h2 className="text-2xl font-extrabold text-white">TS SPACE PROGRAM HALL OF SCHOLARS</h2>
              <p className="text-xs text-zinc-400">Points ladder including international engineering scholars registered into academy rosters.</p>
            </div>

            {/* Glowing scoreboard table list */}
            <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-2xl overflow-hidden p-6 text-left space-y-6">
              
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="bg-zinc-950/80 px-4 py-2 rounded-xl text-xs font-mono font-bold border border-zinc-800 flex items-center gap-2">
                  <Users className="w-4 h-4 text-cyan-400" /> Currently Enrolled: &nbsp; <span className="text-cyan-400">{leaderboard.length + 8} Active Candidates</span>
                </div>
                <button
                  onClick={() => setShowRegModal(true)}
                  className="cursor-pointer bg-cyan-950 hover:bg-cyan-900 border border-cyan-400/30 text-cyan-300 font-bold font-mono text-xs px-4 py-2 rounded transition"
                >
                  Register New Cadet
                </button>
              </div>

              {/* Table rendering elements */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-zinc-200 border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 font-mono text-zinc-400 uppercase text-[10px] tracking-wider bg-zinc-950/40">
                      <th className="p-3 w-16 text-center">Rank ID</th>
                      <th className="p-3">Candidate Scholar</th>
                      <th className="p-3">Cadet Level Roster</th>
                      <th className="p-3">Core Badges</th>
                      <th className="p-3 text-center">Modules Passed</th>
                      <th className="p-3 text-right">Validated Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/40">
                    {leaderboard.map((item, index) => {
                      const isCurrentUser = item.name === currentUser.name;
                      return (
                        <tr
                          key={item.id}
                          className={`hover:bg-zinc-950/50 transition-colors ${
                            isCurrentUser ? "bg-cyan-950/30 text-white font-bold border-y border-cyan-500/30" : ""
                          }`}
                        >
                          <td className="p-3 text-center font-mono">
                            {index === 0 && <span className="text-xl">🥇</span>}
                            {index === 1 && <span className="text-xl">🥈</span>}
                            {index === 2 && <span className="text-xl">🥉</span>}
                            {index > 2 && <span className="text-zinc-500">#{index + 1}</span>}
                          </td>
                          <td className="p-3 font-semibold flex items-center gap-2 text-justify">
                            <span className="text-md">🪐</span>
                            <div>
                              <span>{item.name}</span>
                              {isCurrentUser && (
                                <span className="bg-cyan-500/10 text-cyan-400 text-[8px] font-mono border border-cyan-500/20 px-1 rounded ml-1.5 uppercase">
                                  You
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-3 font-mono text-[10px] uppercase text-zinc-400">
                            {item.rank}
                          </td>
                          <td className="p-3 italic text-zinc-300">
                            {item.badge}
                          </td>
                          <td className="p-3 text-center font-mono text-cyan-400">
                            {item.completedQuizzes} Modules
                          </td>
                          <td className="p-3 text-right font-mono font-bold text-gray-300">
                            {item.points} XP
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Leaderboard instructions overlay */}
              <div className="bg-zinc-950/80 p-4 rounded-xl border border-zinc-800 p-4 text-xs space-y-1">
                <strong className="text-white block uppercase font-mono tracking-wider">How to secure leaderboard rank positions?</strong>
                <p className="text-zinc-400 select-none">
                  Students earn +25 points for every lesson unit marked complete, and +80 - 150 points for passing examinations. Live testing calculations on the Rocket propulsion sandbox can also award up to +50 points recursively.
                </p>
              </div>

            </div>
          </div>
        )}

        {/* TAB 6: AUTHENTICATION AND ROLE DASHBOARDS */}
        {activeTab === "dashboard" && (
          <div id="dashboard-tab-panel" className="space-y-8 text-left">
            
            {/* Main Header */}
            <div className="border-b border-zinc-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-cyan-400 font-mono text-xs uppercase block tracking-wider">TS DIGITAL ACCESS PANEL</span>
                <h2 className="text-2xl font-extrabold text-white uppercase justify-start">ROLE DIAGNOSTICS: {currentUser.role} DASHBOARD</h2>
                <p className="text-xs text-zinc-400">Manage submissions, mock project grades, configurations, or instantly switch profiles below.</p>
              </div>

              {/* Toggle controls */}
              <div id="rapid-role-switcher" className="bg-zinc-950 p-1 rounded-lg border border-zinc-800 flex items-center flex-wrap gap-1.5 text-xs font-mono">
                <span className="text-[10px] text-zinc-400 px-2 uppercase font-bold">Rapid Roster:</span>
                <button
                  onClick={() => handleRapidLogin("student", "Dia Sen")}
                  className="cursor-pointer bg-zinc-900 text-cyan-300 px-2 py-1 rounded hover:bg-zinc-805"
                >
                  Student (Dia)
                </button>
                <button
                  onClick={() => handleRapidLogin("teacher", "Instructor Sanyal")}
                  className="cursor-pointer bg-zinc-900 text-purple-300 px-2 py-1 rounded hover:bg-zinc-805"
                >
                  Teacher (Sanyal)
                </button>
                <button
                  onClick={() => handleRapidLogin("admin", "Director Tanvir")}
                  className="cursor-pointer bg-zinc-900 text-yellow-300 px-2.5 py-1 rounded hover:bg-zinc-805"
                >
                  Admin (Tanvir)
                </button>
              </div>
            </div>

            {currentUser.name === "Guest Cadet" ? (
              <div className="max-w-md mx-auto bg-zinc-900 border-2 border-cyan-500/10 rounded-2xl p-6 relative flex flex-col space-y-6 shadow-[0_0_50px_rgba(6,182,212,0.15)] animate-fade-in">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-purple-500 to-blue-500"></div>
                
                {/* Header */}
                <div className="text-center space-y-1">
                  <span className="text-[10px] text-cyan-400 font-mono uppercase tracking-widest font-extrabold block">
                    ★ TELEMETRY UPLINK HANDSHAKE ★
                  </span>
                  <h3 className="text-xl font-extrabold text-white uppercase tracking-tight">Mission Control Access</h3>
                  <p className="text-xs text-zinc-500 font-mono">Authenticate your celestial signature credentials below</p>
                </div>

                {/* Tab switcher */}
                <div className="grid grid-cols-2 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
                  <button
                    onClick={() => { setAuthTab("login"); setAuthError(""); }}
                    className={`py-2 rounded-lg text-xs font-mono font-bold uppercase transition ${
                      authTab === "login" 
                        ? "bg-cyan-950 text-cyan-400 border border-cyan-800/35" 
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    🔒 Security Login
                  </button>
                  <button
                    onClick={() => { setAuthTab("register"); setAuthError(""); }}
                    className={`py-2 rounded-lg text-xs font-mono font-bold uppercase transition ${
                      authTab === "register" 
                        ? "bg-purple-950 text-purple-400 border border-purple-850/35" 
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    🚀 Cadet Signup
                  </button>
                </div>

                {authError && (
                  <p className="bg-red-950/40 text-red-400 border border-red-900/30 text-[11px] px-3 py-2 rounded-lg font-mono leading-relaxed text-center">
                    {authError}
                  </p>
                )}

                {authTab === "login" ? (
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div className="space-y-1.5 text-left font-mono text-[11px]">
                      <label className="text-zinc-400 uppercase block">Security ID (Username)</label>
                      <input
                        type="text"
                        required
                        value={loginUsername}
                        onChange={(e) => setLoginUsername(e.target.value)}
                        placeholder="E.g. student or teacher"
                        className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans"
                      />
                    </div>

                    <div className="space-y-1.5 text-left font-mono text-[11px]">
                      <label className="text-zinc-400 uppercase block">Access Password</label>
                      <input
                        type="password"
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans"
                      />
                    </div>

                    <button
                      type="submit"
                      className="cursor-pointer w-full text-center bg-gradient-to-r from-cyan-500 to-blue-500 text-neutral-950 font-black py-3 rounded-xl uppercase font-mono tracking-wider text-xs shadow-[0_0_15px_rgba(6,182,212,0.25)] hover:shadow-[0_0_25px_rgba(6,182,212,0.4)] transition-all"
                    >
                      Establish Telemetry Uplink
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleRegisterSubmit} className="space-y-4">
                    <div className="space-y-1.5 text-left font-mono text-[11px]">
                      <label className="text-zinc-400 uppercase block">Cadet Full Name</label>
                      <input
                        type="text"
                        required
                        value={regFullName}
                        onChange={(e) => setRegFullName(e.target.value)}
                        placeholder="E.g. Dia Sen"
                        className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-purple-400 font-sans"
                      />
                    </div>

                    <div className="space-y-1.5 text-left font-mono text-[11px]">
                      <label className="text-zinc-400 uppercase block">Choose Security ID (Username)</label>
                      <input
                        type="text"
                        required
                        value={regUsername}
                        onChange={(e) => setRegUsername(e.target.value)}
                        placeholder="E.g. diasen"
                        className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-purple-400 font-sans"
                      />
                    </div>

                    <div className="space-y-1.5 text-left font-mono text-[11px]">
                      <label className="text-zinc-400 uppercase block">Access Password</label>
                      <input
                        type="password"
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Min 4 characters"
                        className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-purple-400 font-sans"
                      />
                    </div>

                    <div className="space-y-1.5 text-left font-mono text-[11px]">
                      <label className="text-zinc-400 uppercase block">Assigned Clearance Role</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setRegRoleSelect("student")}
                          className={`cursor-pointer py-2 rounded-xl text-[10px] font-bold uppercase text-center border transition ${
                            regRoleSelect === "student" 
                              ? "bg-cyan-950/40 border-cyan-500 text-cyan-300" 
                              : "bg-zinc-950 border-zinc-850 text-zinc-500 hover:text-zinc-300"
                          }`}
                        >
                          🧑‍🚀 Student Cadet
                        </button>
                        <button
                          type="button"
                          onClick={() => setRegRoleSelect("teacher")}
                          className={`cursor-pointer py-2 rounded-xl text-[10px] font-bold uppercase text-center border transition ${
                            regRoleSelect === "teacher" 
                              ? "bg-purple-950/40 border-purple-500 text-purple-300" 
                              : "bg-zinc-950 border-zinc-850 text-zinc-500 hover:text-zinc-300"
                          }`}
                        >
                          📡 Teacher / Admin
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="cursor-pointer w-full text-center bg-gradient-to-r from-purple-500 to-indigo-500 text-neutral-950 font-black py-3 rounded-xl uppercase font-mono tracking-wider text-xs shadow-[0_0_15px_rgba(139,92,246,0.25)] hover:shadow-[0_0_25px_rgba(139,92,246,0.4)] transition-all"
                    >
                      Authenticate New cadet
                    </button>
                  </form>
                )}

                <div className="pt-4 border-t border-zinc-850 text-[10px] text-zinc-500 font-mono text-center">
                  Seed credentials: <strong className="text-cyan-400">student</strong> / <strong className="text-cyan-400">student</strong> or <strong className="text-purple-400">teacher</strong> / <strong className="text-purple-400">teacher</strong>
                </div>
              </div>
            ) : (
              <>
                {currentUser.role === "student" && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left">
                
                {/* Left col: Profile summary cards */}
                <div className="space-y-6">
                  <div className="bg-zinc-900/20 border border-cyan-950/40 p-5 rounded-2xl relative space-y-4">
                    <span className="absolute top-4 right-4 text-3xl">🪐</span>
                    <div>
                      <span className="text-[10px] text-zinc-500 font-mono uppercase block">Active Signaling Cadet</span>
                      <h3 className="text-xl font-black text-white">{currentUser.name}</h3>
                      <span className="text-[9px] font-mono bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/30 uppercase mt-1 inline-block">
                        {currentUser.rank}
                      </span>
                    </div>

                    <div className="pt-2 space-y-2 border-t border-zinc-800/40 text-xs text-zinc-400 font-mono">
                      <div className="flex justify-between">
                        <span>Total Accumulated XP:</span>
                        <strong className="text-white">{currentUser.points} XP</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Subsystems passed:</span>
                        <strong className="text-cyan-400">{currentUser.completedQuizzes.length} / {COURSES_DATA.length} Modules</strong>
                      </div>
                    </div>

                    <button
                      onClick={() => { setRegName(currentUser.name); setShowRegModal(true); }}
                      className="cursor-pointer w-full text-center bg-zinc-950 border border-zinc-800 py-2.5 rounded font-mono text-[10px] hover:text-white transition uppercase font-bold"
                    >
                      Update Profile Identity
                    </button>
                  </div>

                  {/* Submit an archive layout */}
                  <div className="bg-zinc-900/30 border border-zinc-800/40 p-5 rounded-2xl space-y-4">
                    <span className="text-[10px] text-purple-400 font-mono uppercase font-bold block">Submit telemetry blueprint proposal</span>
                    
                    <form onSubmit={submitCustomProject} className="space-y-3 font-mono text-xs">
                      <div className="space-y-1">
                        <label htmlFor="proj-title-inp" className="block text-zinc-400 uppercase text-[9px]">Proposal Title:</label>
                        <input
                          id="proj-title-inp"
                          type="text"
                          required
                          value={customProjTitle}
                          onChange={(e) => setCustomProjTitle(e.target.value)}
                          placeholder="Mars staging calculations..."
                          className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1.5 text-xs text-white"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-zinc-400 uppercase text-[9px]">Select propulsion loop:</label>
                        <select
                          value={customProjPropulsion}
                          onChange={(e) => setCustomProjPropulsion(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1.5 text-xs text-zinc-200"
                        >
                          <option value="Cryogenic (LH2/LOX)">Cryogenic LH2/LOX</option>
                          <option value="Monopropellant Hydrazine">Monopropellant Hydrazine</option>
                          <option value="Dry Cold Gas system">Dry Cold Gas thrust</option>
                        </select>
                      </div>

                      <div className="space-y-1 font-mono">
                        <label htmlFor="proj-pay-inp" className="block text-zinc-400 uppercase text-[9px]">Payload Specifications:</label>
                        <textarea
                          id="proj-pay-inp"
                          value={customProjPayload}
                          onChange={(e) => setCustomProjPayload(e.target.value)}
                          placeholder="E.g. Lunar photography payload..."
                          className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1.5 text-[11px] text-white focus:outline-none"
                        ></textarea>
                      </div>

                      <button
                        type="submit"
                        className="cursor-pointer w-full text-center bg-gradient-to-r from-cyan-500 to-blue-500 text-neutral-950 font-bold py-2 rounded text-[11px] uppercase transition hover:opacity-90"
                      >
                        File Proposal to Teacher Queue
                      </button>
                    </form>
                  </div>
                </div>

                {/* Right col: Personal submissions history list */}
                <div className="lg:col-span-2 bg-zinc-900/10 border border-zinc-800/50 rounded-2xl p-6 space-y-5">
                  <h3 className="text-lg font-bold text-white uppercase">Your Aerospace blueprints & Proposals</h3>
                  
                  {projects.filter(p => p.studentName === currentUser.name || currentUser.name === "Guest Cadet").length === 0 ? (
                    <div className="p-12 text-center text-zinc-500 space-y-3 font-mono border border-zinc-800/20 rounded-xl bg-zinc-950/20">
                      <HelpCircle className="w-8 h-8 mx-auto text-zinc-700" />
                      <p className="text-xs">No project submissions registered. Launch in Sandbox or file a proposal above to start dynamic grading telemetry!</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {projects
                        .filter(p => p.studentName === currentUser.name || currentUser.name === "Guest Cadet")
                        .map(p => (
                          <div
                            key={p.id}
                            className="bg-zinc-950/70 p-4 rounded-xl border border-zinc-850/40 text-xs text-left text-zinc-300 space-y-3"
                          >
                            <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                              <div>
                                <strong className="text-white block font-mono uppercase">{p.title}</strong>
                                <span className="text-[9px] text-zinc-500 font-mono uppercase">{p.type} • Filed: {p.submittedAt}</span>
                              </div>
                              <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                                p.status === "APPROVED" ? "bg-green-950 text-green-400 border border-green-400/30" :
                                p.status === "SUBMITTED" ? "bg-blue-950 text-blue-450 border border-blue-450/30" : "bg-red-950 text-red-400"
                              }`}>
                                {p.status}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-zinc-400 uppercase">
                              <div>Propulsion Type: <span className="text-zinc-200">{p.parameters.propulsion}</span></div>
                              <div>Payload weights: <span className="text-zinc-200">{p.parameters.payload}</span></div>
                            </div>

                            {p.score > 0 && (
                              <div className="bg-zinc-900/60 p-2.5 rounded border border-zinc-850 text-[11px] space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] text-zinc-500 uppercase font-mono">Expert Evaluator Score:</span>
                                  <strong className="text-cyan-400 font-mono text-xs">{p.score} / 100 XP</strong>
                                </div>
                                <p className="text-zinc-400 italic font-mono text-[10px]">&quot;{p.feedback}&quot;</p>
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* DASHBOARD TYPE B: TEACHER VIEW */}
            {currentUser.role === "teacher" && (
              <div className="bg-zinc-900/10 border border-zinc-800/40 rounded-2xl p-6 text-left space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-white uppercase">Grade outstanding Academy Blueprints</h3>
                  <p className="text-xs text-zinc-400 font-mono">Validate custom satellite or propulsion configs filed by aspiring space cadets.</p>
                </div>

                <div className="space-y-4">
                  {projects.map(p => {
                    const isGradingActive = selectedProjectForGrade === p.id;
                    return (
                      <div
                        key={p.id}
                        className="bg-zinc-950 p-5 rounded-xl border border-zinc-850/40 text-xs space-y-4 text-justify"
                      >
                        <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                          <div>
                            <span className="text-[10px] font-mono text-cyan-400 uppercase">Cadet Applicant: {p.studentName}</span>
                            <strong className="text-white block font-mono text-md uppercase">{p.title}</strong>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                            p.status === "APPROVED" ? "bg-green-950 text-green-400" : "bg-blue-950 text-blue-400"
                          }`}>
                            {p.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-zinc-400 text-[11px] font-mono">
                          <div className="bg-zinc-900 p-2.5 rounded border border-zinc-850">
                            <strong>THRUST SYSTEM SCHEME:</strong>
                            <p className="text-zinc-200 uppercase">{p.parameters.propulsion}</p>
                          </div>
                          <div className="bg-zinc-900 p-2.5 rounded border border-zinc-850">
                            <strong>PAYLOAD DESCRIPTION:</strong>
                            <p className="text-zinc-200">{p.parameters.payload}</p>
                          </div>
                        </div>

                        {/* Grade feedback builder */}
                        {isGradingActive ? (
                          <div className="bg-zinc-900 p-4 rounded-xl border border-cyan-500/20 space-y-3 font-mono">
                            <h4 className="text-[10px] text-cyan-400 uppercase font-bold">Compose Grading Diagnostics</h4>
                            
                            <div className="space-y-1">
                              <label htmlFor="teacher-feed-inp" className="block text-[9px] text-zinc-500">Instructor Evaluation notes:</label>
                              <input
                                id="teacher-feed-inp"
                                type="text"
                                value={editingFeedback}
                                onChange={(e) => setEditingFeedback(e.target.value)}
                                placeholder="Splendid fuel optimization curves..."
                                className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1.5 text-xs text-white"
                              />
                            </div>

                            <div className="flex flex-wrap gap-2 pt-1">
                              <button
                                onClick={() => saveTeacherGrade(p.id, 95, "APPROVED")}
                                className="cursor-pointer bg-green-500 text-neutral-950 font-bold px-4 py-1.5 rounded text-[10px] uppercase"
                              >
                                Approve with +100XP (Excellent)
                              </button>
                              <button
                                onClick={() => saveTeacherGrade(p.id, 75, "APPROVED")}
                                className="cursor-pointer bg-cyan-500 text-neutral-950 font-bold px-4 py-1.5 rounded text-[10px] uppercase"
                              >
                                Approve with +75XP (Standard)
                              </button>
                              <button
                                onClick={() => setSelectedProjectForGrade(null)}
                                className="cursor-pointer bg-zinc-800 text-zinc-400 px-3.5 py-1.5 rounded text-[10px]"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between font-mono pt-1">
                            {p.status === "SUBMITTED" ? (
                              <button
                                onClick={() => { setSelectedProjectForGrade(p.id); setEditingFeedback(""); }}
                                className="cursor-pointer bg-cyan-950 hover:bg-cyan-900 border border-cyan-400/30 text-cyan-300 font-bold px-4 py-2 rounded text-[10px]"
                              >
                                Start Grading Evaluation
                              </button>
                            ) : (
                              <div className="space-y-1">
                                <span className="text-[10px] text-zinc-500 block uppercase">Diagnostics Broadcast:</span>
                                <div className="text-[11px] text-zinc-300 italic">&quot;{p.feedback}&quot; — Grade: {p.score}/100</div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* DASHBOARD TYPE C: ADMIN VIEW */}
            {currentUser.role === "admin" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-left">
                
                {/* Board grid 1: System settings and bulletins */}
                <div className="bg-zinc-900/20 border border-zinc-800/40 p-6 rounded-2xl space-y-4">
                  <h3 className="text-lg font-bold text-white uppercase font-mono text-cyan-400">Platform Control Matrix</h3>
                  
                  <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850/40 space-y-3 font-mono text-xs">
                    <span className="text-[10px] text-zinc-500 uppercase block">Global variables reset</span>
                    
                    <button
                      onClick={() => {
                        safeStorage.clear();
                        setCurrentUser({
                          name: "Guest Cadet",
                          role: "student",
                          points: 120,
                          completedQuizzes: [],
                          rank: "Cadet Pioneer",
                          avatar: "🪐"
                        });
                        setLeaderboard(INITIAL_LEADERBOARD);
                        setSatellites(INITIAL_SATELLITES);
                        setProjects(MOCK_PROJECTS);
                        setNotification({ message: "Database refreshed to standard launch parameters!", type: "success" });
                      }}
                      className="cursor-pointer text-center w-full bg-red-950 hover:bg-red-900 text-red-400 border border-red-500/20 py-2 rounded font-bold uppercase transition"
                    >
                      Reset Telemetry Database
                    </button>
                  </div>

                  <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850/40 space-y-2 text-xs">
                    <strong className="font-mono text-white block uppercase text-[10px] text-zinc-400">Launch control terminal settings</strong>
                    <div className="flex items-center justify-between text-[11px] font-mono text-zinc-300">
                      <span>Specific fuel gravity threshold:</span>
                      <span className="text-cyan-400">50% Minimum</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-zinc-305">
                      <span>Antenna telemetry channels:</span>
                      <span className="text-cyan-400">1420.4 MHz (Locked)</span>
                    </div>
                  </div>
                </div>

                {/* Board grid 2: Live diagnostics logs */}
                <div className="bg-zinc-900/10 border border-zinc-800 p-6 rounded-2xl space-y-3 font-mono text-xs">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white uppercase text-purple-400">Main infrastructure log stream</h3>
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-ping"></span>
                  </div>

                  <div className="bg-zinc-950 p-4 rounded-xl h-[220px] overflow-y-auto space-y-1.5 text-[10px] text-zinc-400 text-left">
                    <div>[SYS] Antennas bound successfully to SADAT-1 LEO payload.</div>
                    <div>[SYS] Serial telemetry stream established: 115200 Baud rate.</div>
                    <div>[SYS] Main sequence H-R model parsed correctly.</div>
                    <div>[SYS] TS Space program certificates registry check complete.</div>
                    <div>[INFO] Tanvir Sadat designated Administrator active credentials.</div>
                    <div>[INFO] Reading modules cache loaded... 100% capacity.</div>
                  </div>
                </div>

              </div>
            )}

          </div>
        )}

      </main>

      {/* POPUP MODAL: Certificate Display Viewer */}
      {showCertPreview && (
        <div id="certification-lightbox" className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-zinc-950 border-2 border-yellow-500/80 rounded-2xl max-w-2xl w-full p-6 space-y-6 text-center shadow-[0_0_30px_rgba(234,179,8,0.2)] font-serif relative">
            
            {/* Certificate visual frame block */}
            <div className="border border-double border-yellow-500/40 p-6 bg-zinc-900/30 text-center space-y-6 relative rounded-xl">
              
              {/* Gold program seal watermark */}
              <div className="absolute top-5 right-5 w-16 h-16 border-2 border-dashed border-yellow-500/20 rounded-full flex items-center justify-center text-[25px] opacity-40 select-none font-sans">
                TS
              </div>

              <div>
                <span className="text-xs text-yellow-500 font-mono tracking-widest uppercase block mb-1">TS SPACE PROGRAM ORGANIZATION</span>
                <span className="font-sans text-[10px] text-zinc-500 font-mono uppercase tracking-wider block">FOUNDER & PROGRAM DIRECTOR: TANVIR SADAT</span>
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl md:text-3xl text-white font-extrabold tracking-tight italic">Certificate of Orbit Competency</h2>
                <div className="h-[1px] w-24 bg-yellow-500/60 mx-auto"></div>
              </div>

              <p className="font-sans text-xs text-zinc-400">This certifies that aspiring cadet</p>

              {/* Editable/Settable Certified Name field */}
              <div className="max-w-xs mx-auto">
                <input
                  type="text"
                  value={certNameInput}
                  onChange={(e) => setCertNameInput(e.target.value)}
                  placeholder="Enter Student Full Name"
                  className="w-full bg-transparent border-b border-zinc-700 text-center text-xl text-yellow-400 focus:outline-none focus:border-yellow-500 font-bold placeholder-yellow-800/60"
                />
              </div>

              <p className="font-sans text-xs text-zinc-300 leading-relaxed max-w-md mx-auto">
                has successfully passed all aerospace examination materials, completed technical readings, and registered acceptable staging diagnostics benchmarks for:
              </p>

              <strong className="block text-[15px] font-sans text-white uppercase tracking-wide font-mono text-cyan-400">
                {certCourseTitle || "Foundations of Rocket Propulsion"}
              </strong>

              {/* Registry signature row */}
              <div className="pt-4 flex items-center justify-between border-t border-zinc-800/60 max-w-md mx-auto font-sans text-[11px]">
                <div className="text-left">
                  <span className="text-zinc-500 text-[10px] font-mono block">Registry UUID:</span>
                  <strong className="text-zinc-400 font-mono">TS-SSH-{Math.round(Math.random() * 800000 + 100000)}</strong>
                </div>
                <div className="text-right">
                  {/* Founder Signature mockup */}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-500 block italic font-extrabold text-sm font-serif">
                    Tanvir Sadat
                  </span>
                  <span className="text-zinc-500 text-[9px] block">Director Clearance Seal</span>
                </div>
              </div>

            </div>

            {/* Action options */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => {
                  setNotification({ message: "🖨 Certificate sent correctly to system output parser!", type: "success" });
                }}
                className="cursor-pointer bg-gradient-to-r from-yellow-500 to-amber-500 text-neutral-950 font-sans font-black text-xs px-6 py-2.5 rounded-lg uppercase"
              >
                Send to Printer
              </button>
              <button
                onClick={downloadCertificateAsPDF}
                className="cursor-pointer bg-cyan-500 hover:bg-cyan-600 text-neutral-950 font-sans font-black text-xs px-6 py-2.5 rounded-lg uppercase flex items-center justify-center gap-1.5 transition"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                Download as PDF
              </button>
              <button
                onClick={() => {
                  if (certNameInput.trim() !== "") {
                    // Update user local points if custom name entered
                    setCurrentUser(prev => ({ ...prev, name: certNameInput.trim() }));
                    updateLeaderboardPoints(certNameInput.trim(), currentUser.points);
                  }
                  setShowCertPreview(false);
                }}
                className="cursor-pointer bg-zinc-900 border border-zinc-800 text-white font-sans font-bold text-xs px-5 py-2.5 rounded-lg uppercase hover:bg-zinc-800"
              >
                Save & Exit Registry
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL: Cadet Signal Authentication Registration */}
      {showRegModal && (
        <div id="cadet-auth-registration-dialog" className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-zinc-950 border border-cyan-800/40 rounded-2xl max-w-sm w-full p-6 text-left space-y-4">
            
            <div className="border-b border-cyan-950/40 pb-3 flex items-center justify-between">
              <div>
                <span className="text-cyan-400 font-mono text-[10px] uppercase block">Platform Uplink</span>
                <strong className="text-white text-sm uppercase">Cadet Authentication</strong>
              </div>
              <button
                onClick={() => setShowRegModal(false)}
                className="cursor-pointer text-zinc-500 hover:text-white text-xs font-mono"
              >
                ✕ Close
              </button>
            </div>

            {errorMessage && (
              <p className="bg-red-950/50 text-red-400 text-xs px-3 py-1.5 rounded font-mono">
                {errorMessage}
              </p>
            )}

            <form onSubmit={handleRegister} className="space-y-4 text-xs font-mono">
              <div className="space-y-1">
                <label htmlFor="reg-name-inp" className="block text-zinc-400 uppercase text-[9px]">Cadet Signature Name:</label>
                <input
                  id="reg-name-inp"
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="E.g. Dia Sen"
                  className="w-full bg-zinc-900 border border-zinc-800 p-2 rounded text-zinc-200 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="space-y-1">
                <span className="block text-zinc-400 uppercase text-[9px]">Select Authorized Role:</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRegRole("student")}
                    className={`cursor-pointer py-2 rounded text-[10px] font-bold uppercase text-center border ${
                      regRole === "student" ? "bg-cyan-950/40 border-cyan-500 text-cyan-300" : "bg-zinc-90 w-full border-zinc-800 text-zinc-450 hover:text-white"
                    }`}
                  >
                    Student Cadet
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegRole("teacher")}
                    className={`cursor-pointer py-2 rounded text-[10px] font-bold uppercase text-center border ${
                      regRole === "teacher" ? "bg-purple-950/40 border-purple-500 text-purple-300" : "bg-zinc-90 w-full border-zinc-800 text-zinc-450 hover:text-white"
                    }`}
                  >
                    Instructor
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="cursor-pointer w-full text-center bg-gradient-to-r from-cyan-500 to-blue-500 text-neutral-950 font-bold py-2.5 rounded font-bold uppercase tracking-wider text-[11px]"
              >
                Authenticate Active Signal
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {notification.message && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce max-w-sm bg-zinc-950 border border-cyan-500/40 p-4 rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.3)] flex items-start gap-4 text-left">
          <div className="bg-cyan-950 text-cyan-400 p-1.5 rounded-lg border border-cyan-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 animate-pulse"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><path d="M12 12h.01"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1"/></svg>
          </div>
          <div className="flex-1">
            <span className="font-mono text-[9px] text-zinc-500 uppercase block tracking-wider font-bold">TS Telemetry Uplink</span>
            <p className="text-xs text-slate-100 font-sans mt-0.5">{notification.message}</p>
          </div>
          <button onClick={() => setNotification({ message: "", type: null })} className="cursor-pointer text-zinc-500 hover:text-white text-xs font-bold leading-none select-none p-1">×</button>
        </div>
      )}

      {/* Dynamic Planetary/Celestial Surface Exploration modal */}
      {isSurfaceModalOpen && (
        <div 
          id="surface-exploration-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/90 backdrop-blur-md overflow-y-auto animate-modal-backdrop"
        >
          {/* Main Modal Box */}
          <div className="relative w-full max-w-5xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.15)] overflow-hidden flex flex-col max-h-[90vh] animate-modal-box">
            {/* Holographic glowing top edge */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-purple-500 to-blue-500"></div>

            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-zinc-850 bg-zinc-950/50 backdrop-blur-sm">
              <div className="flex items-center gap-3 text-left">
                <div className="bg-cyan-950/40 p-2 rounded-xl border border-cyan-400/20 text-cyan-400 animate-pulse">
                  <Compass className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <span className="text-[10px] text-cyan-400 font-mono tracking-wider font-bold block uppercase">
                    HOLOGRAPHIC SURFACE RADAR LOCK
                  </span>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-black text-white leading-none">
                      {selectedTelescopeObject.name}
                    </h3>
                    <span className="text-[9px] font-mono bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded uppercase border border-zinc-700">
                      {selectedTelescopeObject.category}
                    </span>
                  </div>
                </div>
              </div>

              {/* Close button */}
              <button 
                id="close-surface-modal-btn"
                onClick={() => {
                  setIsSurfaceModalOpen(false);
                  spaceSFX.playTelemetryPing();
                }}
                className="cursor-pointer text-zinc-400 hover:text-white p-2 rounded-full hover:bg-zinc-800 border border-transparent hover:border-zinc-700 transition"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 p-6 overflow-y-auto md:overflow-hidden grid grid-cols-1 md:grid-cols-12 gap-6 min-h-0">
              {/* Left Side: Dynamic Visual Sphere with relative positioned hotspots */}
              <div className="md:col-span-7 bg-zinc-950/60 border border-zinc-850/70 p-4 rounded-xl flex flex-col items-center justify-center relative overflow-hidden min-h-[350px] shadow-inner">
                {/* Visual overlay for radar look */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_45%,_rgba(0,0,0,0.85)_95%)] pointer-events-none z-10 font-bold"></div>
                <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,38,0.2)_1px,_transparent_1px),_linear-gradient(90deg,_rgba(18,24,38,0.2)_1px,_transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>

                <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between select-none pointer-events-none">
                  <div className="font-mono text-[9px] text-zinc-400 flex items-center gap-1.5 bg-zinc-900/90 border border-zinc-800/80 px-2.5 py-1 rounded">
                    <span className={`w-1.5 h-1.5 rounded-full ${isAutoTourActive ? 'bg-amber-400 animate-[pulse_1s_infinite]' : 'bg-cyan-400 animate-ping'}`}></span>
                    {isAutoTourActive ? (
                      <span className="text-amber-400 font-bold uppercase tracking-wider">AUTO-TOUR FEED RUNNING</span>
                    ) : (
                      "RADAR SCAN FEED ACTIVE"
                    )}
                  </div>

                  {/* Auto-Tour Trigger Button */}
                  <button
                    id="auto-tour-trigger-btn"
                    onClick={() => {
                      if (isAutoTourActive) {
                        setIsAutoTourActive(false);
                      } else {
                        setIsAutoTourActive(true);
                        setTourCountdown(100);
                        // Lock the first preset hotspot immediately if any exist
                        const baseHotspots = PLANETARY_HOTSPOTS[selectedTelescopeObject.id.toLowerCase()] || [];
                        const userHotspots = customHotspots[selectedTelescopeObject.id.toLowerCase()] || [];
                        const tourHotspots = [...baseHotspots, ...userHotspots];
                        if (tourHotspots.length > 0) {
                          setSelectedHotspotId(tourHotspots[0].id);
                        }
                      }
                      spaceSFX.playTelemetryPing();
                    }}
                    className={`cursor-pointer font-mono text-[9px] uppercase font-bold flex items-center gap-1.5 px-3 py-1 rounded border transition-all pointer-events-auto ${
                      isAutoTourActive 
                        ? "bg-amber-950/60 border-amber-500/50 text-amber-300 hover:bg-amber-900/60 hover:text-amber-200" 
                        : "bg-cyan-950/40 border-cyan-500/35 text-cyan-400 hover:bg-cyan-900/40 hover:border-cyan-400 hover:text-cyan-300"
                    }`}
                  >
                    {isAutoTourActive ? (
                      <>
                        <Square className="w-2 h-2 fill-amber-300 stroke-none" />
                        STOP TOUR
                      </>
                    ) : (
                      <>
                        <Play className="w-2 h-2 fill-cyan-400 stroke-none animate-pulse" />
                        AUTO-TOUR
                      </>
                    )}
                  </button>
                </div>

                {isAutoTourActive && (
                  <div className="absolute top-11 right-3 left-3 z-30 h-[3px] bg-zinc-900 border border-zinc-800/40 rounded-full overflow-hidden pointer-events-none">
                    <div 
                      className="bg-amber-500 h-full transition-all duration-100 ease-linear shadow-[0_0_8px_rgba(245,158,11,0.5)]"
                      style={{ width: `${tourCountdown}%` }}
                    ></div>
                  </div>
                )}

                {(() => {
                  const baseHotspots = PLANETARY_HOTSPOTS[selectedTelescopeObject.id.toLowerCase()] || [];
                  const userHotspots = customHotspots[selectedTelescopeObject.id.toLowerCase()] || [];
                  const hotspots = [...baseHotspots, ...userHotspots];
                  const activeHotspot = hotspots.find(h => h.id === selectedHotspotId) || hotspots.find(h => h.id === baseHotspots[0]?.id) || hotspots[0];
                  const vp = selectedTelescopeObject.visualParams;
                  const starFacts = STELLAR_FACTS[selectedTelescopeObject.id.toLowerCase()];

                  return (
                    <div className="relative w-full h-full flex items-center justify-center min-h-[300px]">
                      {/* Stellar Facts Overlay */}
                      {starFacts && (
                        <div 
                          id="stellar-facts-hud-overlay"
                          className="absolute top-2 right-2 z-40 bg-zinc-950/90 border border-amber-500/40 hover:border-amber-400 p-3 rounded-xl max-w-[220px] shadow-[0_0_15px_rgba(245,158,11,0.2)] backdrop-blur-md transition-all text-left group"
                        >
                          <div className="flex items-center gap-1.5 border-b border-amber-900/60 pb-1.5 mb-1.5">
                            <Flame className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                            <div>
                              <span className="text-[8px] font-mono font-black text-amber-400 block leading-none uppercase tracking-wider">
                                STELLAR CORE METADATA
                              </span>
                              <span className="text-[9px] font-bold text-white select-none leading-none">
                                Fusion Spectroscopy
                              </span>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <div>
                              <span className="text-[7.5px] font-mono text-zinc-500 block uppercase font-bold">CORE TEMPERATURE:</span>
                              <span className="text-[10px] font-mono text-amber-200 block font-bold leading-tight">
                                {starFacts.coreTemp}
                              </span>
                            </div>
                            <div>
                              <span className="text-[7.5px] font-mono text-zinc-500 block uppercase font-bold">FUSION CYCLE:</span>
                              <span className="text-[10px] font-mono text-amber-300 block font-semibold leading-tight">
                                {starFacts.fusionStage}
                              </span>
                            </div>
                            <div>
                              <span className="text-[7.5px] font-mono text-zinc-500 block uppercase font-bold">SPECTRAL CLASS:</span>
                              <span className="text-[10px] font-mono text-zinc-300 block font-medium">
                                {starFacts.spectralClass}
                              </span>
                            </div>
                            <div>
                              <span className="text-[7.5px] font-mono text-zinc-500 block uppercase font-bold">LUMINOSITY INDEX:</span>
                              <span className="text-[10px] font-mono text-zinc-400 block font-medium">
                                {starFacts.luminosity}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Sub-surface thermal glow backing */}
                      <div 
                        className="absolute rounded-full w-64 h-64 opacity-25 mix-blend-screen blur-[45px] pointer-events-none"
                        style={{ background: `radial-gradient(circle, ${vp.primaryColor} 0%, ${vp.secondaryColor || '#000'} 80%, transparent 100%)` }}
                      ></div>

                      {/* Rayleigh Scattering Atmospheric Outer Corona Glow (No Rotate, matching primary and glow color) */}
                      <div 
                        className="absolute rounded-full w-[246px] h-[246px] md:w-[262px] md:h-[262px] opacity-40 blur-[12px] pointer-events-none z-0 transition-all duration-300 shadow-[0_0_35px_rgba(6,182,212,0.15)]"
                        style={{
                          background: `radial-gradient(circle, ${vp.glowColor || vp.primaryColor} 45%, transparent 72%)`
                        }}
                      ></div>

                      {/* Large Planet Sphere Visualizer */}
                      <div 
                        className="relative rounded-full w-60 h-60 md:w-64 md:h-64 shadow-[inset_-24px_-24px_50px_rgba(0,0,0,0.9)] border transition-all flex items-center justify-center overflow-visible cursor-grab active:cursor-grabbing select-none hover:shadow-[0_0_25px_rgba(34,211,238,0.15)]"
                        onMouseEnter={() => setIsSphereHovered(true)}
                        onMouseLeave={() => setIsSphereHovered(false)}
                        onPointerDown={(e) => {
                          if (e.button !== 0) return; // only left click
                          e.currentTarget.setPointerCapture(e.pointerId);
                          setIsDraggingSphere(true);
                          setDragPointerStart({ x: e.clientX, y: e.clientY });
                          setDragRotationStart({ x: sphereRotationX, y: sphereRotationY });
                          setHasSphereBeenDragged(false);
                        }}
                        onPointerMove={(e) => {
                          if (!isDraggingSphere) return;
                          const deltaX = e.clientX - dragPointerStart.x;
                          const deltaY = e.clientY - dragPointerStart.y;
                          
                          // Register drag only if there's meaningful movement (minimizes click misfires)
                          if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
                            setHasSphereBeenDragged(true);
                          }
                          
                          // Map pixel offsets to degrees (0.8 speed modifier feels natural)
                          setSphereRotationY(dragRotationStart.y + deltaX * 0.8);
                          setSphereRotationX(dragRotationStart.x - deltaY * 0.8);
                        }}
                        onPointerUp={(e) => {
                          if (isDraggingSphere) {
                            e.currentTarget.releasePointerCapture(e.pointerId);
                            setIsDraggingSphere(false);
                          }
                        }}
                        onClick={(e) => {
                          if (hasSphereBeenDragged) {
                            e.stopPropagation();
                            return;
                          }
                          // Prevent clicks if user clicked directly on hotspots instead of the sphere background
                          if (e.target !== e.currentTarget && !(e.target as HTMLElement).classList.contains('clickable-surface')) return;

                          const rect = e.currentTarget.getBoundingClientRect();
                          const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                          const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);

                          const defaults = getSuggestedDefaults(selectedTelescopeObject.id, x, y);
                          setNewHotspotCoords({ x, y });
                          setNewHotspotName(defaults.name);
                          setNewHotspotCategory(defaults.category);
                          setNewHotspotElevation(defaults.elevation);
                          setNewHotspotTemp(defaults.temperature);
                          setNewHotspotDesc(defaults.description);
                          setSelectedHotspotId(null);
                          spaceSFX.playTelemetryPing();
                        }}
                        style={{ 
                          backgroundColor: vp.primaryColor,
                          borderColor: vp.primaryColor + "44"
                        }}
                      >
                        {/* High-fidelity Specular Edge Glow Rim overlay (gives 3D volumetric light sheen) */}
                        <div className="absolute inset-0 rounded-full pointer-events-none ring-1 ring-white/15 z-25 shadow-[inset_0_5px_12px_rgba(255,255,255,0.25)]"></div>

                        {/* Terminator Shade: Photorealistic shadow overlay reproducing real astronomical sunlight direction (No rotate, keeps shadows static relative to star center) */}
                        <div className="absolute inset-0 rounded-full pointer-events-none mix-blend-multiply z-20"
                          style={{
                            background: "linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(0,0,0,0.12) 40%, rgba(0,0,0,0.85) 68%, rgba(0,0,0,0.98) 100%)"
                          }}
                        ></div>

                        {/* LAYER 1: 3D-ROTATED TEXTURE WRAPPER (Masked inside the Sphere) */}
                        <div 
                          className="absolute inset-0 w-full h-full rounded-full overflow-hidden pointer-events-none"
                          style={{
                            transform: `rotateY(${sphereRotationY}deg) rotateX(${sphereRotationX}deg)`,
                            transformStyle: "preserve-3d",
                            transition: isDraggingSphere ? "none" : "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)"
                          }}
                        >
                          {/* Real Latitude & Longitude Coordinate Grid Lines (curved and rotated mapping on surface) */}
                          <svg className="absolute inset-0 w-full h-full opacity-20 pointer-events-none stroke-white/40" viewBox="0 0 100 100" fill="none">
                            {/* Latitudes */}
                            <path d="M 0 15 Q 50 25 100 15" strokeWidth="0.4" />
                            <path d="M 0 30 Q 50 40 100 30" strokeWidth="0.4" />
                            <path d="M 0 50 Q 50 60 100 50" strokeWidth="0.4" />
                            <path d="M 0 70 Q 50 80 100 70" strokeWidth="0.4" />
                            <path d="M 0 85 Q 50 95 100 85" strokeWidth="0.4" />
                            {/* Longitudes */}
                            <path d="M 15 0 Q 30 50 15 100" strokeWidth="0.4" />
                            <path d="M 30 0 Q 45 50 30 100" strokeWidth="0.4" />
                            <path d="M 50 0 Q 60 50 50 100" strokeWidth="0.4" />
                            <path d="M 70 0 Q 80 50 70 100" strokeWidth="0.4" />
                            <path d="M 85 0 Q 95 50 85 100" strokeWidth="0.4" />
                          </svg>
                          {/* Atmospheric rings / background flares */}
                          {vp.cloudy && (
                            <div className={`absolute inset-0 rounded-full opacity-35 mix-blend-overlay transition-all duration-[10s] ${isAutoTourActive ? 'animate-[spin_40s_linear_infinite]' : ''}`}>
                              <div className="w-full h-4 bg-white/50 absolute top-8 animate-pulse rounded-full"></div>
                              <div className="w-full h-5 bg-white/30 absolute top-20 animate-bounce rounded-full"></div>
                              <div className="w-full h-3 bg-white/60 absolute top-36 rounded-full"></div>
                              <div className="w-full h-4 bg-white/45 absolute top-48 rounded-full"></div>
                            </div>
                          )}

                          {/* Crater layer if available */}
                          {vp.surfaceCrater && (
                            <div className={`absolute inset-0 rounded-full opacity-25 transition-all duration-[10s] ${isAutoTourActive ? 'animate-[spin_70s_linear_infinite]' : ''}`}>
                              <div className="w-8 h-8 border border-black/45 rounded-full bg-black/15 absolute top-8 left-14 shadow-inner"></div>
                              <div className="w-12 h-12 border border-black/45 rounded-full bg-black/15 absolute bottom-12 right-12 shadow-inner"></div>
                              <div className="w-6 h-6 border border-black/45 rounded-full bg-black/15 absolute top-24 right-24 shadow-inner"></div>
                              <div className="w-7 h-7 border border-black/45 rounded-full bg-black/15 absolute bottom-24 left-8 shadow-inner"></div>
                            </div>
                          )}

                          {/* Custom exoplanet colors */}
                          {vp.exoplanet && (
                            <div className={`absolute inset-0 rounded-full opacity-45 mix-blend-color-burn transition-all duration-[10s] ${isAutoTourActive ? 'animate-[spin_55s_linear_infinite]' : ''}`}>
                              <div className="w-20 h-20 rounded-full bg-teal-800/40 absolute top-10 left-10"></div>
                              <div className="w-24 h-24 rounded-full bg-indigo-950/30 absolute bottom-10 right-6"></div>
                            </div>
                          )}
                        </div>

                        {/* LAYER 2: 3D-ROTATED OVERFLOW WRAPPER (For pins, badges, reticle, & rays) */}
                        <div 
                          className="absolute inset-0 w-full h-full rounded-full overflow-visible pointer-events-auto clickable-surface"
                          style={{
                            transform: `rotateY(${sphereRotationY}deg) rotateX(${sphereRotationX}deg)`,
                            transformStyle: "preserve-3d",
                            transition: isDraggingSphere ? "none" : "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)"
                          }}
                        >
                          {/* Sparkles rays for stars */}
                          {vp.starRays && (
                            <div className={`absolute w-full h-full pointer-events-none scale-125 opacity-30 transition-all duration-[10s] ${isAutoTourActive ? 'animate-[spin_30s_linear_infinite]' : 'animate-spin-slow'}`}>
                              <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[2px] bg-white"></div>
                              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-white"></div>
                            </div>
                          )}

                          {/* Holographic solar scanning overlay */}
                          {isAutoTourActive && (
                            <div className="absolute inset-0 rounded-full border border-dashed border-amber-500/25 animate-spin-slow pointer-events-none">
                              <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] bg-gradient-to-b from-amber-500/30 via-transparent to-amber-500/30"></div>
                              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1px] bg-gradient-to-r from-amber-500/30 via-transparent to-amber-500/30"></div>
                            </div>
                          )}

                          {/* Interactive custom pointer deployment reticle / target lock preview */}
                          {newHotspotCoords && (
                            <div 
                              className="absolute transform -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none"
                              style={{ top: `${newHotspotCoords.y}%`, left: `${newHotspotCoords.x}%` }}
                            >
                              <span className="absolute -inset-4 rounded-full bg-cyan-400/30 animate-ping"></span>
                              <div className="w-6 h-6 rounded-full border-2 border-dashed border-cyan-400 flex items-center justify-center animate-spin-slow">
                                <div className="w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]"></div>
                              </div>
                              <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[7px] font-mono text-cyan-400 bg-zinc-950 px-1 py-0.5 rounded border border-cyan-400/30 whitespace-nowrap uppercase tracking-widest font-black leading-none">
                                SCAN RETICLE
                              </span>
                            </div>
                          )}

                          {/* Hotspots plotted as absolute markers */}
                          {hotspots.map((hotspot) => {
                            const isSelected = activeHotspot?.id === hotspot.id;
                            const isCustom = hotspot.id.startsWith("custom_");
                            return (
                              <button
                                key={hotspot.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedHotspotId(hotspot.id);
                                  setNewHotspotCoords(null);
                                  spaceSFX.playTelemetryPing();
                                }}
                                className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-30 group ${
                                  !isSelected && !isSphereHovered ? "animate-hotspot-idle-pulse" : ""
                                }`}
                                style={{ top: `${hotspot.coords.y}%`, left: `${hotspot.coords.x}%` }}
                              >
                                <span className={`absolute -inset-2.5 rounded-full animate-ping duration-1000 ${
                                  isSelected ? "bg-cyan-500/45 scale-125" : "bg-red-500/30 group-hover:bg-cyan-500/20"
                                }`}></span>
                                
                                <span className={`absolute -inset-1.5 rounded-full border border-dashed transition-all duration-300 ${
                                  isSelected ? "border-cyan-400 scale-110" : "border-red-400/40 group-hover:border-cyan-400/40"
                                }`}></span>

                                <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center transition-all ${
                                  isSelected 
                                    ? "bg-cyan-400 shadow-[0_0_12px_#22d3ee]" 
                                    : isCustom 
                                      ? "bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.6)] group-hover:bg-cyan-400" 
                                      : "bg-red-500 shadow-[0_0_8px_#ef4444] group-hover:bg-cyan-500 group-hover:shadow-[0_0_8px_#22d3ee]"
                                }`}>
                                  <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                                </div>

                                <div className="absolute left-1/2 -translate-x-1/2 bottom-5 pointer-events-none whitespace-nowrap bg-zinc-950 border border-zinc-800 px-2 py-1 rounded text-[9px] font-mono text-white opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-md z-40">
                                  {hotspot.name} {isCustom && "🛰️"}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Large planetary ring system */}
                      {vp.hasRings && (
                        <div 
                          className="absolute pointer-events-none animate-pulse opacity-45 mix-blend-screen"
                          style={{
                            width: '380px',
                            height: '40px',
                            border: `24px double ${vp.ringColor}`,
                            borderRadius: '50%',
                            transform: `rotate(-${vp.ringTilt || 15}deg)`,
                            boxShadow: '0 0 30px ' + vp.ringColor,
                            clipPath: 'polygon(0% 0%, 100% 0%, 100% 65%, 0% 65%)'
                          }}
                        ></div>
                      )}
                      {vp.hasRings && (
                        <div 
                          className="absolute pointer-events-none z-10 opacity-60 mix-blend-screen"
                          style={{
                            width: '380px',
                            height: '40px',
                            border: `24px double ${vp.ringColor}`,
                            borderRadius: '50%',
                            transform: `rotate(-${vp.ringTilt || 15}deg)`,
                            boxShadow: '0 0 30px ' + vp.ringColor,
                            clipPath: 'polygon(0% 50%, 100% 50%, 100% 100%, 0% 100%)'
                          }}
                        ></div>
                      )}
                    </div>
                  );
                })()}

                {/* 360-degree Sphere Rotation Dashboard Controls */}
                <div className="z-20 mt-4 mb-16 flex flex-col items-center gap-2 select-none" id="sphere-rotation-controls">
                  <div className="flex items-center gap-1.5 bg-zinc-900/95 border border-zinc-800/85 px-3 py-1.5 rounded-lg font-mono text-[9px] text-zinc-400 backdrop-blur-md shadow-lg">
                    <Compass className="w-3.5 h-3.5 text-cyan-400" style={{ transform: `rotate(${sphereRotationY}deg)`, transition: "transform 0.1s linear" }} />
                    <span className="uppercase tracking-wider font-semibold text-zinc-300">Surface Pitch/Yaw:</span>
                    <span className="text-cyan-400 font-bold min-w-[42px] text-right">X: {Math.round(sphereRotationX % 360)}°</span>
                    <span className="text-zinc-700 font-bold">|</span>
                    <span className="text-cyan-400 font-bold min-w-[42px] text-right">Y: {Math.round((sphereRotationY % 360 + 360) % 360)}°</span>
                    {isDraggingSphere && (
                      <span className="ml-1 px-1.5 py-0.5 bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 font-extrabold rounded text-[7px] uppercase animate-pulse leading-none">
                        MANUAL DRAG ACTIVE
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-sm">
                    <button
                      id="reset-rotation-btn"
                      onClick={() => {
                        setSphereRotationX(0);
                        setSphereRotationY(0);
                        spaceSFX.playTelemetryPing();
                      }}
                      className="cursor-pointer bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-2 py-1 text-[8.5px] font-mono font-extrabold text-zinc-300 hover:text-white uppercase rounded transition-all active:scale-95"
                      title="Reset rotation to home view"
                    >
                      Reset View
                    </button>
                    <button
                      onClick={() => {
                        setSphereRotationX(0);
                        setSphereRotationY(0);
                        spaceSFX.playTelemetryPing();
                      }}
                      className="cursor-pointer bg-zinc-900/40 hover:bg-zinc-800/70 border border-zinc-800/60 px-2 py-1 text-[8px] font-mono font-medium text-zinc-400 hover:text-zinc-200 uppercase rounded transition-all active:scale-95"
                    >
                      Front (0°)
                    </button>
                    <button
                      onClick={() => {
                        setSphereRotationX(0);
                        setSphereRotationY(180);
                        spaceSFX.playTelemetryPing();
                      }}
                      className="cursor-pointer bg-zinc-900/40 hover:bg-zinc-800/70 border border-zinc-800/60 px-2 py-1 text-[8px] font-mono font-medium text-zinc-400 hover:text-zinc-200 uppercase rounded transition-all active:scale-95"
                    >
                      Back (180°)
                    </button>
                    <button
                      onClick={() => {
                        setSphereRotationX(90);
                        setSphereRotationY(0);
                        spaceSFX.playTelemetryPing();
                      }}
                      className="cursor-pointer bg-zinc-900/40 hover:bg-zinc-800/70 border border-zinc-800/60 px-2 py-1 text-[8px] font-mono font-medium text-zinc-400 hover:text-zinc-200 uppercase rounded transition-all active:scale-95"
                    >
                      North Pole
                    </button>
                    <button
                      onClick={() => {
                        setSphereRotationX(-90);
                        setSphereRotationY(0);
                        spaceSFX.playTelemetryPing();
                      }}
                      className="cursor-pointer bg-zinc-900/40 hover:bg-zinc-800/70 border border-zinc-800/60 px-2 py-1 text-[8px] font-mono font-medium text-zinc-400 hover:text-zinc-200 uppercase rounded transition-all active:scale-95"
                    >
                      South Pole
                    </button>
                  </div>
                </div>

                <p className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 font-mono text-[9px] text-zinc-500 text-center w-full max-w-sm px-4">
                  Interactive radar active. Select pulsing beacons OR click anywhere on the sphere to deploy coordinate sensors.
                </p>
              </div>

              {/* Right Side: Detailed Hotspot Geological Scans/Parameters */}
              <div className="md:col-span-5 flex flex-col justify-between h-full space-y-4 text-left">
                {(() => {
                  const baseHotspots = PLANETARY_HOTSPOTS[selectedTelescopeObject.id.toLowerCase()] || [];
                  const userHotspots = customHotspots[selectedTelescopeObject.id.toLowerCase()] || [];
                  const hotspots = [...baseHotspots, ...userHotspots];
                  // Determine active selected hotspot
                  const activeHotspot = hotspots.find(h => h.id === selectedHotspotId) || hotspots.find(h => h.id === baseHotspots[0]?.id) || hotspots[0];

                  // Form for custom hotspot creation
                  if (newHotspotCoords) {
                    return (
                      <div className="flex-grow flex flex-col justify-between h-full bg-zinc-950/70 border border-cyan-500/30 p-5 rounded-xl space-y-3 shadow-[0_0_20px_rgba(6,182,212,0.1)]">
                        {/* Title Header */}
                        <div>
                          <span className="bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 text-[8px] font-mono font-bold uppercase px-2 py-0.5 rounded">
                            UNEXPLORED COORDINATE LOCKED
                          </span>
                          <h4 className="text-lg font-black text-white tracking-tight flex items-center gap-1.5 mt-2">
                            <Compass className="w-5 h-5 text-cyan-400 animate-spin-slow" /> Deploy Surface Probe
                          </h4>
                          <p className="text-[10px] text-zinc-400 font-sans leading-relaxed mt-1">
                            Lock custom telemetry sensor probes to analyze unpublished geological sectors of the celestial body.
                          </p>
                        </div>

                        {/* Interactive Form Fields */}
                        <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                          {/* Name Input */}
                          <div>
                            <label className="text-[8px] font-mono text-zinc-500 block uppercase font-bold mb-1">PROBE DESIGNATION / NAME:</label>
                            <input 
                              type="text" 
                              value={newHotspotName}
                              onChange={(e) => setNewHotspotName(e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-800 focus:border-cyan-500 rounded px-2.5 py-1.5 text-xs text-white font-sans outline-none focus:ring-1 focus:ring-cyan-500"
                              placeholder="e.g. Apollo-X Sector"
                            />
                          </div>

                          {/* Category and Elevation Row */}
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[8px] font-mono text-zinc-500 block uppercase font-bold mb-1">GEOLOGY CATEGORY:</label>
                              <select 
                                value={newHotspotCategory}
                                onChange={(e) => setNewHotspotCategory(e.target.value as GeologicalHotspot["category"])}
                                className="w-full bg-zinc-900 border border-zinc-800 focus:border-cyan-500 rounded px-2 py-1.5 text-xs text-white outline-none"
                              >
                                {["Volcano", "Canyon", "Rift", "Crater", "Ocean", "Storm", "Accretion", "Magnetic Anomaly", "Core Feature", "Ice Cap"].map(cat => (
                                  <option key={cat} value={cat} className="bg-zinc-950">{cat}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="text-[8px] font-mono text-zinc-500 block uppercase font-bold mb-1">ELEVATION/DEPTH:</label>
                              <input 
                                type="text" 
                                value={newHotspotElevation}
                                onChange={(e) => setNewHotspotElevation(e.target.value)}
                                className="w-full bg-zinc-900 border border-zinc-800 focus:border-cyan-500 rounded px-2.5 py-1.5 text-xs text-white font-mono outline-none"
                              />
                            </div>
                          </div>

                          {/* Temperature & Grid readouts */}
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[8px] font-mono text-zinc-500 block uppercase font-bold mb-1">LOCAL TEMPERATURE:</label>
                              <input 
                                type="text" 
                                value={newHotspotTemp}
                                onChange={(e) => setNewHotspotTemp(e.target.value)}
                                className="w-full bg-zinc-900 border border-zinc-800 focus:border-cyan-500 rounded px-2.5 py-1.5 text-xs text-white font-mono outline-none"
                              />
                            </div>
                            <div>
                              <label className="text-[8px] font-mono text-zinc-500 block uppercase font-bold mb-1">COORDINATES:</label>
                              <div className="w-full bg-zinc-950 border border-zinc-900 rounded px-2.5 py-1.5 text-xs text-cyan-400 font-mono flex items-center h-[34px]">
                                X: {newHotspotCoords.x}%, Y: {newHotspotCoords.y}%
                              </div>
                            </div>
                          </div>

                          {/* Description Textarea */}
                          <div>
                            <label className="text-[8px] font-mono text-zinc-500 block uppercase font-bold mb-1">TELEMETRY SCAN / DESCRIPTION:</label>
                            <textarea 
                              value={newHotspotDesc}
                              onChange={(e) => setNewHotspotDesc(e.target.value)}
                              rows={2}
                              className="w-full bg-zinc-900 border border-zinc-800 focus:border-cyan-500 rounded px-2.5 py-1.5 text-xs text-white font-sans outline-none resize-none focus:ring-1 focus:ring-cyan-500"
                              placeholder="Describe structural observations..."
                            />
                          </div>
                        </div>

                        {/* Action Buttons for Probe */}
                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-900">
                          <button
                            type="button"
                            onClick={() => {
                              setNewHotspotCoords(null);
                              spaceSFX.playTelemetryPing();
                            }}
                            className="cursor-pointer bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 text-[10px] font-mono py-2 rounded-lg transition uppercase font-bold"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const bodyKey = selectedTelescopeObject.id.toLowerCase();
                              const newId = `custom_${Date.now()}`;
                              const defaults = getSuggestedDefaults(selectedTelescopeObject.id, newHotspotCoords.x, newHotspotCoords.y);
                              
                              const newObj: GeologicalHotspot = {
                                id: newId,
                                name: newHotspotName || defaults.name,
                                coords: newHotspotCoords,
                                category: newHotspotCategory,
                                elevation: newHotspotElevation || defaults.elevation,
                                temperature: newHotspotTemp || defaults.temperature,
                                description: newHotspotDesc || defaults.description,
                                facts: defaults.facts
                              };

                              const updated = {
                                ...customHotspots,
                                [bodyKey]: [...(customHotspots[bodyKey] || []), newObj]
                              };
                              setCustomHotspots(updated);
                              try {
                                localStorage.setItem("scholars_custom_hotspots", JSON.stringify(updated));
                              } catch (err) {
                                console.error("Could not persist custom hotspots", err);
                              }
                              setSelectedHotspotId(newId);
                              setNewHotspotCoords(null);
                              spaceSFX.playTelemetryPing();
                            }}
                            className="cursor-pointer bg-cyan-600 hover:bg-cyan-500 text-white text-[10px] font-mono py-2 rounded-lg transition uppercase font-black tracking-wider shadow-[0_0_10px_rgba(6,182,212,0.3)]"
                          >
                            Deploy & Scan
                          </button>
                        </div>
                      </div>
                    );
                  }

                  if (!activeHotspot) {
                    return (
                      <div className="flex-grow bg-zinc-950/40 border border-zinc-850 p-6 rounded-xl flex flex-col items-center justify-center text-center space-y-3 font-mono">
                        <MapPin className="w-10 h-10 text-zinc-650 animate-bounce" />
                        <span className="text-sm font-bold text-white uppercase text-[11px]">NO SURVEY RETICLE LOCKED</span>
                        <p className="text-[10px] text-zinc-500 max-w-[255px] leading-relaxed">
                          This astronomical target's core dynamics are currently undergoing atmospheric compilation. Click anywhere on the sphere to start exploring!
                        </p>
                      </div>
                    );
                  }

                  const categoryColors: Record<string, string> = {
                    Volcano: "bg-red-950/40 border-red-500/30 text-red-400",
                    Canyon: "bg-amber-950/40 border-amber-500/30 text-amber-400",
                    Rift: "bg-amber-950/40 border-amber-500/30 text-amber-400",
                    Crater: "bg-zinc-805/40 border-zinc-550/30 text-zinc-300",
                    Ocean: "bg-blue-950/40 border-blue-500/30 text-blue-400",
                    Storm: "bg-purple-950/40 border-purple-500/30 text-purple-400",
                    Accretion: "bg-orange-950/40 border-orange-500/30 text-orange-400",
                    "Magnetic Anomaly": "bg-indigo-950/40 border-indigo-500/30 text-indigo-400",
                    "Core Feature": "bg-cyan-950/40 border-cyan-500/30 text-cyan-400",
                    "Ice Cap": "bg-teal-950/40 border-teal-500/30 text-teal-300"
                  };
                  const badgeColor = categoryColors[activeHotspot.category] || "bg-zinc-955/40 border-zinc-800 text-zinc-400";
                  const isCustom = activeHotspot.id.startsWith("custom_");
                                   return (
                    <div className="flex-grow flex flex-col justify-between h-full bg-zinc-900/40 border border-zinc-850/80 p-4 rounded-xl space-y-4 overflow-y-auto max-h-[72vh] shadow-inner">
                      {/* Interactive Geological Sectors Selector (Target Navigation Matrix) */}
                      <div className="bg-zinc-950/80 border border-zinc-850 p-3 rounded-xl space-y-2 font-mono">
                        <div className="flex justify-between items-center border-b border-zinc-900 pb-2 mb-1">
                          <span className="text-[9px] text-zinc-400 uppercase font-black tracking-wider flex items-center gap-1.5">
                            <Compass className="w-3.5 h-3.5 text-cyan-400 animate-spin-slow" />
                            TARGET COORDINATES MATRIX ({hotspots.length})
                          </span>
                          <span className="text-[7px] bg-cyan-950 text-cyan-400 border border-cyan-800/35 px-1.5 py-0.5 rounded font-black uppercase animate-pulse leading-none">
                            FEED SYNC
                          </span>
                        </div>
                        <div className="max-h-[110px] overflow-y-auto space-y-1.5 pr-1 font-sans">
                          {hotspots.map((h) => {
                            const isSel = activeHotspot.id === h.id;
                            const isC = h.id.startsWith("custom_");
                            return (
                              <button
                                key={h.id}
                                onClick={() => {
                                  setSelectedHotspotId(h.id);
                                  setNewHotspotCoords(null);
                                  spaceSFX.playTelemetryPing();
                                }}
                                className={`w-full flex items-center justify-between text-left px-2.5 py-2 rounded-lg border transition-all text-xs cursor-pointer ${
                                  isSel 
                                    ? "bg-cyan-950/40 border-cyan-500/50 text-white shadow-[0_0_8px_rgba(6,182,212,0.1)]" 
                                    : "bg-zinc-900/45 border-zinc-800/60 text-zinc-400 hover:bg-zinc-900/80 hover:text-zinc-200 hover:border-zinc-700"
                                }`}
                              >
                                <div className="flex items-center gap-2 truncate">
                                  <span className={`w-1.5 h-1.5 rounded-full ${isSel ? 'bg-cyan-400 animate-ping' : 'bg-zinc-600'}`}></span>
                                  <span className="font-semibold truncate">{h.name} {isC && "🛰️"}</span>
                                </div>
                                <span className="font-mono text-[7.5px] text-zinc-500 px-1 py-0.5 rounded bg-zinc-950/80 select-none border border-zinc-900 leading-none">
                                  X:{h.coords.x} Y:{h.coords.y}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Active Sector Analysis Card */}
                      <div className="bg-zinc-950/55 border border-zinc-850 p-4 rounded-xl space-y-3">
                        <div className="flex items-center justify-between border-b border-zinc-900 pb-2.5">
                          <span className={`${badgeColor} text-[8px] font-mono font-black uppercase px-2 py-0.5 rounded border tracking-wider`}>
                            {activeHotspot.category} {isCustom && "🛰️ Custom Probe"}
                          </span>
                          <span className="text-[8.5px] font-mono text-zinc-500 font-bold">
                            SYS-LOK: {activeHotspot.coords.x}% X / {activeHotspot.coords.y}% Y
                          </span>
                        </div>
                        
                        <div>
                          <h4 className="text-base font-black text-white tracking-tight leading-tight">{activeHotspot.name}</h4>
                          <p className="text-xs text-zinc-400 leading-relaxed font-sans mt-1.5">{activeHotspot.description}</p>
                        </div>

                        {/* Geological readouts in highly professional side-by-side specs */}
                        <div className="grid grid-cols-2 gap-2.5 font-mono text-xs pt-1.5">
                          {activeHotspot.elevation && (
                            <div className="bg-zinc-950/80 border border-zinc-900 p-2 rounded-lg">
                              <span className="text-[7px] text-zinc-500 block uppercase font-black tracking-wider">ELEVATION/DEPTH:</span>
                              <strong className="text-white font-bold block truncate mt-0.5 text-[10px]">
                                {activeHotspot.elevation}
                              </strong>
                            </div>
                          )}
                          {activeHotspot.temperature && (
                            <div className="bg-zinc-950/80 border border-zinc-900 p-2 rounded-lg">
                              <span className="text-[7px] text-zinc-500 block uppercase font-black tracking-wider">LOCAL TEMPERATURE:</span>
                              <strong className="text-amber-400 font-bold block truncate mt-0.5 text-[10px]">
                                {activeHotspot.temperature}
                              </strong>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Dynamic Spectrum Scan Facts */}
                      <div className="bg-zinc-950/80 border border-zinc-850 p-4 rounded-xl space-y-2.5 font-mono">
                        <span className="text-[8.5px] text-cyan-400 uppercase font-black tracking-wider flex items-center gap-1.5 border-b border-zinc-900 pb-2">
                          <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" /> TELEMETRY SPECTROSCOPY FACTS
                        </span>
                        <ul className="space-y-1.5 text-[10.5px]">
                          {activeHotspot.facts && activeHotspot.facts.map((fact, idx) => (
                            <li key={idx} className="text-zinc-300 leading-relaxed flex items-start gap-2 text-left">
                              <span className="text-cyan-400 font-bold select-none leading-none mt-0.5 flex-shrink-0">▷</span>
                              <p className="flex-1 font-sans text-xs text-zinc-300">{fact}</p>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Real-time laser diagnostic sweeps */}
                      <div className="space-y-3 pt-2">
                        {isCustom ? (
                          <button
                            type="button"
                            onClick={() => {
                              const bodyKey = selectedTelescopeObject.id.toLowerCase();
                              const updated = {
                                ...customHotspots,
                                [bodyKey]: (customHotspots[bodyKey] || []).filter(h => h.id !== activeHotspot.id)
                              };
                              setCustomHotspots(updated);
                              try {
                                localStorage.setItem("scholars_custom_hotspots", JSON.stringify(updated));
                              } catch (err) {
                                console.error("Could not persist custom hotspots", err);
                              }
                              setSelectedHotspotId(null);
                              spaceSFX.playTelemetryPing();
                            }}
                            className="cursor-pointer w-full text-center bg-red-950/40 hover:bg-red-900/40 border border-red-500/40 text-red-350 hover:text-white text-[10px] font-mono py-2 rounded-lg transition-all uppercase font-bold tracking-wider hover:shadow-[0_0_12px_rgba(239,68,68,0.15)]"
                          >
                            Retrieve Probe & Clear Scan
                          </button>
                        ) : (
                          <div className="space-y-2 font-mono">
                            <div className="flex justify-between items-center text-[8px] text-zinc-500">
                              <span className="font-extrabold uppercase tracking-wider">LASER REFRACTIVE SCAN RATE:</span>
                              <strong className="text-cyan-400 font-bold animate-pulse">100.0% COMSPEC LOCKED</strong>
                            </div>
                            <div className="w-full bg-zinc-950 border border-zinc-900 h-1 rounded-full overflow-hidden">
                              <div className="bg-cyan-500 h-full transition-all duration-1000 animate-pulse" style={{ width: '100%' }}></div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Back button */}
                <button
                  id="modal-return-sensor-btn"
                  onClick={() => {
                    setIsSurfaceModalOpen(false);
                    spaceSFX.playTelemetryPing();
                  }}
                  className="cursor-pointer w-full text-center hover:bg-zinc-800 border border-zinc-800 text-zinc-400 text-[10px] font-mono py-2.5 rounded-lg transition uppercase font-bold tracking-wider hover:text-white"
                >
                  Return to Optical Array Feed
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modern Cybernetic Footer */}
      <footer id="scholars-hub-footer" className="mt-auto border-t border-zinc-850 bg-neutral-950 px-4 py-8 md:px-8 text-center text-zinc-500 text-xs space-y-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-left space-y-1">
            <h4 className="text-sm font-extrabold text-wide text-zinc-300 tracking-wider">🌌 SPACE SCHOLARS HUB</h4>
            <p className="text-[11px] leading-relaxed max-w-md">
              TS Space Program flagship initiative designed to enhance international astro-literacy and rocket staging physics modules. Under personal direction of Tanvir Sadat.
            </p>
          </div>

          <div className="text-right space-y-1">
            <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block font-bold">FOUNDER & DIRECTOR CLEARANCE</span>
            <span className="bg-zinc-900 border border-zinc-800 text-zinc-400 px-2 py-1 rounded font-mono text-[11px] inline-block uppercase font-bold">
              Director: Tanvir Sadat
            </span>
          </div>
        </div>

        {/* Vital Legal Mandate Disclaimer */}
        <div className="max-w-4xl mx-auto border-t border-zinc-900 pt-4 text-[10px] text-zinc-500 antialiased italic space-y-2 leading-relaxed">
          <p>
            &quot;This platform is an independent educational initiative and is not affiliated with, endorsed by, or operated by ISRO, YUVIKA, NASA, ESA, or any government organization.&quot;
          </p>
          <p className="font-sans text-[9px] not-italic text-zinc-600">
            TS Space Program © 2026. All rights and simulations calculated for training purposes.
          </p>
        </div>
      </footer>

    </div>
  );
}
