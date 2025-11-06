import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { demoData, STORAGE_KEYS } from '../data/fixtures';

const AppDataContext = createContext(undefined);

const missionTemplates = {
  I10: [
    { id: 'walk-5000', label: 'Jalan 5.000 langkah', points: 10 },
    { id: 'bp-morning', label: 'Ukur tekanan darah pagi', points: 10 },
    { id: 'salt-cut', label: 'Kurangi konsumsi garam', points: 8 },
  ],
  E11: [
    { id: 'glucose-check', label: 'Cek gula puasa', points: 12 },
    { id: 'brisk-walk', label: 'Jalan cepat 15 menit', points: 10 },
    { id: 'healthy-meal', label: 'Foto porsi makan sehat', points: 8 },
  ],
  default: [
    { id: 'hydrate', label: 'Minum 8 gelas air', points: 6 },
    { id: 'stretch', label: 'Stretching 10 menit', points: 5 },
  ],
};

const calculateOccupationInsights = (profile) => {
  let risk = 'Rendah';
  let paket = 'Paket-Standar';
  let specialTag = profile.specialPopulationTag || '';

  if (profile.paparan?.some((item) => item === 'Panas' || item === 'Lifting')) {
    risk = 'Tinggi';
    paket = 'Paket-A-HR';
    specialTag = 'High Temperature Work';
  } else if (profile.paparan?.includes('Kebisingan')) {
    risk = 'Sedang';
    paket = 'Paket-B';
    specialTag = 'Noise Exposure';
  }

  demoData.mappingOccupation.forEach((rule) => {
    if (rule.paparan.every((item) => profile.paparan?.includes(item))) {
      risk = rule.risk;
      paket = rule.paketMCU;
      if (rule.specialPopulation) {
        specialTag = rule.specialPopulation;
      }
    }
  });

  return {
    riskOccupation: risk,
    paketMCU: paket,
    specialPopulationTag: specialTag,
  };
};

const generateMissions = (mcu) => {
  const template = missionTemplates[mcu.icd10] || missionTemplates.default;
  return template.map((mission) => ({
    ...mission,
    done: false,
  }));
};

const hydrateMissionsFromStorage = (raw) => {
  if (!raw) {
    return {
      missionsToday: demoData.missionsToday,
      missionStats: { ...demoData.missionStats, challengeActive: false, completedToday: false },
    };
  }
  const parsed = {
    missionsToday: raw.missionsToday || demoData.missionsToday,
    missionStats: {
      ...demoData.missionStats,
      ...raw.missionStats,
    },
  };
  if (parsed.missionStats.completedToday === undefined) {
    parsed.missionStats.completedToday = false;
  }
  if (parsed.missionStats.challengeActive === undefined) {
    parsed.missionStats.challengeActive = false;
  }
  return parsed;
};

const hydrateGateStatus = (raw) =>
  raw || {
    status: 'Belum Diverifikasi',
    reasons: [],
    checkedAt: null,
  };

