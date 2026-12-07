/**
 * BODYVERSE - LocalStorage Persistence Layer
 * Stores profile, meal-based daily logs, and physical observations locally.
 */

window.BodyverseStorage = (function () {
  const STORAGE_KEY = 'bodyverse_v2_state';
  const LEGACY_KEY = 'bodyverse_v1_state';

  function getDefaultTargets(activityLevel, weightKg) {
    const baseWater = Math.max(2.0, Math.min(3.5, Number(((weightKg || 70) * 0.035).toFixed(1))));
    const stepMap = {
      'Sedentary': 6000,
      'Lightly Active': 7000,
      'Moderately Active': 8000,
      'Very Active': 9500,
      'Athlete': 11000
    };
    return {
      waterTargetLiters: baseWater,
      sleepTargetHours: 7.5,
      stepTarget: stepMap[activityLevel] || 8000
    };
  }

  function createEmptyDailyLog(dateStr, profile) {
    const date = dateStr || window.BodyverseData.daysAgoISO(0);
    const targetLiters = (profile && profile.waterTargetLiters) || 2.5;
    return {
      id: `log-${date}`,
      date,
      nutrition: {
        meals: [],
        notes: ''
      },
      hydration: {
        waterLiters: 1.5,
        targetLiters
      },
      activity: {
        steps: 5500,
        exerciseMinutes: 20,
        exerciseType: 'Brisk Walk',
        sedentaryHours: 7.5
      },
      sleep: {
        hours: 7.0,
        quality: 'Good',
        consistency: 'Moderate'
      },
      mental: {
        stressLevel: 5,
        mood: 'Neutral',
        screenTimeHours: 6.0,
        mentalFocus: 7
      },
      updatedAt: new Date().toISOString()
    };
  }

  function getEmptyState() {
    return {
      profile: null,
      dailyLogs: [],
      externalLogs: [],
      isDemoMode: false
    };
  }

  function sortLogsDesc(logs) {
    return [...logs].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  }

  function normalizeLog(log) {
    if (!log) return log;
    const nutrition = log.nutrition || {};
    if (!Array.isArray(nutrition.meals)) {
      return {
        ...log,
        nutrition: {
          meals: [],
          legacySummary: nutrition,
          notes: nutrition.notes || ''
        }
      };
    }
    return log;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          profile: parsed.profile || null,
          dailyLogs: Array.isArray(parsed.dailyLogs) ? sortLogsDesc(parsed.dailyLogs.map(normalizeLog)) : [],
          externalLogs: Array.isArray(parsed.externalLogs) ? sortLogsDesc(parsed.externalLogs) : [],
          isDemoMode: Boolean(parsed.isDemoMode)
        };
      }
      // Migrate profile cleanly if user had v1 state
      const legacyRaw = localStorage.getItem(LEGACY_KEY);
      if (legacyRaw) {
        const legacy = JSON.parse(legacyRaw);
        if (legacy && legacy.profile && !legacy.isDemoMode) {
          return {
            profile: legacy.profile,
            dailyLogs: Array.isArray(legacy.dailyLogs) ? sortLogsDesc(legacy.dailyLogs.map(normalizeLog)) : [],
            externalLogs: Array.isArray(legacy.externalLogs) ? sortLogsDesc(legacy.externalLogs) : [],
            isDemoMode: false
          };
        }
      }
      return getEmptyState();
    } catch (e) {
      console.warn('BODYVERSE storage load fallback:', e);
      return getEmptyState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      console.error('BODYVERSE storage save error:', e);
      return false;
    }
  }

  function createDemoState() {
    const state = {
      profile: window.BodyverseData.createDemoProfile(),
      dailyLogs: sortLogsDesc(window.BodyverseData.createDemoDailyLogs()),
      externalLogs: sortLogsDesc(window.BodyverseData.createDemoExternalLogs()),
      isDemoMode: true
    };
    saveState(state);
    return state;
  }

  function resetAllData() {
    const fresh = getEmptyState();
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(LEGACY_KEY);
    } catch (e) {
      console.warn('Storage remove error:', e);
    }
    return fresh;
  }

  function saveOnboardingProfile(formData) {
    const existing = loadState();
    const targets = getDefaultTargets(formData.activityLevel, Number(formData.weightKg));
    const profile = {
      name: formData.name.trim(),
      age: Number(formData.age),
      heightCm: Number(formData.heightCm),
      weightKg: Number(formData.weightKg),
      gender: formData.gender || 'Prefer not to say',
      fitnessGoal: formData.fitnessGoal,
      activityLevel: formData.activityLevel,
      waterTargetLiters: Number(formData.waterTargetLiters || targets.waterTargetLiters),
      sleepTargetHours: Number(formData.sleepTargetHours || targets.sleepTargetHours),
      stepTarget: Number(formData.stepTarget || targets.stepTarget),
      onboardedAt: existing.profile?.onboardedAt || window.BodyverseData.daysAgoISO(0),
      isDemo: false
    };

    const today = window.BodyverseData.daysAgoISO(0);
    let dailyLogs = existing.isDemoMode ? [] : [...existing.dailyLogs];
    if (!dailyLogs.some((l) => l.date === today)) {
      dailyLogs.unshift(createEmptyDailyLog(today, profile));
    }

    const next = {
      profile,
      dailyLogs: sortLogsDesc(dailyLogs),
      externalLogs: existing.isDemoMode ? [] : existing.externalLogs,
      isDemoMode: false
    };
    saveState(next);
    return next;
  }

  function updateProfile(state, updatedFields) {
    const profile = {
      ...state.profile,
      ...updatedFields,
      age: Number(updatedFields.age ?? state.profile.age),
      heightCm: Number(updatedFields.heightCm ?? state.profile.heightCm),
      weightKg: Number(updatedFields.weightKg ?? state.profile.weightKg),
      waterTargetLiters: Number(updatedFields.waterTargetLiters ?? state.profile.waterTargetLiters),
      sleepTargetHours: Number(updatedFields.sleepTargetHours ?? state.profile.sleepTargetHours),
      stepTarget: Number(updatedFields.stepTarget ?? state.profile.stepTarget),
      isDemo: false
    };
    const next = { ...state, profile, isDemoMode: false };
    saveState(next);
    return next;
  }

  function upsertDailyLog(state, logEntry) {
    const cleanEntry = {
      ...logEntry,
      id: logEntry.id || `log-${logEntry.date}`,
      updatedAt: new Date().toISOString()
    };
    const filtered = state.dailyLogs.filter((l) => l.date !== cleanEntry.date);
    const next = {
      ...state,
      dailyLogs: sortLogsDesc([cleanEntry, ...filtered])
    };
    saveState(next);
    return next;
  }

  function deleteDailyLog(state, date) {
    const next = {
      ...state,
      dailyLogs: state.dailyLogs.filter((l) => l.date !== date)
    };
    saveState(next);
    return next;
  }

  function addExternalLog(state, entry) {
    const clean = {
      ...entry,
      id: entry.id || `ext-${Date.now()}`,
      date: entry.date || window.BodyverseData.daysAgoISO(0)
    };
    const next = {
      ...state,
      externalLogs: sortLogsDesc([clean, ...state.externalLogs])
    };
    saveState(next);
    return next;
  }

  return {
    getDefaultTargets,
    createEmptyDailyLog,
    loadState,
    saveState,
    createDemoState,
    resetAllData,
    saveOnboardingProfile,
    updateProfile,
    upsertDailyLog,
    deleteDailyLog,
    addExternalLog
  };
})();
