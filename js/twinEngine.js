/**
 * BODYVERSE - Plain-English Lifestyle & Body Analysis Engine
 * Automatically calculates nutrition from logged meals and translates daily habits
 * into clear, friendly insights across all 6 body systems.
 */

window.BodyverseEngine = (function () {
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function qualityToScore(quality) {
    const map = { Excellent: 96, Good: 82, Fair: 60, Poor: 35 };
    return map[quality] ?? 65;
  }

  function balanceToScore(balance) {
    const map = { Balanced: 94, 'Moderately Balanced': 72, Unbalanced: 40, 'Not Logged Yet': 55 };
    return map[balance] ?? 68;
  }

  function consistencyToScore(consistency) {
    const map = { Consistent: 94, Moderate: 72, Irregular: 40 };
    return map[consistency] ?? 65;
  }

  /**
   * Computes nutrition summary automatically from the user's logged food items.
   */
  function getNutritionSummary(log, profile) {
    const meals = log?.nutrition?.meals;
    if (Array.isArray(meals) && window.BodyverseFoodDB) {
      return window.BodyverseFoodDB.calculateMealTotals(meals, profile);
    }
    const legacy = log?.nutrition?.legacySummary || log?.nutrition || {};
    return {
      items: [],
      calories: 0,
      protein: legacy.proteinGrams || 60,
      carbs: 180,
      fats: 45,
      fiber: 14,
      plantServings: 1,
      heavyItems: 0,
      proteinTarget: Math.max(50, Math.round(((profile && profile.weightKg) || 70) * 0.95)),
      distinctMealTypes: legacy.mealsCount || 3,
      balanceStatus: legacy.balanceStatus || 'Moderately Balanced',
      foodQuality: legacy.foodQuality || 'Good',
      nutritionSummary: 'Log the foods you ate today to automatically estimate calories, protein, carbs, and fats.'
    };
  }

  function scoreDayPillars(log, profile) {
    if (!log) {
      return { hydration: 0, nutrition: 0, activity: 0, sleep: 0, mental: 0, overall: 0, nutritionCalc: null };
    }

    const waterTarget = log.hydration?.targetLiters || profile?.waterTargetLiters || 2.5;
    const stepTarget = profile?.stepTarget || 8000;
    const sleepTarget = profile?.sleepTargetHours || 7.5;

    // 1. Hydration
    const waterRatio = (log.hydration?.waterLiters || 0) / Math.max(1, waterTarget);
    const hydration = clamp(Math.round(waterRatio * 100), 10, 100);

    // 2. Smart Nutrition (calculated automatically from logged meals!)
    const nutCalc = getNutritionSummary(log, profile);
    const proteinRatio = clamp((nutCalc.protein / Math.max(40, nutCalc.proteinTarget)) * 100, 20, 100);
    const fiberBonus = clamp((nutCalc.fiber / 22) * 100, 20, 100);
    const nutrition =
      nutCalc.items.length === 0 && !log.nutrition?.legacySummary
        ? 55
        : clamp(
            Math.round(
              balanceToScore(nutCalc.balanceStatus) * 0.4 +
                qualityToScore(nutCalc.foodQuality) * 0.25 +
                proteinRatio * 0.2 +
                fiberBonus * 0.15
            ),
            20,
            100
          );

    // 3. Physical Activity
    const stepScore = clamp(((log.activity?.steps || 0) / stepTarget) * 100, 10, 100);
    const exScore = clamp(((log.activity?.exerciseMinutes || 0) / 35) * 100, 15, 100);
    const sedentaryPenalty = Math.max(0, ((log.activity?.sedentaryHours || 7) - 6.5) * 7.5);
    const activity = clamp(Math.round(stepScore * 0.48 + exScore * 0.52 - sedentaryPenalty * 0.35), 15, 100);

    // 4. Sleep
    const sleepRatio = clamp(((log.sleep?.hours || 6) / sleepTarget) * 100, 20, 105);
    const sleep = clamp(
      Math.round(
        sleepRatio * 0.52 +
          qualityToScore(log.sleep?.quality) * 0.28 +
          consistencyToScore(log.sleep?.consistency) * 0.2
      ),
      15,
      100
    );

    // 5. Mental & Stress
    const stressRaw = log.mental?.stressLevel ?? 5;
    const stressCalmScore = clamp(110 - stressRaw * 10, 15, 100);
    const focusScore = clamp((log.mental?.mentalFocus ?? 6) * 10, 15, 100);
    const screenPenalty = Math.max(0, ((log.mental?.screenTimeHours ?? 6) - 6) * 6);
    const mental = clamp(Math.round(stressCalmScore * 0.5 + focusScore * 0.5 - screenPenalty * 0.4), 15, 100);

    const overall = Math.round((hydration + nutrition + activity + sleep + mental) / 5);

    return { hydration, nutrition, activity, sleep, mental, overall, nutritionCalc: nutCalc };
  }

  function classifyState(score) {
    if (score >= 76) {
      return {
        label: 'Doing Great',
        tone: 'positive',
        badgeClass: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30',
        dotColor: '#10b981'
      };
    }
    if (score >= 58) {
      return {
        label: 'Okay — Room to Improve',
        tone: 'moderate',
        badgeClass: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/30',
        dotColor: '#22d3ee'
      };
    }
    return {
      label: 'Needs Some Care',
      tone: 'attention',
      badgeClass: 'text-amber-300 bg-amber-500/15 border-amber-400/30',
      dotColor: '#f59e0b'
    };
  }

  function analyzeBodySystems(log, profile, recentLogs) {
    const pillars = scoreDayPillars(log, profile);
    const nut = pillars.nutritionCalc || getNutritionSummary(log, profile);
    const waterTarget = log?.hydration?.targetLiters || profile?.waterTargetLiters || 2.5;
    const stepTarget = profile?.stepTarget || 8000;
    const sleepTarget = profile?.sleepTargetHours || 7.5;

    const water = log?.hydration?.waterLiters ?? 0;
    const steps = log?.activity?.steps ?? 0;
    const exMin = log?.activity?.exerciseMinutes ?? 0;
    const sitting = log?.activity?.sedentaryHours ?? 0;
    const sleepHrs = log?.sleep?.hours ?? 0;
    const stress = log?.mental?.stressLevel ?? 5;
    const screenHrs = log?.mental?.screenTimeHours ?? 6;
    const protein = nut.protein;
    const balance = nut.balanceStatus;

    const systemScores = {
      cardiovascular: clamp(Math.round(pillars.activity * 0.42 + pillars.sleep * 0.23 + pillars.hydration * 0.18 + pillars.mental * 0.17), 15, 100),
      respiratory: clamp(Math.round(pillars.activity * 0.5 + pillars.mental * 0.25 + pillars.sleep * 0.15 + pillars.hydration * 0.1), 15, 100),
      muscular: clamp(Math.round(pillars.activity * 0.35 + pillars.nutrition * 0.3 + pillars.sleep * 0.25 + pillars.hydration * 0.1), 15, 100),
      skeletal: clamp(Math.round(pillars.activity * 0.45 + pillars.nutrition * 0.3 + pillars.hydration * 0.15 + pillars.sleep * 0.1), 15, 100),
      digestive: clamp(Math.round(pillars.nutrition * 0.48 + pillars.hydration * 0.32 + pillars.mental * 0.2), 15, 100),
      nervous: clamp(Math.round(pillars.sleep * 0.45 + pillars.mental * 0.35 + pillars.hydration * 0.1 + pillars.activity * 0.1), 15, 100)
    };

    const insights = {
      nervous: {
        score: systemScores.nervous,
        state: classifyState(systemScores.nervous),
        possibleResponses: [
          sleepHrs < 6.5
            ? `Getting ${sleepHrs} hours of sleep (under ${sleepTarget} hrs) can leave your brain feeling tired and make it harder to concentrate.`
            : `${sleepHrs} hours of sleep helps refresh your brain, steady your mood, and support clear focus.`,
          screenHrs >= 8
            ? `${screenHrs} hours on screens alongside stress (${stress}/10) can keep your mind overstimulated.`
            : `Balanced screen time (${screenHrs} hrs) helps your brain unwind more easily.`
        ],
        userInsight:
          `Based on ${sleepHrs} hrs of sleep, stress ${stress}/10, and ${screenHrs} hrs of screen time, your brain and nerves are ${classifyState(systemScores.nervous).label.toLowerCase()}.`,
        recommendations: [
          sleepHrs < sleepTarget ? `Try going to bed 30 minutes earlier tonight to move closer to ${sleepTarget} hrs.` : 'Keep protecting your steady sleep and wake routine.',
          screenHrs >= 7.5 || stress >= 7 ? 'Take a 15-minute screen break and do slow breathing before bed.' : 'Keep taking short mental breaks during busy work.'
        ]
      },
      respiratory: {
        score: systemScores.respiratory,
        state: classifyState(systemScores.respiratory),
        possibleResponses: [
          exMin >= 25
            ? `${exMin} minutes of ${log?.activity?.exerciseType || 'movement'} exercises your lungs and helps your body take in oxygen more smoothly.`
            : `Light movement today (${exMin} min of exercise) gives your lungs less of a daily workout.`,
          stress >= 7
            ? `Higher stress (${stress}/10) often causes quicker, shallower breathing without us noticing.`
            : `Calm stress levels (${stress}/10) support relaxed, natural breathing.`
        ],
        userInsight:
          `Your lungs and breathing are influenced today by ${exMin} min of exercise, ${steps.toLocaleString()} steps, and stress ${stress}/10.`,
        recommendations: [
          exMin < 25 ? 'Try a 20-minute brisk walk or light cycling to get your lungs working gently.' : 'Great movement today — take a few slow deep breaths afterward to cool down.',
          stress >= 7 ? 'Practice 4 or 5 slow belly breaths between tasks to release tension.' : 'Stand tall now and then so your chest can expand comfortably.'
        ]
      },
      cardiovascular: {
        score: systemScores.cardiovascular,
        state: classifyState(systemScores.cardiovascular),
        possibleResponses: [
          steps >= stepTarget
            ? `Walking ${steps.toLocaleString()} steps and staying active helps keep your heart strong and blood flowing smoothly.`
            : `Walking ${steps.toLocaleString()} steps (goal: ${stepTarget.toLocaleString()}) means your heart gets less daily movement stimulus today.`,
          sitting >= 8.5
            ? `Sitting for ${sitting} hours slows down blood flow in your legs and can leave you feeling sluggish.`
            : `Keeping sitting time around ${sitting} hrs helps maintain steady circulation.`,
          water < waterTarget * 0.8
            ? `Drinking ${water} L of water (target: ${waterTarget} L) leaves less fluid to keep blood flowing effortlessly.`
            : `Drinking ${water} L of water supports healthy blood flow.`
        ],
        userInsight:
          `Your heart and blood flow are shaped today by ${steps.toLocaleString()} steps, ${sitting} hrs sitting, and ${water} L of water.`,
        recommendations: [
          sitting >= 8 ? 'Stand up and walk for 3–5 minutes every hour to get your blood moving.' : 'Keep breaking up sitting time with short walks.',
          steps < stepTarget ? `A quick ${Math.max(10, Math.round((stepTarget - steps) / 100))}-minute evening walk will help hit your step goal.` : 'Keep up your consistent daily movement.'
        ]
      },
      digestive: {
        score: systemScores.digestive,
        state: classifyState(systemScores.digestive),
        possibleResponses: [
          balance === 'Balanced'
            ? `Your meals today (~${nut.calories} kcal, ${nut.fiber}g fiber) provide steady energy and help digestion feel comfortable.`
            : nut.items.length === 0
            ? 'No meals logged yet today — add what you ate so we can estimate how your food fuels your stomach and body.'
            : `Your meals today (${balance.toLowerCase()}) may cause uneven energy or slower digestion if vegetables, fiber, or water are low.`,
          water < waterTarget * 0.8
            ? `Drinking ${water} L of water (under your ${waterTarget} L goal) can make digestion feel slower.`
            : `${water} L of water helps your stomach break down food and absorb nutrients smoothly.`
        ],
        userInsight:
          nut.items.length > 0
            ? `From your logged meals (${nut.calories} kcal, ${nut.protein}g protein, ${nut.carbs}g carbs) and ${water} L water, your digestion is ${classifyState(systemScores.digestive).label.toLowerCase()}.`
            : `Log your meals and water today to see how your food choices affect your digestion.`,
        recommendations: [
          water < waterTarget * 0.85 ? `Drink about ${(waterTarget - water).toFixed(1)} L more water across the rest of the day.` : 'Keep sipping water steadily between meals.',
          nut.plantServings < 2 ? 'Add a bowl of vegetables, dal, sambar, or fresh fruit to boost natural fiber.' : 'A relaxed 10-minute walk after dinner helps digestion.'
        ]
      },
      muscular: {
        score: systemScores.muscular,
        state: classifyState(systemScores.muscular),
        possibleResponses: [
          protein >= nut.proteinTarget * 0.85
            ? `Your meals supplied about ${protein}g of protein today, giving your muscles good building blocks for strength and repair.`
            : `Estimated protein from today's meals is ~${protein}g (reference ~${nut.proteinTarget}g), which may leave recovering muscles slightly under-fueled.`,
          sleepHrs < sleepTarget - 0.8
            ? `${sleepHrs} hours of sleep gives muscles less overnight repair time, which can make soreness linger.`
            : `${sleepHrs} hours of sleep helps muscles recover and feel ready for tomorrow.`
        ],
        userInsight:
          `Your muscles respond to ${exMin} min of exercise, ~${protein}g estimated protein from food, and ${sleepHrs} hrs of sleep.`,
        recommendations: [
          protein < nut.proteinTarget * 0.8 ? 'Add a protein-rich everyday food like dal, curd, paneer, eggs, chicken, fish, or nuts.' : 'Great protein balance from your meals today.',
          sitting >= 8 ? 'Do a quick 2-minute stretch for your back, shoulders, and legs after sitting.' : 'Keep pairing active days with good sleep.'
        ]
      },
      skeletal: {
        score: systemScores.skeletal,
        state: classifyState(systemScores.skeletal),
        possibleResponses: [
          steps >= 7000
            ? `Walking ${steps.toLocaleString()} steps gives your bones and joints healthy daily movement to stay strong.`
            : `Lower step count (${steps.toLocaleString()}) and ${sitting} hrs of sitting give your bones and joints less natural movement.`,
          water >= waterTarget * 0.8
            ? 'Good hydration helps keep your joints comfortable and cushioned.'
            : 'Drinking more water and moving periodically helps ease joint stiffness.'
        ],
        userInsight:
          `Your bones and joints reflect ${steps.toLocaleString()} daily steps, ${sitting} hrs seated time, and today's food nutrients.`,
        recommendations: [
          sitting >= 8 ? 'Change posture or stand up every hour to take pressure off your lower back and neck.' : 'Keep getting daily walking or weight-bearing movement.',
          'Include foods like curd, milk, leafy greens, nuts, or dal to nourish bones naturally.'
        ]
      }
    };

    return { pillars, nutrition: nut, systemScores, insights };
  }

  function computeAveragePillars(logs, profile) {
    if (!logs || logs.length === 0) {
      return { hydration: 0, nutrition: 0, activity: 0, sleep: 0, mental: 0, overall: 0 };
    }
    const totals = logs.reduce(
      (acc, l) => {
        const p = scoreDayPillars(l, profile);
        acc.hydration += p.hydration;
        acc.nutrition += p.nutrition;
        acc.activity += p.activity;
        acc.sleep += p.sleep;
        acc.mental += p.mental;
        acc.overall += p.overall;
        return acc;
      },
      { hydration: 0, nutrition: 0, activity: 0, sleep: 0, mental: 0, overall: 0 }
    );
    const n = logs.length;
    return {
      hydration: Math.round(totals.hydration / n),
      nutrition: Math.round(totals.nutrition / n),
      activity: Math.round(totals.activity / n),
      sleep: Math.round(totals.sleep / n),
      mental: Math.round(totals.mental / n),
      overall: Math.round(totals.overall / n)
    };
  }

  function generateRecommendations(log, profile) {
    if (!log) return [];

    const recs = [];
    const nut = getNutritionSummary(log, profile);
    const waterTarget = log.hydration?.targetLiters || profile?.waterTargetLiters || 2.5;
    const water = log.hydration?.waterLiters ?? 0;
    const sleepTarget = profile?.sleepTargetHours || 7.5;
    const sleepHrs = log.sleep?.hours ?? 0;
    const steps = log.activity?.steps ?? 0;
    const stepTarget = profile?.stepTarget || 8000;
    const exMin = log.activity?.exerciseMinutes ?? 0;
    const sitting = log.activity?.sedentaryHours ?? 0;
    const stress = log.mental?.stressLevel ?? 5;
    const screenHrs = log.mental?.screenTimeHours ?? 6;

    if (water < waterTarget * 0.85) {
      const deficit = (waterTarget - water).toFixed(1);
      recs.push({
        id: 'rec-hydration',
        pillar: 'Water',
        priority: water < waterTarget * 0.65 ? 'Important' : 'Helpful Tip',
        title: 'Drink a Little More Water Today',
        triggerReason: `You logged ${water} L of water today, which is ${deficit} L short of your ${waterTarget} L goal.`,
        affectedSystems: ['digestive', 'cardiovascular', 'muscular'],
        internalContext: 'Your body needs steady water to digest food smoothly and keep blood flowing easily.',
        externalEffect: 'Helps reduce thirst, afternoon tiredness, and workout fatigue.',
        action: `Keep a bottle nearby and aim for ~${Math.min(0.5, Number(deficit)).toFixed(1)} L over the next couple of hours.`
      });
    }

    if (sleepHrs < sleepTarget - 0.6 || log.sleep?.consistency === 'Irregular') {
      recs.push({
        id: 'rec-sleep',
        pillar: 'Sleep',
        priority: sleepHrs < 6.0 ? 'Important' : 'Helpful Tip',
        title: 'Get More Restful, Steady Sleep',
        triggerReason: `You slept ${sleepHrs} hrs (goal: ${sleepTarget} hrs) with "${log.sleep?.consistency}" sleep timing.`,
        affectedSystems: ['nervous', 'muscular', 'cardiovascular'],
        internalContext: 'Short sleep gives your brain and muscles less overnight recovery time.',
        externalEffect: 'Helps you wake up fresher, focus better, and feel less sore.',
        action: 'Try winding down 30 minutes earlier tonight without bright phone screens.'
      });
    }

    if (sitting >= 8.0) {
      recs.push({
        id: 'rec-sitting',
        pillar: 'Sitting Breaks',
        priority: sitting >= 9.5 ? 'Important' : 'Helpful Tip',
        title: 'Take Short Standing & Walking Breaks',
        triggerReason: `You logged ${sitting} hours of sitting today.`,
        affectedSystems: ['muscular', 'skeletal', 'cardiovascular'],
        internalContext: 'Long sitting slows leg circulation and puts steady pressure on your back and joints.',
        externalEffect: 'Short breaks help prevent evening stiffness and keep your energy fresher.',
        action: 'Stand up and move for 3–5 minutes every hour of desk or study time.'
      });
    }

    if (steps < stepTarget * 0.8 || exMin < 20) {
      recs.push({
        id: 'rec-activity',
        pillar: 'Movement',
        priority: steps < stepTarget * 0.55 ? 'Important' : 'Helpful Tip',
        title: 'Add a Simple Walk or Activity',
        triggerReason: `You have ${steps.toLocaleString()} steps (goal: ${stepTarget.toLocaleString()}) and ${exMin} min of exercise today.`,
        affectedSystems: ['cardiovascular', 'respiratory', 'muscular', 'skeletal'],
        internalContext: 'Daily movement keeps your heart, lungs, muscles, and bones active and resilient.',
        externalEffect: 'Builds everyday stamina and lifts your mood.',
        action: 'Take a 15–20 minute brisk walk or stretch session today.'
      });
    }

    if (nut.items.length === 0) {
      recs.push({
        id: 'rec-log-meals',
        pillar: 'Food',
        priority: 'Helpful Tip',
        title: 'Log Today’s Meals for Smart Food Insights',
        triggerReason: 'No meals have been added for today yet.',
        affectedSystems: ['digestive', 'muscular', 'nervous'],
        internalContext: 'Your meals supply calories, protein, and carbs that fuel energy and recovery.',
        externalEffect: 'Helps you spot simple ways to balance your meals without counting macros yourself.',
        action: 'Open Daily Log and select the Indian or everyday foods you ate today.'
      });
    } else if (nut.balanceStatus === 'Unbalanced' || nut.protein < nut.proteinTarget * 0.78 || nut.plantServings < 2) {
      recs.push({
        id: 'rec-nutrition',
        pillar: 'Food & Nutrition',
        priority: nut.balanceStatus === 'Unbalanced' ? 'Important' : 'Helpful Tip',
        title: 'Round Out Your Meals with Protein & Greens',
        triggerReason: `From your logged foods (~${nut.calories} kcal, ~${nut.protein}g protein), your meals could use ${nut.protein < nut.proteinTarget * 0.78 ? 'a bit more protein' : 'more vegetables or fruit'}.`,
        affectedSystems: ['digestive', 'muscular', 'nervous'],
        internalContext: 'Balanced protein and fiber keep blood energy steady and support muscle repair.',
        externalEffect: 'Helps prevent afternoon energy dips and keeps digestion comfortable.',
        action: 'Pair your next meal with dal, curd, paneer, eggs, fish, chicken, or a bowl of vegetables or fruit.'
      });
    }

    if (stress >= 7 || screenHrs >= 8.5) {
      recs.push({
        id: 'rec-stress',
        pillar: 'Mind & Stress',
        priority: stress >= 8 ? 'Important' : 'Helpful Tip',
        title: 'Give Your Mind a Screen-Free Pause',
        triggerReason: `Stress is at ${stress}/10 with ${screenHrs} hours of screen time today.`,
        affectedSystems: ['nervous', 'cardiovascular', 'respiratory', 'digestive'],
        internalContext: 'Ongoing stress keeps your nerves tense and can affect breathing and digestion.',
        externalEffect: 'Brief pauses help clear mental fog and make sleeping easier.',
        action: 'Step away from screens for 10 minutes, stretch, or take slow deep breaths.'
      });
    }

    const pillars = scoreDayPillars(log, profile);
    if (pillars.overall >= 76) {
      recs.push({
        id: 'rec-maintain',
        pillar: 'Keep Going',
        priority: 'Great Job',
        title: 'Your Daily Habits Are Working Together Well',
        triggerReason: `Your water, food, movement, sleep, and stress habits are all in a healthy balance today.`,
        affectedSystems: ['cardiovascular', 'respiratory', 'muscular', 'skeletal', 'digestive', 'nervous'],
        internalContext: 'Balanced daily habits reinforce energy, recovery, and smooth digestion across all body systems.',
        externalEffect: 'Helps you build lasting stamina, steadier mood, and better sleep.',
        action: 'Keep repeating these simple daily habits consistently.'
      });
    }

    return recs;
  }

  function buildLiveImpactAnalysis(inputs, profile) {
    const waterTarget = profile?.waterTargetLiters || 2.5;
    const sleepHrs = Number(inputs.sleepHours ?? 7);
    const water = Number(inputs.waterLiters ?? 2);
    const steps = Number(inputs.steps ?? 7000);
    const sitting = Number(inputs.sedentaryHours ?? 7.5);
    const stress = Number(inputs.stressLevel ?? 5);
    const balance = inputs.balanceStatus || 'Moderately Balanced';

    const triggers = [];
    const affectedSet = new Set();
    const responses = [];
    const externals = [];
    const actions = [];

    if (sleepHrs < 6.5) {
      triggers.push(`Short sleep (${sleepHrs} hrs)`);
      ['nervous', 'muscular', 'cardiovascular'].forEach((s) => affectedSet.add(s));
      responses.push('Your brain gets less deep rest and your muscles have less time to recover overnight.');
      externals.push('Morning tiredness, lower focus, and heavier workout fatigue');
      actions.push('Aim for bedtime 30–45 minutes earlier tonight');
    }
    if (water < waterTarget * 0.8) {
      triggers.push(`Low water (${water} L vs ${waterTarget} L)`);
      ['digestive', 'cardiovascular', 'muscular'].forEach((s) => affectedSet.add(s));
      responses.push('Less water leaves your stomach and blood flow slightly under-hydrated.');
      externals.push('Thirst, lower exercise comfort, and afternoon sluggishness');
      actions.push(`Drink ~${(waterTarget - water).toFixed(1)} L more water steadily today`);
    }
    if (sitting >= 8.5) {
      triggers.push(`Long sitting (${sitting} hrs)`);
      ['muscular', 'skeletal', 'cardiovascular'].forEach((s) => affectedSet.add(s));
      responses.push('Staying seated slows blood flow in your legs and puts pressure on your back and joints.');
      externals.push('Stiff back or shoulders and low afternoon energy');
      actions.push('Stand and walk 3–5 minutes every hour');
    }
    if (balance === 'Unbalanced') {
      triggers.push('Unbalanced meals');
      ['digestive', 'muscular', 'nervous'].forEach((s) => affectedSet.add(s));
      responses.push('Uneven food fuel can cause energy swings and give muscles less protein to recover.');
      externals.push('Afternoon energy crashes and slower recovery');
      actions.push('Include dal, veggies, curd, paneer, eggs, or fruit in your next meal');
    }
    if (stress >= 7) {
      triggers.push(`High stress (${stress}/10)`);
      ['nervous', 'respiratory', 'cardiovascular', 'digestive'].forEach((s) => affectedSet.add(s));
      responses.push('High stress keeps your nerves alert, makes breathing shallower, and can upset digestion.');
      externals.push('Mental fatigue, tight shoulders, and trouble unwinding');
      actions.push('Take a 10-minute screen-free walk or slow breathing break');
    }
    if (steps >= 8000 && sleepHrs >= 7 && water >= waterTarget * 0.85) {
      triggers.push(`Active movement (${steps.toLocaleString()} steps) + good sleep & water`);
      ['cardiovascular', 'respiratory', 'muscular', 'skeletal', 'nervous'].forEach((s) => affectedSet.add(s));
      responses.push('Movement, water, and rest work together to boost oxygen flow, energy, and recovery.');
      externals.push('Steadier daytime stamina, clearer focus, and better mood');
      actions.push('Keep repeating this balanced routine!');
    }

    if (triggers.length === 0) {
      triggers.push(`Steady day (${steps.toLocaleString()} steps, ${sleepHrs} hrs sleep, ${water} L water)`);
      ['cardiovascular', 'muscular', 'digestive', 'nervous'].forEach((s) => affectedSet.add(s));
      responses.push('Your daily habits are keeping your body systems on a steady baseline.');
      externals.push('Comfortable everyday energy with room to boost stamina through small upgrades');
      actions.push('Aim for 8,000 steps and steady water sips');
    }

    return {
      title: 'How Your Current Habits Affect Your Body',
      severity: triggers.some((t) => t.includes('Short') || t.includes('Low') || t.includes('Long') || t.includes('High') || t.includes('Unbalanced'))
        ? 'caution'
        : 'positive',
      lifestyleActivity: triggers.join(' • '),
      affectedSystems: Array.from(affectedSet),
      internalResponse: responses.join(' '),
      externalEffects: externals,
      recommendation: actions.join(' • ')
    };
  }

  function analyzeExternalDomains(dailyLogs, externalLogs, profile) {
    const recent = (dailyLogs || []).slice(0, 7);
    const avg = computeAveragePillars(recent, profile);
    const latestMeasured = (externalLogs || []).find((e) => e.entryType === 'measured');
    const latestExternal = (externalLogs || [])[0];

    const avgSteps = recent.length
      ? Math.round(recent.reduce((s, l) => s + (l.activity?.steps || 0), 0) / recent.length)
      : 0;
    const avgSleep = recent.length
      ? (recent.reduce((s, l) => s + (l.sleep?.hours || 0), 0) / recent.length).toFixed(1)
      : '0.0';
    const avgEx = recent.length
      ? Math.round(recent.reduce((s, l) => s + (l.activity?.exerciseMinutes || 0), 0) / recent.length)
      : 0;

    return [
      {
        id: 'endurance',
        title: 'Stamina & Daily Energy',
        indicatorScore: Math.round(avg.activity * 0.65 + avg.hydration * 0.2 + avg.sleep * 0.15),
        dataType: 'Estimated from Habits',
        driverSummary: `7-day avg: ${avgSteps.toLocaleString()} steps/day & ${avgEx} min exercise/day`,
        internalLink: 'Heart & lungs adapting to regular movement',
        possibleExternalChange:
          avg.activity >= 72
            ? 'Regular walking and exercise help you climb stairs and stay active with less breathlessness.'
            : 'Lighter movement keeps stamina steady; adding short daily walks gradually builds energy.',
        measuredNote: latestExternal?.enduranceRating
          ? `Your own rating: ${latestExternal.enduranceRating}/10 (${latestExternal.date})`
          : 'You have not rated your stamina yet.'
      },
      {
        id: 'strength-recovery',
        title: 'Muscle Recovery & Strength Feel',
        indicatorScore: Math.round(avg.nutrition * 0.4 + avg.sleep * 0.35 + avg.activity * 0.25),
        dataType: 'Estimated from Habits',
        driverSummary: `Food support ${avg.nutrition}/100 • Sleep support ${avg.sleep}/100`,
        internalLink: 'Protein from meals + overnight muscle repair during sleep',
        possibleExternalChange:
          avg.nutrition >= 70 && avg.sleep >= 70
            ? 'Good food and sleep help muscles bounce back smoothly after exercise.'
            : 'Short sleep or low protein meals can make soreness linger a bit longer.',
        measuredNote: latestExternal?.strengthFeel
          ? `Your note: "${latestExternal.strengthFeel}"`
          : 'Add a quick note below about how your muscles feel.'
      },
      {
        id: 'energy-performance',
        title: 'Alertness & Daytime Focus',
        indicatorScore: Math.round(avg.sleep * 0.35 + avg.hydration * 0.25 + avg.mental * 0.25 + avg.nutrition * 0.15),
        dataType: 'Estimated from Habits',
        driverSummary: `Water ${avg.hydration}/100 • Stress & screen balance ${avg.mental}/100`,
        internalLink: 'Well-rested brain + steady food energy + hydration',
        possibleExternalChange:
          avg.sleep >= 70 && avg.hydration >= 70
            ? 'Steadier sleep and water help prevent mid-afternoon sluggishness.'
            : 'Low water, high stress, or short sleep often show up as afternoon tiredness.',
        measuredNote: latestExternal?.energyRating
          ? `Your energy rating: ${latestExternal.energyRating}/10 (${latestExternal.date})`
          : 'No energy rating logged yet.'
      },
      {
        id: 'body-composition',
        title: 'Weight & Body Measurements',
        indicatorScore: Math.round(avg.nutrition * 0.45 + avg.activity * 0.4 + avg.sleep * 0.15),
        dataType: latestMeasured ? 'Actual Measured Data' : 'Estimated Context',
        driverSummary: `Profile weight: ${profile?.weightKg || '--'} kg`,
        internalLink: 'Daily food balance + movement + sleep consistency',
        possibleExternalChange:
          'Healthy physical changes happen gradually over weeks—steady everyday habits matter far more than a single day.',
        measuredNote: latestMeasured
          ? `Measured (${latestMeasured.date}): ${latestMeasured.weightKg} kg${latestMeasured.waistCm ? `, Waist ${latestMeasured.waistCm} cm` : ''}${latestMeasured.restingHrBpm ? `, Resting HR ${latestMeasured.restingHrBpm} bpm` : ''}`
          : 'Log your actual scale weight or waist measurement below to track real progress.'
      },
      {
        id: 'sleep-recovery-pattern',
        title: 'Sleep & Waking Freshness',
        indicatorScore: avg.sleep,
        dataType: 'Your Sleep Pattern',
        driverSummary: `7-day avg sleep: ${avgSleep} hrs/night`,
        internalLink: 'Brain rest & calm overnight heart rhythm',
        possibleExternalChange:
          Number(avgSleep) >= 7
            ? 'Consistent sleep helps you wake up refreshed and handle daily stress calmly.'
            : 'Short nights often show up as morning grogginess and lower patience.',
        measuredNote: latestExternal?.sleepRecoveryNotes
          ? `Note: "${latestExternal.sleepRecoveryNotes}"`
          : 'No sleep note logged yet.'
      }
    ];
  }

  return {
    getNutritionSummary,
    scoreDayPillars,
    classifyState,
    analyzeBodySystems,
    computeAveragePillars,
    generateRecommendations,
    buildLiveImpactAnalysis,
    analyzeExternalDomains
  };
})();
