/**
 * BODYVERSE - Core Health & Lifestyle Intelligence Engine
 * Includes:
 * - Automatic Sleep Quality estimation (no manual rating needed)
 * - 5-Category Daily Lifestyle Recommendations (Water, Food, Sleep, Movement, Screens)
 * - 6-System Body Insights (respecting medical conditions & menstrual health)
 * - Automatic Progress Analysis & Pure-JS PDF Report Export
 * - Future Health Trend Prediction (7 / 30 / 90 days + What-If scenarios)
 * - Client-side Medical Report Text Extractor (honest when files are scanned/image-only)
 */

window.BodyverseEngine = (function () {
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function getResolvedNutrition(log, profile) {
    if (window.BodyverseNutrition) {
      return window.BodyverseNutrition.summarizeDailyMeals(log?.meals || [], profile, log?.nutrition);
    }
    return {
      totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFats: 0, totalFiber: 0,
      totalSugar: 0, totalSatFat: 0, totalSodium: 0, mealSlotCount: 0,
      foodQuality: 'Fair', balanceStatus: 'Moderately Balanced', intakeStatus: 'Low',
      analysisPoints: [], targets: { calories: 2000, protein: 65, carbs: 250, fats: 60, fiber: 25 },
      hasLoggedMeals: false
    };
  }

  /**
   * Automatically estimates sleep quality from hours slept, bedtime consistency, and screen time.
   * Never requires users to manually rate sleep quality.
   */
  function estimateSleepQuality(sleepHours, sleepConsistency = 'Moderate', screenTimeHours = 5) {
    const hrs = Number(sleepHours ?? 7);
    let label = 'Good';
    let tone = 'good';
    let explanation = '';

    if (hrs < 6.0) {
      label = 'Low (Too Short)';
      tone = 'low';
      explanation = `${hrs} hours is well below the typical 7–8.5 hour recovery window, which often causes morning fatigue.`;
    } else if (hrs < 6.8 || sleepConsistency === 'Irregular') {
      label = 'Fair (Light / Irregular)';
      tone = 'moderate';
      explanation = sleepConsistency === 'Irregular'
        ? `Even with ${hrs} hours, an irregular bedtime makes deep rest harder to maintain.`
        : `${hrs} hours gives partial rest, though adding 30–60 minutes helps recovery.`;
    } else if (hrs > 9.5) {
      label = 'Long (Oversleeping)';
      tone = 'moderate';
      explanation = `${hrs} hours is longer than usual; if you still feel tired, check bedtime regularity and daytime activity.`;
    } else if (screenTimeHours >= 8.5) {
      label = 'Fair (High Screen Load)';
      tone = 'moderate';
      explanation = `${hrs} hours is solid duration, though heavy screen use (${screenTimeHours} hrs) can reduce deep sleep calm.`;
    } else {
      label = 'Good (Restorative)';
      tone = 'good';
      explanation = `${hrs} hours with a steady bedtime supports clear focus and overnight muscle repair.`;
    }

    return { label, tone, explanation };
  }

  function scoreDayPillars(log, profile) {
    if (!log) {
      return { hydration: 0, nutrition: 0, activity: 0, sleep: 0, mental: 0, overall: 0 };
    }
    const waterTarget = log.hydration?.targetLiters || profile?.waterTargetLiters || 2.5;
    const stepTarget = profile?.stepTarget || 8000;
    const sleepTarget = profile?.sleepTargetHours || 7.5;

    const waterRatio = (log.hydration?.waterLiters || 0) / Math.max(1, waterTarget);
    const hydration = clamp(Math.round(waterRatio * 100), 10, 100);

    const nut = getResolvedNutrition(log, profile);
    let nutrition = 45;
    if (nut.hasLoggedMeals || nut.totalCalories > 0) {
      const calDiff = Math.abs(nut.totalCalories - nut.targets.calories) / nut.targets.calories;
      const calScore = clamp(Math.round((1 - calDiff) * 100), 25, 100);
      const proteinRatio = clamp((nut.totalProtein / Math.max(45, nut.targets.protein)) * 100, 20, 100);
      const fiberRatio = clamp((nut.totalFiber / 22) * 100, 20, 100);
      nutrition = clamp(Math.round(calScore * 0.4 + proteinRatio * 0.35 + fiberRatio * 0.25), 15, 100);
    }

    const stepScore = clamp(((log.activity?.steps || 0) / stepTarget) * 100, 10, 100);
    const exScore = clamp(((log.activity?.exerciseMinutes || 0) / 30) * 100, 15, 100);
    const sedentaryPenalty = Math.max(0, ((log.activity?.sedentaryHours || 7) - 6.5) * 7);
    const activity = clamp(Math.round(stepScore * 0.48 + exScore * 0.52 - sedentaryPenalty * 0.35), 15, 100);

    const sleepRatio = clamp(((log.sleep?.hours || 6) / sleepTarget) * 100, 20, 105);
    const consBonus = log.sleep?.consistency === 'Consistent' ? 95 : log.sleep?.consistency === 'Moderate' ? 75 : 48;
    const sleep = clamp(Math.round(sleepRatio * 0.68 + consBonus * 0.32), 15, 100);

    const stressRaw = log.mental?.stressLevel ?? 5;
    const screenHrs = log.mental?.screenTimeHours ?? 5.5;
    const stressCalm = clamp(110 - stressRaw * 10, 15, 100);
    const screenScore = clamp(115 - screenHrs * 8, 20, 100);
    const mental = clamp(Math.round(stressCalm * 0.55 + screenScore * 0.45), 15, 100);

    const overall = Math.round((hydration + nutrition + activity + sleep + mental) / 5);
    return { hydration, nutrition, activity, sleep, mental, overall };
  }

  function classifyState(score) {
    if (score >= 76) {
      return { label: 'Doing Well', shortLabel: 'Good', tone: 'positive', badgeClass: 'bv-badge-teal', dotColor: '#35C6B0' };
    }
    if (score >= 56) {
      return { label: 'Moderate Balance', shortLabel: 'Okay', tone: 'moderate', badgeClass: 'bv-badge-lavender', dotColor: '#A99AEF' };
    }
    return { label: 'Needs Care Today', shortLabel: 'Needs Care', tone: 'attention', badgeClass: 'bv-badge-peach', dotColor: '#F2B880' };
  }

  /**
   * 5 Major Daily Lifestyle Recommendation Categories (No misleading health scores).
   * Categories: Water Intake, Food Intake, Sleep Quality (auto), Body Movement, Screen Time.
   */
  function generateFiveCategoryRecommendations(log, profile) {
    if (!log) return [];
    const nut = getResolvedNutrition(log, profile);
    const waterTarget = log.hydration?.targetLiters || profile?.waterTargetLiters || 2.5;
    const water = Number(log.hydration?.waterLiters ?? 0);
    const sleepHrs = Number(log.sleep?.hours ?? 0);
    const sleepTarget = profile?.sleepTargetHours || 7.5;
    const sleepEst = estimateSleepQuality(sleepHrs, log.sleep?.consistency, log.mental?.screenTimeHours);
    const steps = Number(log.activity?.steps ?? 0);
    const stepTarget = profile?.stepTarget || 8000;
    const exMin = Number(log.activity?.exerciseMinutes ?? 0);
    const exType = log.activity?.exerciseType || 'None';
    const sitting = Number(log.activity?.sedentaryHours ?? 0);
    const screenHrs = Number(log.mental?.screenTimeHours ?? 0);

    const conditions = (profile?.medicalConditions || []).map((c) => c.toLowerCase());
    const menstrual = profile?.gender === 'Female' ? profile?.menstrualHealth : null;
    const isOnPeriodNote = Boolean(menstrual?.lastPeriodDate && (() => {
      const diff = (new Date() - new Date(menstrual.lastPeriodDate)) / (1000 * 60 * 60 * 24);
      return diff >= 0 && diff <= (Number(menstrual.periodDuration) || 5);
    })());

    // 1. Water Intake (Low / Good / High)
    let waterStatus = 'Good';
    let waterTone = 'teal';
    let waterExp = `You drank ${water} L against your ${waterTarget} L daily target.`;
    let waterSug = 'Keep sipping water steadily across the day.';
    if (water < waterTarget * 0.8) {
      waterStatus = 'Low';
      waterTone = 'peach';
      waterExp = `You drank ${water} L today, which is ${(waterTarget - water).toFixed(1)} L below your ${waterTarget} L target.`;
      waterSug = `Drink 1–2 extra glasses of water over the next few hours.`;
    } else if (water > waterTarget * 1.45) {
      waterStatus = 'High';
      waterTone = 'lavender';
      waterExp = `You drank ${water} L, well above your ${waterTarget} L target.`;
      waterSug = 'Drink when thirsty rather than forcing large amounts at once.';
    }

    // 2. Food Intake (Low / Good / High + protein/fiber/sugar notes)
    let foodStatus = nut.hasLoggedMeals ? nut.intakeStatus : 'Low';
    let foodTone = foodStatus === 'Good' ? 'teal' : 'peach';
    let foodExp = 'No meals logged yet today.';
    let foodSug = 'Log your breakfast, lunch, snacks, or dinner to see specific nutrition guidance.';
    if (nut.hasLoggedMeals) {
      const issues = nut.analysisPoints.filter((p) => p.type !== 'good').map((p) => p.label);
      foodExp = `${nut.totalCalories} kcal logged (target ~${nut.targets.calories} kcal). ` +
        (issues.length ? issues.slice(0, 2).join('; ') + '.' : 'Protein, fibre, and calories are nicely balanced.');
      const firstIssue = nut.analysisPoints.find((p) => p.type !== 'good');
      foodSug = firstIssue ? firstIssue.detail : 'Keep including whole foods, protein, and vegetables across meals.';
      if (isOnPeriodNote && (nut.micronutrients?.iron || 0) < 12) {
        foodSug += ' During your period, iron-rich foods like dal, spinach, dates, or sprouts can help energy.';
      }
    }

    // 3. Sleep Quality (Automatically Estimated)
    const sleepStatus = sleepEst.label;
    const sleepTone = sleepEst.tone === 'good' ? 'teal' : sleepEst.tone === 'moderate' ? 'lavender' : 'peach';
    const sleepSug = sleepHrs < sleepTarget
      ? `Aim to wind down 30 minutes earlier tonight toward your ${sleepTarget}-hour target.`
      : screenHrs >= 8
      ? 'Keep screens out of the last 30 minutes before bed for deeper rest.'
      : 'Maintain your steady bedtime and wake-up rhythm.';

    // 4. Body Movement
    const moveGood = steps >= stepTarget * 0.85 && exMin >= 20 && sitting < 9;
    const moveStatus = moveGood ? 'Good' : steps >= stepTarget * 0.55 || exMin >= 15 ? 'Moderate' : 'Low';
    const moveTone = moveGood ? 'teal' : 'peach';
    let moveExp = `${steps.toLocaleString()} steps (goal ${stepTarget.toLocaleString()}), ${exMin} min ${exType}, and ${sitting} hrs sitting.`;
    let moveSug = moveGood
      ? 'Great daily activity balance!'
      : sitting >= 8.5
      ? 'Take a 3–5 minute standing or walking break every hour to ease sitting stiffness.'
      : `Add a ${Math.max(15, Math.round((stepTarget - steps) / 100))}-minute brisk walk to move closer to your goal.`;
    if (conditions.some((c) => c.includes('joint') || c.includes('knee'))) {
      moveSug += ' Stick to gentle, low-impact movement like walking, cycling, or stretching.';
    }

    // 5. Screen Time
    let screenStatus = screenHrs <= 5 ? 'Good' : screenHrs <= 7.5 ? 'Moderate' : 'High';
    let screenTone = screenHrs <= 5 ? 'teal' : screenHrs <= 7.5 ? 'lavender' : 'peach';
    const screenExp = `${screenHrs} hours of phone/laptop screen time logged today.`;
    const screenSug = screenHrs > 6.5
      ? 'Use the 20-20-20 rule (look 20 feet away every 20 minutes) and pause screens 30 min before sleep.'
      : 'Healthy screen balance — keep taking brief eye breaks during work.';

    return [
      {
        id: 'cat-water',
        category: 'Water Intake',
        icon: 'droplets',
        status: waterStatus,
        tone: waterTone,
        progress: `${water} / ${waterTarget} L`,
        explanation: waterExp,
        suggestion: waterSug
      },
      {
        id: 'cat-food',
        category: 'Food Intake',
        icon: 'utensils',
        status: foodStatus,
        tone: foodTone,
        progress: nut.hasLoggedMeals ? `${nut.totalCalories} / ~${nut.targets.calories} kcal` : 'Not logged',
        explanation: foodExp,
        suggestion: foodSug
      },
      {
        id: 'cat-sleep',
        category: 'Sleep Quality (Auto-Estimated)',
        icon: 'moon',
        status: sleepStatus,
        tone: sleepTone,
        progress: `${sleepHrs} / ${sleepTarget} hrs`,
        explanation: sleepEst.explanation,
        suggestion: sleepSug
      },
      {
        id: 'cat-movement',
        category: 'Body Movement',
        icon: 'flame',
        status: moveStatus,
        tone: moveTone,
        progress: `${steps.toLocaleString()} steps • ${exMin} min`,
        explanation: moveExp,
        suggestion: moveSug
      },
      {
        id: 'cat-screen',
        category: 'Screen Time',
        icon: 'eye',
        status: screenStatus,
        tone: screenTone,
        progress: `${screenHrs} hrs/day`,
        explanation: screenExp,
        suggestion: screenSug
      }
    ];
  }

  function analyzeBodySystems(log, profile) {
    const pillars = scoreDayPillars(log, profile);
    const nut = getResolvedNutrition(log, profile);
    const waterTarget = log?.hydration?.targetLiters || profile?.waterTargetLiters || 2.5;
    const stepTarget = profile?.stepTarget || 8000;
    const sleepTarget = profile?.sleepTargetHours || 7.5;

    const water = log?.hydration?.waterLiters ?? 0;
    const steps = log?.activity?.steps ?? 0;
    const exMin = log?.activity?.exerciseMinutes ?? 0;
    const sitting = log?.activity?.sedentaryHours ?? 0;
    const sleepHrs = log?.sleep?.hours ?? 0;
    const stress = log?.mental?.stressLevel ?? 5;
    const screenHrs = log?.mental?.screenTimeHours ?? 5.5;
    const protein = nut.totalProtein;
    const calories = nut.totalCalories;

    const systemScores = {
      cardiovascular: clamp(Math.round(pillars.activity * 0.42 + pillars.sleep * 0.23 + pillars.hydration * 0.18 + pillars.mental * 0.17), 15, 100),
      respiratory: clamp(Math.round(pillars.activity * 0.5 + pillars.mental * 0.25 + pillars.sleep * 0.15 + pillars.hydration * 0.1), 15, 100),
      muscular: clamp(Math.round(pillars.activity * 0.35 + pillars.nutrition * 0.3 + pillars.sleep * 0.25 + pillars.hydration * 0.1), 15, 100),
      skeletal: clamp(Math.round(pillars.activity * 0.45 + pillars.nutrition * 0.3 + pillars.hydration * 0.15 + pillars.sleep * 0.1), 15, 100),
      digestive: clamp(Math.round(pillars.nutrition * 0.48 + pillars.hydration * 0.32 + pillars.mental * 0.2), 15, 100),
      nervous: clamp(Math.round(pillars.sleep * 0.45 + pillars.mental * 0.35 + pillars.hydration * 0.1 + pillars.activity * 0.1), 15, 100)
    };

    const insights = {
      cardiovascular: {
        score: systemScores.cardiovascular,
        state: classifyState(systemScores.cardiovascular),
        possibleResponses: [
          steps >= stepTarget
            ? `Your ${steps.toLocaleString()} steps and ${exMin} min of activity help keep circulation smooth.`
            : `You walked ${steps.toLocaleString()} steps today (goal ${stepTarget.toLocaleString()}). A short walk gives your heart gentle exercise.`,
          sitting >= 8.5
            ? `Sitting for ${sitting} hours slows blood flow in your legs.`
            : `Your sitting hours (${sitting} hrs) leave healthy room for movement.`
        ],
        userInsight: `Shaped by ${steps.toLocaleString()} steps, ${water} L water, and ${sitting} hours seated.`,
        recommendations: [
          sitting >= 8 ? 'Stand and walk 3–5 minutes every hour.' : 'Keep up regular movement breaks.',
          steps < stepTarget ? 'Try a 15-minute walk after dinner.' : 'Nice job staying active today!'
        ]
      },
      respiratory: {
        score: systemScores.respiratory,
        state: classifyState(systemScores.respiratory),
        possibleResponses: [
          exMin >= 25 ? `${exMin} min of ${log?.activity?.exerciseType || 'movement'} supports deeper breathing.` : `Only ${exMin} min of active movement so far today.`,
          stress >= 7 ? `Higher stress (${stress}/10) can make breathing faster and shallower.` : `Calm stress (${stress}/10) supports relaxed breathing.`
        ],
        userInsight: `Based on ${exMin} min of exercise and stress at ${stress}/10.`,
        recommendations: [
          exMin < 25 ? 'Add 20 minutes of brisk walking or cycling.' : 'Cool down with 2 minutes of slow breathing.',
          'Sit tall and stretch your chest periodically.'
        ]
      },
      muscular: {
        score: systemScores.muscular,
        state: classifyState(systemScores.muscular),
        possibleResponses: [
          protein >= nut.targets.protein * 0.8
            ? `Your meals supplied ~${protein} g protein to support muscle repair.`
            : `Protein is ${protein} g today (target ~${nut.targets.protein} g) — adding dal, eggs, curd, paneer, or fish helps.`,
          sleepHrs < sleepTarget - 0.8 ? `${sleepHrs} hrs of sleep gives muscles less time to repair.` : `${sleepHrs} hrs sleep supports overnight recovery.`
        ],
        userInsight: `Driven by ${exMin} min exercise, ${protein} g protein, and ${sleepHrs} hrs sleep.`,
        recommendations: [
          protein < nut.targets.protein * 0.8 ? 'Add a protein-rich food in your next meal.' : 'Keep steady protein across meals.',
          'Stretch legs and back gently after long sitting.'
        ]
      },
      skeletal: {
        score: systemScores.skeletal,
        state: classifyState(systemScores.skeletal),
        possibleResponses: [
          steps >= 7000 ? `${steps.toLocaleString()} weight-bearing steps support joint and bone strength.` : `Fewer steps (${steps.toLocaleString()}) mean less joint movement today.`,
          water >= waterTarget * 0.8 ? 'Hydration supports comfortable joint movement.' : 'Lower water intake can contribute to stiffness.'
        ],
        userInsight: `Reflects ${steps.toLocaleString()} steps, ${sitting} hrs seated, and daily nutrients.`,
        recommendations: ['Take hourly posture resets.', 'Include calcium-rich foods like curd, milk, or greens.']
      },
      digestive: {
        score: systemScores.digestive,
        state: classifyState(systemScores.digestive),
        possibleResponses: [
          nut.hasLoggedMeals ? `${calories} kcal and ${nut.totalFiber} g fibre logged today (${nut.balanceStatus.toLowerCase()}).` : 'Log your meals to see digestion insights.',
          water < waterTarget * 0.8 ? `Water (${water} L) is below target, which can slow digestion.` : `${water} L of water helps food digest smoothly.`
        ],
        userInsight: `Based on today’s meals (${calories} kcal, ${nut.totalFiber} g fibre), ${water} L water, and stress (${stress}/10).`,
        recommendations: [
          nut.totalFiber < 18 ? 'Add a bowl of salad, vegetables, or whole fruit.' : 'Keep up the fibre intake!',
          'Take a relaxed 10-minute walk after meals.'
        ]
      },
      nervous: {
        score: systemScores.nervous,
        state: classifyState(systemScores.nervous),
        possibleResponses: [
          sleepHrs < 6.5 ? `${sleepHrs} hrs sleep can lower focus and raise fatigue.` : `${sleepHrs} hrs sleep supports a clearer mind.`,
          screenHrs >= 8 ? `${screenHrs} hrs on screens adds mental and eye fatigue.` : `Screen time (${screenHrs} hrs) is manageable.`
        ],
        userInsight: `Based on ${sleepHrs} hrs sleep, stress ${stress}/10, and ${screenHrs} hrs screens.`,
        recommendations: [
          sleepHrs < sleepTarget ? `Aim for bed 30 min earlier toward ${sleepTarget} hrs.` : 'Protect your steady sleep routine.',
          screenHrs >= 7.5 ? 'Keep screens off 30 minutes before sleep.' : 'Take brief eye breaks every hour.'
        ]
      }
    };

    return { pillars, systemScores, insights, nutritionSummary: nut };
  }

  /**
   * Automatic Progress Analysis across any array of daily logs.
   */
  function analyzeProgressPeriod(logs, profile) {
    if (!logs || logs.length === 0) {
      return {
        hasData: false,
        improved: [],
        decreased: [],
        consistent: [],
        attention: ['Start logging your daily habits and meals to see your progress story here.'],
        nextFocus: 'Log today’s meals, water, sleep, and steps in Daily Log.'
      };
    }

    if (logs.length === 1) {
      return {
        hasData: true,
        improved: [],
        decreased: [],
        consistent: [`1 day recorded (${logs[0].date}).`],
        attention: ['Log at least 2–3 days to compare changes over time.'],
        nextFocus: 'Check back tomorrow and log your day to start seeing trends.'
      };
    }

    const asc = [...logs].sort((a, b) => (a.date > b.date ? 1 : -1));
    const mid = Math.floor(asc.length / 2);
    const earlier = asc.slice(0, mid);
    const recent = asc.slice(mid);

    const avg = (arr, fn) => arr.reduce((s, x) => s + fn(x), 0) / Math.max(1, arr.length);

    const waterTarget = profile?.waterTargetLiters || 2.5;
    const sleepTarget = profile?.sleepTargetHours || 7.5;
    const stepTarget = profile?.stepTarget || 8000;

    const eSleep = avg(earlier, (l) => l.sleep?.hours || 0);
    const rSleep = avg(recent, (l) => l.sleep?.hours || 0);
    const eWater = avg(earlier, (l) => l.hydration?.waterLiters || 0);
    const rWater = avg(recent, (l) => l.hydration?.waterLiters || 0);
    const eSteps = avg(earlier, (l) => l.activity?.steps || 0);
    const rSteps = avg(recent, (l) => l.activity?.steps || 0);
    const eScreen = avg(earlier, (l) => l.mental?.screenTimeHours || 0);
    const rScreen = avg(recent, (l) => l.mental?.screenTimeHours || 0);
    const eProt = avg(earlier, (l) => getResolvedNutrition(l, profile).totalProtein);
    const rProt = avg(recent, (l) => getResolvedNutrition(l, profile).totalProtein);

    const improved = [];
    const decreased = [];
    const consistent = [];
    const attention = [];

    if (rSleep - eSleep >= 0.35) improved.push(`Average sleep improved from ${eSleep.toFixed(1)} to ${rSleep.toFixed(1)} hrs.`);
    else if (eSleep - rSleep >= 0.35) decreased.push(`Average sleep dipped from ${eSleep.toFixed(1)} to ${rSleep.toFixed(1)} hrs.`);
    else if (rSleep >= sleepTarget - 0.5) consistent.push(`Sleep stayed steady near ${rSleep.toFixed(1)} hrs/night.`);

    if (rWater - eWater >= 0.25) improved.push(`Daily water intake rose from ${eWater.toFixed(1)} L to ${rWater.toFixed(1)} L.`);
    else if (eWater - rWater >= 0.25) decreased.push(`Water intake dropped from ${eWater.toFixed(1)} L to ${rWater.toFixed(1)} L.`);
    else if (rWater >= waterTarget * 0.9) consistent.push(`Hydration stayed consistent around ${rWater.toFixed(1)} L/day.`);

    if (rSteps - eSteps >= 600) improved.push(`Daily walking increased from ${Math.round(eSteps).toLocaleString()} to ${Math.round(rSteps).toLocaleString()} steps.`);
    else if (eSteps - rSteps >= 600) decreased.push(`Daily steps decreased from ${Math.round(eSteps).toLocaleString()} to ${Math.round(rSteps).toLocaleString()}.`);
    else if (rSteps >= stepTarget * 0.85) consistent.push(`Movement stayed steady around ${Math.round(rSteps).toLocaleString()} steps/day.`);

    if (eScreen - rScreen >= 0.6) improved.push(`Screen time reduced from ${eScreen.toFixed(1)} to ${rScreen.toFixed(1)} hrs/day.`);
    else if (rScreen - eScreen >= 0.6) decreased.push(`Screen time increased from ${eScreen.toFixed(1)} to ${rScreen.toFixed(1)} hrs/day.`);

    if (rProt - eProt >= 6) improved.push(`Average protein rose from ${Math.round(eProt)}g to ${Math.round(rProt)}g/day.`);

    const lowWaterDays = asc.filter((l) => (l.hydration?.waterLiters || 0) < waterTarget * 0.85).length;
    if (lowWaterDays > 0) attention.push(`Water intake was below your ${waterTarget} L target on ${lowWaterDays} of ${asc.length} days.`);

    const shortSleepDays = asc.filter((l) => (l.sleep?.hours || 0) < sleepTarget - 0.8).length;
    if (shortSleepDays > 0) attention.push(`Sleep was under ${(sleepTarget - 0.8).toFixed(1)} hrs on ${shortSleepDays} days.`);

    const highScreenDays = asc.filter((l) => (l.mental?.screenTimeHours || 0) >= 8).length;
    if (highScreenDays > 0) attention.push(`Screen time exceeded 8 hrs on ${highScreenDays} days.`);

    let nextFocus = 'Keep up your consistent daily routine and balanced home-cooked meals.';
    if (lowWaterDays >= Math.ceil(asc.length / 2)) nextFocus = 'Focus next on carrying a water bottle to hit your daily hydration goal consistently.';
    else if (shortSleepDays >= Math.ceil(asc.length / 2)) nextFocus = 'Focus next on protecting a 30-minute earlier bedtime routine.';
    else if (rSteps < stepTarget * 0.8) nextFocus = 'Focus next on adding a short 15–20 minute daily walk.';

    return {
      hasData: true,
      improved,
      decreased,
      consistent,
      attention,
      nextFocus
    };
  }

  /**
   * Future Health Trend Prediction (7, 30, 90 days) based strictly on actual history.
   * Requires >= 3 days of records; never fabricates predictions when data is insufficient.
   */
  function predictFutureTrends(dailyLogs, profile, horizonDays = 30, whatIf = {}) {
    const asc = [...(dailyLogs || [])].sort((a, b) => (a.date > b.date ? 1 : -1));
    if (asc.length < 3) {
      return {
        sufficientData: false,
        daysRecorded: asc.length,
        requiredDays: 3,
        message: `You currently have ${asc.length} recorded day${asc.length === 1 ? '' : 's'}. Log at least 3 days of your own habits so BODYVERSE can spot real patterns without guessing.`
      };
    }

    const n = asc.length;
    const recent = asc.slice(-Math.min(14, n));
    const avg = (fn) => recent.reduce((s, x) => s + fn(x), 0) / recent.length;

    const baseSleep = avg((l) => l.sleep?.hours || 7);
    const baseWater = avg((l) => l.hydration?.waterLiters || 2);
    const baseSteps = avg((l) => l.activity?.steps || 5000);
    const baseExercise = avg((l) => l.activity?.exerciseMinutes || 15);
    const baseProtein = avg((l) => getResolvedNutrition(l, profile).totalProtein);
    const baseOverall = avg((l) => scoreDayPillars(l, profile).overall);

    const waterTarget = profile?.waterTargetLiters || 2.5;
    const sleepTarget = profile?.sleepTargetHours || 7.5;
    const stepTarget = profile?.stepTarget || 8000;
    const proteinTarget = getResolvedNutrition(recent[recent.length - 1], profile).targets.protein;

    // Gentle slope from recent half vs earlier half (capped conservatively)
    const half = Math.max(1, Math.floor(recent.length / 2));
    const prevOverall = recent.slice(0, half).reduce((s, l) => s + scoreDayPillars(l, profile).overall, 0) / half;
    const currOverall = recent.slice(half).reduce((s, l) => s + scoreDayPillars(l, profile).overall, 0) / Math.max(1, recent.length - half);
    const rawSlopePerStep = clamp((currOverall - prevOverall) / Math.max(2, recent.length), -1.5, 1.8);

    // Apply interactive "What If I Continue?" habit adjustments
    let whatIfBoost = 0;
    const appliedScenarios = [];
    if (whatIf.sleepRegular) {
      whatIfBoost += baseSleep < sleepTarget ? 8 : 3;
      appliedScenarios.push('Sleeping regularly (7.5+ hrs)');
    }
    if (whatIf.increaseExercise) {
      whatIfBoost += baseSteps < stepTarget ? 9 : 4;
      appliedScenarios.push('Increasing daily walking & exercise');
    }
    if (whatIf.improveProtein) {
      whatIfBoost += baseProtein < proteinTarget ? 7 : 3;
      appliedScenarios.push('Improving daily protein balance');
    }
    if (whatIf.maintainWater) {
      whatIfBoost += baseWater < waterTarget ? 7 : 3;
      appliedScenarios.push('Meeting your daily water target');
    }

    const horizonScale = horizonDays === 7 ? 0.45 : horizonDays === 30 ? 0.85 : 1.15;
    const projectedCurrentEnd = clamp(Math.round(currOverall + rawSlopePerStep * 5 * horizonScale), 20, 96);
    const projectedWhatIfEnd = clamp(Math.round(projectedCurrentEnd + whatIfBoost * horizonScale), 25, 98);

    // Build chart points (History + Projected points)
    const histLabels = recent.map((l) => l.date.slice(5));
    const histValues = recent.map((l) => scoreDayPillars(l, profile).overall);

    const stepDays = horizonDays === 7 ? [3, 7] : horizonDays === 30 ? [10, 20, 30] : [30, 60, 90];
    const projLabels = stepDays.map((d) => `+${d}d`);

    const currentProjPoints = stepDays.map((_, idx) => {
      const ratio = (idx + 1) / stepDays.length;
      return Math.round(currOverall + (projectedCurrentEnd - currOverall) * ratio);
    });
    const whatIfProjPoints = stepDays.map((_, idx) => {
      const ratio = (idx + 1) / stepDays.length;
      return Math.round(currOverall + (projectedWhatIfEnd - currOverall) * ratio);
    });

    const influencingHabits = [];
    if (baseSleep >= sleepTarget - 0.3) influencingHabits.push(`Steady sleep (~${baseSleep.toFixed(1)} hrs) supports recovery.`);
    else influencingHabits.push(`Short average sleep (~${baseSleep.toFixed(1)} hrs) may hold back daytime energy.`);

    if (baseWater >= waterTarget * 0.9) influencingHabits.push(`Good hydration (~${baseWater.toFixed(1)} L) helps steady consistency.`);
    else influencingHabits.push(`Below-target water (~${baseWater.toFixed(1)} L vs ${waterTarget} L) reduces consistency.`);

    if (baseSteps >= stepTarget * 0.9 && baseExercise >= 25) influencingHabits.push(`Consistent activity (~${Math.round(baseSteps).toLocaleString()} steps) supports stamina.`);
    else influencingHabits.push(`Lower movement (~${Math.round(baseSteps).toLocaleString()} steps) limits endurance gains.`);

    return {
      sufficientData: true,
      daysRecorded: n,
      horizonDays,
      averages: {
        sleep: Number(baseSleep.toFixed(1)),
        water: Number(baseWater.toFixed(1)),
        steps: Math.round(baseSteps),
        exercise: Math.round(baseExercise),
        protein: Math.round(baseProtein),
        overall: Math.round(baseOverall)
      },
      projectedCurrentEnd,
      projectedWhatIfEnd,
      appliedScenarios,
      influencingHabits,
      chart: {
        labels: [...histLabels, ...projLabels],
        historySeries: [...histValues, ...projLabels.map(() => null)],
        currentProjSeries: [...histValues.map((_, i) => (i === histValues.length - 1 ? histValues[i] : null)), ...currentProjPoints],
        whatIfProjSeries: [...histValues.map((_, i) => (i === histValues.length - 1 ? histValues[i] : null)), ...whatIfProjPoints]
      },
      summaryText:
        appliedScenarios.length > 0
          ? `Over the next ${horizonDays} days, continuing current habits keeps your lifestyle consistency near ${projectedCurrentEnd}/100, while ${appliedScenarios.join(' + ').toLowerCase()} could lift estimated habit consistency toward ${projectedWhatIfEnd}/100.`
          : `Based on your last ${recent.length} recorded days, continuing your current routine points toward ${projectedCurrentEnd >= currOverall ? 'steady or improving' : 'slightly dipping'} habit consistency over the next ${horizonDays} days.`
    };
  }

  /**
   * Honest Client-Side Medical Report Text Extractor (PDF / Image).
   * Reads printable ASCII text in PDFs/TXT when present; never invents findings for scanned/image files.
   */
  function analyzeMedicalReportFile(file) {
    return new Promise((resolve) => {
      if (!file) {
        resolve({ readableTextFound: false, extractedConditions: [], extractedFindings: [], note: 'No file selected.' });
        return;
      }
      const isImage = file.type.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(file.name);
      if (isImage) {
        resolve({
          fileName: file.name,
          fileType: file.type || 'image',
          readableTextFound: false,
          extractedConditions: [],
          extractedFindings: [],
          note: 'Image uploaded. Browser-only mode cannot run medical OCR on images — please type or confirm any key values below.'
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const buf = ev.target.result;
          const bytes = new Uint8Array(buf);
          let text = '';
          for (let i = 0; i < Math.min(bytes.length, 350000); i++) {
            const c = bytes[i];
            if ((c >= 32 && c <= 126) || c === 10 || c === 13) text += String.fromCharCode(c);
          }

          const lower = text.toLowerCase();
          const detectedConditions = [];
          const findings = [];

          if (/\bdiabetes\b|\bhba1c\b|\bhyperglycemia\b/.test(lower)) detectedConditions.push('Diabetes');
          if (/\bhypertension\b|\bhigh blood pressure\b/.test(lower)) detectedConditions.push('Hypertension');
          if (/\bthyroid\b|\bhypothyroid\b|\bhyperthyroid\b|\btsh\b/.test(lower)) detectedConditions.push('Thyroid Disorder');
          if (/\bpcos\b|\bpolycystic\b/.test(lower)) detectedConditions.push('PCOS');
          if (/\banemia\b|\banaemia\b/.test(lower)) detectedConditions.push('Anemia');
          if (/\bcholesterol\b|\bdyslipidemia\b/.test(lower)) detectedConditions.push('High Cholesterol');

          const patterns = [
            { label: 'HbA1c', re: /hba1c[^0-9]{0,16}(\d+(?:\.\d+)?)\s*%?/i, unit: '%' },
            { label: 'Fasting Glucose', re: /(?:fasting\s*(?:blood\s*)?(?:glucose|sugar)|fbs)[^0-9]{0,16}(\d+(?:\.\d+)?)/i, unit: 'mg/dL' },
            { label: 'TSH', re: /\btsh\b[^0-9]{0,16}(\d+(?:\.\d+)?)/i, unit: 'mIU/L' },
            { label: 'Hemoglobin', re: /(?:hemoglobin|haemoglobin|\bhb\b)[^0-9]{0,16}(\d+(?:\.\d+)?)/i, unit: 'g/dL' },
            { label: 'Blood Pressure', re: /(?:bp|blood pressure)[^0-9]{0,16}(\d{2,3}\s*\/\s*\d{2,3})/i, unit: 'mmHg' },
            { label: 'Vitamin D', re: /vitamin\s*d[^0-9]{0,16}(\d+(?:\.\d+)?)/i, unit: 'ng/mL' }
          ];

          patterns.forEach((p) => {
            const m = text.match(p.re);
            if (m && m[1]) findings.push(`${p.label}: ${m[1]} ${p.unit}`.trim());
          });

          const readableTextFound = detectedConditions.length > 0 || findings.length > 0;
          resolve({
            fileName: file.name,
            fileType: file.type || 'application/pdf',
            readableTextFound,
            extractedConditions: [...new Set(detectedConditions)],
            extractedFindings: findings,
            note: readableTextFound
              ? 'We found readable text in this file. Please review and confirm these extracted details before saving.'
              : 'This PDF appears scanned or compressed so text could not be read automatically in the browser. Please enter any relevant summary below.'
          });
        } catch (err) {
          resolve({
            fileName: file.name,
            readableTextFound: false,
            extractedConditions: [],
            extractedFindings: [],
            note: 'Could not read text from this file automatically. Please enter key details manually.'
          });
        }
      };
      reader.readAsArrayBuffer(file);
    });
  }

  /**
   * Generates a real, downloadable binary PDF report in pure JS (no external library needed).
   */
  function downloadHealthReportPDF(profile, logs, rangeLabel) {
    const safeText = (str) =>
      String(str || '')
        .replace(/[^\x20-\x7E]/g, '-')
        .replace(/\\/g, '\\\\')
        .replace(/\(/g, '\\(')
        .replace(/\)/g, '\\)');

    const lines = [
      'BODYVERSE - PERSONAL WELLNESS & PROGRESS REPORT',
      `Name: ${profile?.name || 'User'} | Age: ${profile?.age || '--'} | Goal: ${profile?.fitnessGoal || '--'}`,
      `Report Period: ${rangeLabel} | Generated: ${new Date().toISOString().slice(0, 10)}`,
      '------------------------------------------------------------------------',
      'Note: Nutrition & lifestyle figures are habit-based estimates, not clinical diagnoses.',
      ''
    ];

    const analysis = analyzeProgressPeriod(logs, profile);
    if (analysis.hasData) {
      lines.push('PROGRESS HIGHLIGHTS:');
      analysis.improved.forEach((t) => lines.push(`+ Improved: ${t}`));
      analysis.decreased.forEach((t) => lines.push(`- Decreased: ${t}`));
      analysis.attention.forEach((t) => lines.push(`! Attention: ${t}`));
      lines.push(`Next Focus: ${analysis.nextFocus}`);
      lines.push('');
    }

    lines.push('DAILY LOG SUMMARY:');
    logs.slice(0, 22).forEach((l) => {
      const nut = getResolvedNutrition(l, profile);
      const sleepEst = estimateSleepQuality(l.sleep?.hours, l.sleep?.consistency, l.mental?.screenTimeHours);
      lines.push(
        `${l.date} | Food: ${nut.totalCalories}kcal (${nut.totalProtein}g P, ${nut.totalCarbs}g C, ${nut.totalFats}g F) | Water: ${l.hydration?.waterLiters}L | Steps: ${l.activity?.steps} | Sleep: ${l.sleep?.hours}h (${sleepEst.label}) | Screens: ${l.mental?.screenTimeHours}h`
      );
    });

    // Build minimal valid single-page PDF with Helvetica font
    let streamContent = 'BT\n/F1 10 Tf\n40 760 Td\n14 TL\n';
    lines.slice(0, 46).forEach((line, idx) => {
      const clipped = safeText(line.slice(0, 96));
      if (idx === 0) streamContent += `(${clipped}) Tj\n`;
      else streamContent += `T* (${clipped}) Tj\n`;
    });
    streamContent += 'ET';

    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
      `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
      '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n'
    ];

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    objects.forEach((obj) => {
      offsets.push(pdf.length);
      pdf += obj;
    });
    const xrefPos = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objects.length; i++) {
      pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

    const blob = new Blob([pdf], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BODYVERSE-Health-Report-${new Date().toISOString().slice(0, 10)}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return {
    getResolvedNutrition,
    estimateSleepQuality,
    scoreDayPillars,
    classifyState,
    generateFiveCategoryRecommendations,
    analyzeBodySystems,
    analyzeProgressPeriod,
    predictFutureTrends,
    analyzeMedicalReportFile,
    downloadHealthReportPDF
  };
})();
