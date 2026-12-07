/**
 * BODYVERSE - Unified LocalStorage Persistence Layer
 * Preserves existing user data, stores theme preference, medical history,
 * female menstrual tracking, date-keyed daily logs, observations, and optional routine.
 *
 * Note on browser-only storage: Data is stored privately in this browser's LocalStorage.
 * Clearing browser site data or switching devices requires exporting/importing a backup JSON.
 */

window.BodyverseStorage = (function () {
  const STORAGE_KEY = 'bodyverse_v1_state';
  const THEME_KEY = 'bodyverse_theme';

  function loadTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch (e) {
      return 'light';
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY, theme === 'dark' ? 'dark' : 'light');
    } catch (e) {
      console.warn('Theme save skipped:', e);
    }
  }

  function getDefaultTargets(activityLevel, weightKg) {
    const baseWater = Math.max(2.0, Math.min(3.8, Number(((weightKg || 70) * 0.035).toFixed(1))));
    const stepMap = {
      Sedentary: 6000,
      'Lightly Active': 7500,
      'Moderately Active': 8500,
      'Very Active': 10000,
      Athlete: 12000
    };
    return {
      waterTargetLiters: baseWater,
      sleepTargetHours: 7.5,
      stepTarget: stepMap[activityLevel] || 8000
    };
  }

  function syncNutritionFromMeals(logEntry, profile) {
    const meals = Array.isArray(logEntry.meals) ? logEntry.meals : [];
    if (window.BodyverseNutrition) {
      const summary = window.BodyverseNutrition.summarizeDailyMeals(meals, profile, logEntry.nutrition);
      return {
        ...logEntry,
        meals,
        nutrition: {
          mealsCount: summary.mealSlotCount,
          calories: summary.totalCalories,
          proteinGrams: summary.totalProtein,
          carbsGrams: summary.totalCarbs,
          fatsGrams: summary.totalFats,
          fiberGrams: summary.totalFiber,
          sugarGrams: summary.totalSugar,
          sodiumMg: summary.totalSodium,
          foodQuality: summary.foodQuality,
          balanceStatus: summary.balanceStatus,
          notes: logEntry.nutrition?.notes || ''
        }
      };
    }
    return logEntry;
  }

  function createEmptyDailyLog(dateStr, profile) {
    const date = dateStr || window.BodyverseData.daysAgoISO(0);
    const targetLiters = (profile && profile.waterTargetLiters) || 2.5;
    return {
      id: `log-${date}`,
      date,
      meals: [],
      nutrition: {
        mealsCount: 0,
        calories: 0,
        proteinGrams: 0,
        carbsGrams: 0,
        fatsGrams: 0,
        fiberGrams: 0,
        sugarGrams: 0,
        sodiumMg: 0,
        foodQuality: 'Fair',
        balanceStatus: 'Moderately Balanced',
        notes: ''
      },
      hydration: {
        waterLiters: 1.5,
        targetLiters
      },
      activity: {
        steps: 5000,
        exerciseMinutes: 20,
        exerciseType: 'Brisk Walk',
        sedentaryHours: 7.5
      },
      sleep: {
        hours: 7.0,
        consistency: 'Moderate'
      },
      mental: {
        stressLevel: 5,
        mood: 'Okay',
        screenTimeHours: 5.5
      },
      observations: '',
      updatedAt: new Date().toISOString()
    };
  }

  function createSuggestedRoutine(profile) {
    const hasMeds = Array.isArray(profile?.medicines) && profile.medicines.length > 0;
    const goal = profile?.fitnessGoal || '';
    const items = [
      { id: 'rt-1', period: 'morning', time: '07:00', title: 'Wake up & stretch gently', category: 'Wake-up' },
      { id: 'rt-2', period: 'morning', time: '07:15', title: 'Drink 1 glass of water', category: 'Water' },
      { id: 'rt-3', period: 'morning', time: '08:15', title: 'Eat a balanced breakfast', category: 'Meal' },
      ...(hasMeds
        ? [{ id: 'rt-med-am', period: 'morning', time: '08:30', title: `Take morning medicine (${profile.medicines[0].name})`, category: 'Medicine' }]
        : []),
      { id: 'rt-4', period: 'afternoon', time: '13:00', title: 'Have lunch + short 5-min walk', category: 'Meal' },
      { id: 'rt-5', period: 'afternoon', time: '15:30', title: 'Sip water & stand up from desk', category: 'Water' },
      { id: 'rt-6', period: 'evening', time: '17:30', title: 'Healthy snack (fruit or nuts)', category: 'Meal' },
      {
        id: 'rt-7',
        period: 'evening',
        time: '18:30',
        title: goal.includes('Strength') ? '30 min strength or resistance workout' : '30 min brisk walk or exercise',
        category: 'Exercise'
      },
      { id: 'rt-8', period: 'evening', time: '20:15', title: 'Light home-cooked dinner', category: 'Meal' },
      { id: 'rt-9', period: 'bedtime', time: '22:00', title: 'Put phone away & relax (10 min)', category: 'Relaxation' },
      { id: 'rt-10', period: 'bedtime', time: '22:30', title: 'Sleep time', category: 'Sleep' }
    ];
    return {
      enabled: false,
      remindersEnabled: false,
      items,
      statusByDate: {} // { 'YYYY-MM-DD': { [itemId]: 'completed' | 'skipped' } }
    };
  }

  function normalizeProfile(raw) {
    if (!raw) return null;
    return {
      ...raw,
      dietPreference: raw.dietPreference || 'All',
      allergies: Array.isArray(raw.allergies) ? raw.allergies : [],
      hasMedicalConditions: Boolean(raw.hasMedicalConditions),
      medicalConditions: Array.isArray(raw.medicalConditions) ? raw.medicalConditions : [],
      medicines: Array.isArray(raw.medicines) ? raw.medicines : [],
      uploadedReports: Array.isArray(raw.uploadedReports) ? raw.uploadedReports : [],
      menstrualHealth: raw.gender === 'Female'
        ? (raw.menstrualHealth || {
            lastPeriodDate: '',
            cycleLength: 28,
            periodDuration: 5,
            regularity: 'Regular',
            symptoms: [],
            notes: '',
            history: []
          })
        : null
    };
  }

  function getEmptyState() {
    return {
      profile: null,
      dailyLogs: [],
      externalLogs: [],
      routine: null,
      chatHistory: [],
      isDemoMode: false
    };
  }

  function sortLogsDesc(logs) {
    return [...logs].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getEmptyState();
      const parsed = JSON.parse(raw);
      const profile = normalizeProfile(parsed.profile);
      const dailyLogs = Array.isArray(parsed.dailyLogs)
        ? sortLogsDesc(parsed.dailyLogs.map((l) => syncNutritionFromMeals(l, profile)))
        : [];
      return {
        profile,
        dailyLogs,
        externalLogs: Array.isArray(parsed.externalLogs) ? sortLogsDesc(parsed.externalLogs) : [],
        routine: parsed.routine || (profile ? createSuggestedRoutine(profile) : null),
        chatHistory: Array.isArray(parsed.chatHistory) ? parsed.chatHistory : [],
        isDemoMode: Boolean(parsed.isDemoMode)
      };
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
    const profile = normalizeProfile(window.BodyverseData.createDemoProfile());
    const state = {
      profile,
      dailyLogs: sortLogsDesc(window.BodyverseData.createDemoDailyLogs()),
      externalLogs: sortLogsDesc(window.BodyverseData.createDemoExternalLogs()),
      routine: createSuggestedRoutine(profile),
      chatHistory: [],
      isDemoMode: true
    };
    saveState(state);
    return state;
  }

  function resetAllData() {
    const fresh = getEmptyState();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.warn('Storage remove error:', e);
    }
    return fresh;
  }

  function saveOnboardingProfile(formData) {
    const existing = loadState();
    const targets = getDefaultTargets(formData.activityLevel, Number(formData.weightKg));
    const profile = normalizeProfile({
      name: formData.name.trim(),
      email: (formData.email || '').trim().toLowerCase(),
      age: Number(formData.age),
      heightCm: Number(formData.heightCm),
      weightKg: Number(formData.weightKg),
      gender: formData.gender || 'Prefer not to say',
      fitnessGoal: formData.fitnessGoal,
      activityLevel: formData.activityLevel,
      dietPreference: formData.dietPreference || 'All',
      allergies: Array.isArray(formData.allergies) ? formData.allergies : [],
      hasMedicalConditions: Boolean(formData.hasMedicalConditions),
      medicalConditions: formData.hasMedicalConditions ? (formData.medicalConditions || []) : [],
      medicines: Array.isArray(formData.medicines) ? formData.medicines : [],
      uploadedReports: Array.isArray(formData.uploadedReports) ? formData.uploadedReports : [],
      menstrualHealth: formData.gender === 'Female' ? formData.menstrualHealth : null,
      waterTargetLiters: Number(formData.waterTargetLiters || targets.waterTargetLiters),
      sleepTargetHours: Number(formData.sleepTargetHours || targets.sleepTargetHours),
      stepTarget: Number(formData.stepTarget || targets.stepTarget),
      onboardedAt: existing.profile?.onboardedAt || window.BodyverseData.daysAgoISO(0),
      isDemo: false
    });

    // Never mix demo logs into a new real user profile!
    const dailyLogs = existing.isDemoMode ? [] : [...existing.dailyLogs];
    const externalLogs = existing.isDemoMode ? [] : [...existing.externalLogs];
    const routine = existing.isDemoMode || !existing.routine
      ? createSuggestedRoutine(profile)
      : existing.routine;

    const next = {
      profile,
      dailyLogs: sortLogsDesc(dailyLogs),
      externalLogs,
      routine,
      chatHistory: existing.isDemoMode ? [] : existing.chatHistory,
      isDemoMode: false
    };
    saveState(next);
    saveLocalAccount(next, formData.password || '');
    return next;
  }

  function saveLocalAccount(state, password) {
    try {
      const key = 'bodyverse_local_accounts';
      const raw = localStorage.getItem(key);
      const accounts = raw ? JSON.parse(raw) : [];
      const ident = (state.profile?.email || state.profile?.name || '').toLowerCase();
      if (!ident) return;
      const filtered = accounts.filter((a) => a.identifier !== ident);
      filtered.unshift({
        identifier: ident,
        name: (state.profile?.name || '').toLowerCase(),
        password: password || '',
        state
      });
      localStorage.setItem(key, JSON.stringify(filtered.slice(0, 10)));
    } catch (e) {
      // Ignore storage quota errors
    }
  }

  function loginLocalAccount(identifier, password) {
    try {
      const key = 'bodyverse_local_accounts';
      const raw = localStorage.getItem(key);
      const accounts = raw ? JSON.parse(raw) : [];
      const ident = (identifier || '').trim().toLowerCase();
      const found = accounts.find((a) => a.identifier === ident || a.name === ident);
      if (!found) return null;
      if (found.password && found.password !== (password || '')) {
        return { error: 'Incorrect password.' };
      }
      saveState(found.state);
      return { state: loadState() };
    } catch (e) {
      return null;
    }
  }

  function updateProfile(state, updatedFields) {
    const merged = normalizeProfile({
      ...state.profile,
      ...updatedFields,
      age: Number(updatedFields.age ?? state.profile.age),
      heightCm: Number(updatedFields.heightCm ?? state.profile.heightCm),
      weightKg: Number(updatedFields.weightKg ?? state.profile.weightKg),
      waterTargetLiters: Number(updatedFields.waterTargetLiters ?? state.profile.waterTargetLiters),
      sleepTargetHours: Number(updatedFields.sleepTargetHours ?? state.profile.sleepTargetHours),
      stepTarget: Number(updatedFields.stepTarget ?? state.profile.stepTarget),
      isDemo: false
    });
    const next = { ...state, profile: merged, isDemoMode: false };
    saveState(next);
    return next;
  }

  function upsertDailyLog(state, logEntry) {
    const synced = syncNutritionFromMeals(logEntry, state.profile);
    const cleanEntry = {
      ...synced,
      id: synced.id || `log-${synced.date}`,
      isRealUserEntry: !state.isDemoMode,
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

  function updateRoutine(state, nextRoutine) {
    const next = { ...state, routine: nextRoutine };
    saveState(next);
    return next;
  }

  function saveChatHistory(state, messages) {
    const next = { ...state, chatHistory: (messages || []).slice(-40) };
    saveState(next);
    return next;
  }

  return {
    loadTheme,
    saveTheme,
    getDefaultTargets,
    createEmptyDailyLog,
    createSuggestedRoutine,
    syncNutritionFromMeals,
    loadState,
    saveState,
    createDemoState,
    resetAllData,
    saveOnboardingProfile,
    loginLocalAccount,
    updateProfile,
    upsertDailyLog,
    deleteDailyLog,
    addExternalLog,
    updateRoutine,
    saveChatHistory
  };
})();