export function AppDataProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(demoData.profile);
  const [mcu, setMcu] = useState(demoData.mcu);
  const [missionsState, setMissionsState] = useState({
    missionsToday: demoData.missionsToday,
    missionStats: { ...demoData.missionStats, challengeActive: false, completedToday: false },
  });
  const [gateStatus, setGateStatus] = useState(hydrateGateStatus());
  const [gamificationExperiences, setGamificationExperiences] = useState(() =>
    demoData.gamificationExperiences.map((experience) => ({
      ...experience,
      status: 'available',
      progress: experience.initialProgress ?? 0,
      lastScore: 0,
      completedAt: null,
    }))
  );
  const [sessionPointsEarned, setSessionPointsEarned] = useState(0);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [profileRaw, mcuRaw, missionsRaw, gateRaw] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.profile),
          AsyncStorage.getItem(STORAGE_KEYS.mcu),
          AsyncStorage.getItem(STORAGE_KEYS.missions),
          AsyncStorage.getItem(STORAGE_KEYS.gate),
        ]);

        if (profileRaw) {
          setProfile((prev) => ({ ...prev, ...JSON.parse(profileRaw) }));
        }
        if (mcuRaw) {
          setMcu((prev) => ({ ...prev, ...JSON.parse(mcuRaw) }));
        }
        if (missionsRaw) {
          setMissionsState(hydrateMissionsFromStorage(JSON.parse(missionsRaw)));
        }
        if (gateRaw) {
          setGateStatus(hydrateGateStatus(JSON.parse(gateRaw)));
        } else {
          setGateStatus(hydrateGateStatus());
        }
      } catch (error) {
        console.warn('Failed to load persisted data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const persist = async (key, value) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn(`Failed to persist ${key}`, error);
    }
  };

  const updateJobProfile = async (updates) => {
    const merged = { ...profile, ...updates };
    const derived = calculateOccupationInsights(merged);
    const nextProfile = { ...merged, ...derived };
    const nextMcu = {
      ...mcu,
      riskLevel: derived.riskOccupation,
      paket: derived.paketMCU,
    };

    const templateMissions = generateMissions(nextMcu);
    const updatedMissions = templateMissions.map((mission) => {
      const existing = missionsState.missionsToday.find((item) => item.id === mission.id);
      return existing ? { ...mission, done: existing.done } : mission;
    });
    const updatedStats = {
      ...missionsState.missionStats,
      badge:
        derived.riskOccupation === 'Tinggi'
          ? 'Hypertension Hero'
          : derived.riskOccupation === 'Sedang'
          ? 'Balanced Performer'
          : 'Wellness Starter',
    };

    setProfile(nextProfile);
    setMcu(nextMcu);
    const payload = { missionsToday: updatedMissions, missionStats: updatedStats };
    setMissionsState(payload);

    persist(STORAGE_KEYS.profile, nextProfile);
    persist(STORAGE_KEYS.mcu, nextMcu);
    persist(STORAGE_KEYS.missions, payload);
  };

  const toggleMcuTask = async (taskId) => {
    const tasks = mcu.tasks.map((task) =>
      task.id === taskId ? { ...task, done: !task.done } : task
    );
    const nextMcu = { ...mcu, tasks };
    setMcu(nextMcu);
    persist(STORAGE_KEYS.mcu, nextMcu);
  };

  const toggleMission = async (missionId) => {
    const missionsToday = missionsState.missionsToday.map((mission) => {
      if (mission.id !== missionId) {
        return mission;
      }
      return { ...mission, done: !mission.done };
    });

    const addedPoints = missionsToday.reduce((sum, mission, idx) => {
      const prevMission = missionsState.missionsToday[idx];
      if (!prevMission) return sum;
      if (mission.done && !prevMission.done) return sum + mission.points;
      if (!mission.done && prevMission.done) return sum - mission.points;
      return sum;
    }, 0);

    const allDone = missionsToday.every((mission) => mission.done);
    const missionStats = {
      ...missionsState.missionStats,
      points: Math.max(missionsState.missionStats.points + addedPoints, 0),
      completedToday: allDone,
      streak:
        allDone && !missionsState.missionStats.completedToday
          ? missionsState.missionStats.streak + 1
          : !allDone && missionsState.missionStats.completedToday
          ? Math.max(missionsState.missionStats.streak - 1, 0)
          : missionsState.missionStats.streak,
    };

    const payload = { missionsToday, missionStats };
    setMissionsState(payload);
    persist(STORAGE_KEYS.missions, payload);
  };

  const startDailyChallenge = async () => {
    const missionsToday = missionsState.missionsToday.map((mission) => ({
      ...mission,
      done: false,
    }));
    const missionStats = {
      ...missionsState.missionStats,
      challengeActive: true,
      completedToday: false,
    };
    const payload = { missionsToday, missionStats };
    setMissionsState(payload);
    persist(STORAGE_KEYS.missions, payload);
  };

  const startExperience = (experienceId) => {
    setGamificationExperiences((prev) =>
      prev.map((experience) => {
        if (experience.id !== experienceId) {
          return experience;
        }
        if (experience.status === 'completed') {
          return experience;
        }
        return {
          ...experience,
          status: 'in-progress',
        };
      })
    );
  };

  const completeExperience = (experienceId) => {
    let awarded = 0;
    setGamificationExperiences((prev) =>
      prev.map((experience) => {
        if (experience.id !== experienceId) {
          return experience;
        }
        if (experience.status === 'completed') {
          return experience;
        }
        awarded = experience.points;
        return {
          ...experience,
          status: 'completed',
          progress: 100,
          lastScore: experience.points,
          completedAt: new Date().toISOString(),
        };
      })
    );
    if (awarded) {
      setSessionPointsEarned((prev) => prev + awarded);
    }
  };

  const updateExperienceProgress = (experienceId, progressValue) => {
    setGamificationExperiences((prev) =>
      prev.map((experience) => {
        if (experience.id !== experienceId) {
          return experience;
        }
        if (experience.status === 'completed') {
          return experience;
        }
        return {
          ...experience,
          progress: Math.min(Math.max(progressValue, 0), 100),
        };
      })
    );
  };

  const resetExperiences = () => {
    setGamificationExperiences(() =>
      demoData.gamificationExperiences.map((experience) => ({
        ...experience,
        status: 'available',
        progress: experience.initialProgress ?? 0,
        lastScore: 0,
        completedAt: null,
      }))
    );
    setSessionPointsEarned(0);
  };

  const redeemVoucher = (voucherId, cost) => {
    let redeemed = false;
    setMissionsState((prev) => {
      const currentPoints = prev.missionStats.points || 0;
      if (currentPoints < cost) {
        return prev;
      }
      redeemed = true;
      const missionStats = {
        ...prev.missionStats,
        points: Math.max(currentPoints - cost, 0),
      };
      const payload = { missionsToday: prev.missionsToday, missionStats };
      persist(STORAGE_KEYS.missions, payload);
      return payload;
    });
    return redeemed;
  };

  const verifyGate = async () => {
    const doneCount = mcu.tasks.filter((task) => task.done).length;
    const completionPct = mcu.tasks.length ? doneCount / mcu.tasks.length : 0;
    const lastMeasurement = demoData.iot.bloodPressure.takenAt;
    const measurementDate = lastMeasurement ? new Date(lastMeasurement) : new Date();
    const daysSinceMeasurement = Math.floor(
      (new Date().getTime() - measurementDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    const reasons = [];
    if (completionPct < demoData.gateRules.minTasksDonePct) {
      reasons.push('Tugas follow-up belum mencapai 80%.');
    }
    if (!mcu.verified) {
      reasons.push('Hasil MCU belum tervalidasi.');
    }
    if (daysSinceMeasurement > demoData.gateRules.maxDaysSinceMeasure) {
      reasons.push('Pengukuran kesehatan terakhir lebih dari 14 hari.');
    }

    const result = {
      status: reasons.length ? 'Belum Lolos Gate' : 'Lolos Gate',
      reasons,
      checkedAt: new Date().toISOString(),
      metrics: {
        completionPct,
        daysSinceMeasurement,
      },
    };

    setGateStatus(result);
    await persist(STORAGE_KEYS.gate, result);
    return result;
  };

  const contextValue = useMemo(
    () => ({
      loading,
      profile,
      mcu,
      missionsToday: missionsState.missionsToday,
      missionStats: missionsState.missionStats,
      sessionPointsEarned,
      gamificationExperiences,
      iot: demoData.iot,
      gateRules: demoData.gateRules,
      gateStatus,
      activityReport: demoData.activityReport,
      updateJobProfile,
      toggleMcuTask,
      toggleMission,
      startDailyChallenge,
      verifyGate,
      startExperience,
      completeExperience,
      updateExperienceProgress,
      resetExperiences,
      redeemVoucher,
    }),
    [
      loading,
      profile,
      mcu,
      missionsState,
      gateStatus,
      sessionPointsEarned,
      gamificationExperiences,
      redeemVoucher,
    ]
  );

  return <AppDataContext.Provider value={contextValue}>{children}</AppDataContext.Provider>;
}

export const useAppData = () => {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData must be used within AppDataProvider');
  }
  return ctx;
};
