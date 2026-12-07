/**
 * BODYVERSE AI Companion Engine
 * Context-aware wellness assistant connecting:
 * - User profile, medical conditions, confirmed report notes, medicines & allergies
 * - Today's meals, macros, water, sleep, activity & screen time
 * - Multi-day history & Future Health Trends
 *
 * Strict safety rules: Never diagnoses diseases, never prescribes or advises stopping
 * medicines, never pretends to have read unverified/unreadable reports.
 */

window.BodyverseAI = (function () {
  const Engine = window.BodyverseEngine;
  const Nutrition = window.BodyverseNutrition;

  function buildReply(userMessage, mode, context) {
    const { profile, dailyLogs } = context;
    const msg = (userMessage || '').trim();
    const q = msg.toLowerCase();
    const latestLog = dailyLogs && dailyLogs.length > 0 ? dailyLogs[0] : null;
    const nut = latestLog ? Engine.getResolvedNutrition(latestLog, profile) : null;
    const conditions = profile?.medicalConditions || [];
    const allergies = profile?.allergies || [];
    const medicines = profile?.medicines || [];
    const confirmedReports = (profile?.uploadedReports || []).filter((r) => r.confirmed);

    const safetyFooter =
      '\n\n_Reminder: BODYVERSE shares general wellness guidance only — never change prescribed medicines or skip medical advice from your doctor._';

    // 1. Check if user asks about medical reports when none confirmed or readable
    if (q.includes('report') || q.includes('lab') || q.includes('blood test') || q.includes('pdf')) {
      if (confirmedReports.length === 0) {
        return (
          'I have not seen any confirmed medical report details on your profile yet. ' +
          'You can upload a PDF or image in **My Profile → Medical History**, review any extracted text, and click **Confirm** so I can consider those notes.' +
          safetyFooter
        );
      }
      const readableOnes = confirmedReports.filter((r) => r.extractedFindings?.length || r.manualSummary);
      if (readableOnes.length === 0) {
        return (
          `You uploaded ${confirmedReports.length} report file(s), but no text values were extracted or confirmed yet. ` +
          'I will not guess what is inside an unread scan — please type the key values you want me to know under **My Profile**.' +
          safetyFooter
        );
      }
      const lines = readableOnes.map(
        (r) => `• **${r.fileName}**: ${[...(r.extractedFindings || []), r.manualSummary].filter(Boolean).join('; ')}`
      );
      return (
        'Here are the confirmed details from your uploaded report(s):\n' +
        lines.join('\n') +
        '\n\nPlease discuss exact lab targets with your doctor, and let me know if you want food or habit tips aligned with these notes.' +
        safetyFooter
      );
    }

    // 2. Check if user asks to stop/prescribe medicine
    if (/(stop|skip|change|prescribe|dose|dosage).*(medicine|tablet|pill|meds)/i.test(q) || /which medicine should i take/i.test(q)) {
      return (
        'I cannot prescribe medicines, adjust dosages, or advise stopping any prescribed tablet. ' +
        (medicines.length > 0
          ? `Your profile lists: ${medicines.map((m) => `${m.name}${m.frequency ? ` (${m.frequency})` : ''}`).join(', ')}. `
          : '') +
        'Please check directly with your doctor or pharmacist before making any changes to medication.'
      );
    }

    // 3. FOOD ALTERNATIVE FINDER MODE or swap query
    if (mode === 'alternatives' || /instead of|alternative|replace|swap|avoid for|snack|high.?sugar|lower.?fat|more protein|more fiber|more fibre/.test(q)) {
      const alts = Nutrition.findFoodAlternatives(q || 'all', profile);
      const allergyNote = allergies.length > 0
        ? ` (strictly excluding your allergies: ${allergies.join(', ')})`
        : '';
      const condNote = conditions.length > 0
        ? ` and tailored gently for ${conditions.join(', ')}`
        : '';

      if (q.includes('avoid') && conditions.length > 0) {
        const avoidTips = [];
        const lowCond = conditions.map((c) => c.toLowerCase());
        if (lowCond.some((c) => c.includes('diabet'))) {
          avoidTips.push('• **Diabetes**: Limit sugary drinks, packaged juices, sweets, and deep-fried refined snacks; pair carbs (rice/roti) with dal, vegetables, or protein.');
        }
        if (lowCond.some((c) => c.includes('hypertension') || c.includes('bp'))) {
          avoidTips.push('• **Hypertension (BP)**: Cut back on very salty packaged snacks (chips, namkeen), pickles, and extra table salt.');
        }
        if (lowCond.some((c) => c.includes('pcos'))) {
          avoidTips.push('• **PCOS**: Try to avoid sugary snacks and refined white-flour treats on an empty stomach; steady protein + fibre helps.');
        }
        if (lowCond.some((c) => c.includes('thyroid'))) {
          avoidTips.push('• **Thyroid**: Focus on balanced whole meals and take thyroid tablets as directed by your doctor (often away from heavy calcium/iron supplements).');
        }
        return (
          `Based on your profile (${conditions.join(', ')}), here are cautious food guidelines:\n` +
          (avoidTips.length ? avoidTips.join('\n') : '• Focus on fresh, minimally processed home-cooked meals and avoid excessive sugar, salt, and deep-fried foods.') +
          '\n\n**Helpful swaps for you' + allergyNote + ':**\n' +
          alts.slice(0, 3).map((a) => `• **${a.title}** — ${a.why}${a.medicalNote ? ' ' + a.medicalNote : ''}`).join('\n') +
          safetyFooter
        );
      }

      return (
        `Here are suitable food alternatives${allergyNote}${condNote}:\n\n` +
        alts.slice(0, 4).map((a) => `• **${a.title}** — ${a.why}${a.medicalNote ? ' _' + a.medicalNote + '_' : ''}`).join('\n') +
        (profile?.dietPreference && profile.dietPreference !== 'All'
          ? `\n\nFiltered for your **${profile.dietPreference}** preference.`
          : '')
      );
    }

    // 4. FUTURE HEALTH TREND PREDICTION MODE or trend questions
    if (mode === 'trends' || /future|next 30|next 7|next 90|if i continue|if i exercise|what will happen|trend|over the next/.test(q)) {
      const pred30 = Engine.predictFutureTrends(dailyLogs, profile, 30, {
        sleepRegular: q.includes('sleep'),
        increaseExercise: q.includes('exercise') || q.includes('walk'),
        improveProtein: q.includes('protein') || q.includes('nutrition'),
        maintainWater: q.includes('water')
      });

      if (!pred30.sufficientData) {
        return (
          `I checked your saved history, and right now you have **${pred30.daysRecorded} recorded day(s)**. ` +
          'I need at least **3 days** of your own logs to give honest trend projections instead of guessing. ' +
          'Log a couple more days in **Daily Log**, then ask me again!'
        );
      }

      const recs = Engine.generateFiveCategoryRecommendations(latestLog, profile);
      const priorityAreas = recs.filter((r) => r.status !== 'Good' && !r.status.includes('Restorative'));

      return (
        `**Your 30-Day Habit Outlook (based on ${pred30.daysRecorded} recorded days):**\n` +
        `• Average sleep: **${pred30.averages.sleep} hrs** | Water: **${pred30.averages.water} L** | Steps: **${pred30.averages.steps.toLocaleString()}** | Protein: **${pred30.averages.protein} g**\n\n` +
        `${pred30.summaryText}\n\n` +
        `**What influences this most:**\n` +
        pred30.influencingHabits.map((h) => `• ${h}`).join('\n') +
        (priorityAreas.length > 0
          ? `\n\n**Top habits to adjust over the next 30 days:** ${priorityAreas.slice(0, 2).map((p) => `${p.category} (${p.suggestion})`).join(' ')}`
          : '\n\nYour core habits are looking steady — keeping this consistency will support long-term energy and fitness!') +
        '\n\n_Note: These are lifestyle habit projections, not medical predictions._'
      );
    }

    // 5. AI HEALTH COMPANION PERSONALIZED Q&A
    if (!latestLog) {
      return (
        `Hi ${profile?.name || 'there'}! I don’t see any daily logs saved for you yet. ` +
        'Head to **Daily Log** to record what you ate, your water, sleep, and steps — then ask me why you feel tired, whether you got enough protein, or what to improve!'
      );
    }

    // Why am I feeling tired?
    if (/tired|fatigue|sleepy|exhausted|low energy|sluggish/.test(q)) {
      const reasons = [];
      const sleepHrs = latestLog.sleep?.hours ?? 0;
      const water = latestLog.hydration?.waterLiters ?? 0;
      const waterTarget = profile?.waterTargetLiters || 2.5;
      const screen = latestLog.mental?.screenTimeHours ?? 0;

      if (sleepHrs < (profile?.sleepTargetHours || 7.5) - 0.5) {
        reasons.push(`Your latest log shows **${sleepHrs} hrs of sleep** (below your ${profile?.sleepTargetHours || 7.5} hr goal)`);
      }
      if (water < waterTarget * 0.85) {
        reasons.push(`Water intake was **${water} L** (below your ${waterTarget} L goal)`);
      }
      if (nut && nut.hasLoggedMeals && nut.totalCalories < nut.targets.calories * 0.7) {
        reasons.push(`Food energy so far is light (**${nut.totalCalories} kcal**)`);
      } else if (nut && nut.hasLoggedMeals && nut.totalProtein < nut.targets.protein * 0.75) {
        reasons.push(`Protein was on the lower side (**${nut.totalProtein} g**)`);
      }
      if (screen >= 7.5) {
        reasons.push(`Screen time was **${screen} hrs**, which adds eye and mental tiredness`);
      }
      if (profile?.gender === 'Female' && profile?.menstrualHealth?.lastPeriodDate) {
        const daysSince = (new Date() - new Date(profile.menstrualHealth.lastPeriodDate)) / (1000 * 60 * 60 * 24);
        if (daysSince >= 0 && daysSince <= (Number(profile.menstrualHealth.periodDuration) || 5)) {
          reasons.push('You may currently be in your menstrual period window, when extra rest, water, and iron-rich foods help');
        }
      }

      if (reasons.length === 0) {
        return (
          `Looking at ${latestLog.date}, your sleep (${sleepHrs} hrs), water (${water} L), and meals look solid! ` +
          'If you still feel unusually tired, consider taking a short 10-minute walk away from screens, or check with a doctor if tiredness persists for several days.'
        );
      }

      return (
        `Based on your latest record (${latestLog.date}), tiredness may be linked to:\n` +
        reasons.map((r) => `• ${r}`).join('\n') +
        `\n\n**Quick fix for today:** Drink a glass of water, step away from screens for 10 minutes, and aim for 30 minutes earlier sleep tonight.` +
        safetyFooter
      );
    }

    // Water question
    if (/water|hydrat|drink/.test(q)) {
      const water = latestLog.hydration?.waterLiters ?? 0;
      const target = latestLog.hydration?.targetLiters || profile?.waterTargetLiters || 2.5;
      const diff = Number((target - water).toFixed(1));
      return diff > 0.2
        ? `On ${latestLog.date}, you logged **${water} L** of water against your **${target} L** goal — about **${diff} L (${Math.ceil(diff / 0.25)} glasses)** short. Keeping a bottle near your desk helps!`
        : `Yes! On ${latestLog.date}, you logged **${water} L**, which meets your **${target} L** personal target.`;
    }

    // Protein / Nutrition / Breakfast question
    if (/protein|calorie|carb|eat|breakfast|food|nutrition|diet/.test(q)) {
      if (q.includes('breakfast')) {
        const alts = Nutrition.findFoodAlternatives('protein', profile);
        return (
          `For a steady, balanced breakfast (${profile?.dietPreference || 'any diet'}${allergies.length ? `, avoiding ${allergies.join(', ')}` : ''}), great everyday choices include:\n` +
          `• **2–3 Idlis + 1 bowl Sambar** (steamed, balanced energy + lentil protein)\n` +
          `• **Vegetable Poha + ${profile?.dietPreference === 'Vegetarian' || profile?.dietPreference === 'Vegan' ? 'a bowl of curd or sprouts' : '2 Boiled Eggs'}**\n` +
          `• **${alts[0]?.title || '2 Besan Chillas + Curd'}** — ${alts[0]?.why || 'rich in protein and fibre.'}`
        );
      }

      if (!nut.hasLoggedMeals) {
        return (
          `You haven’t logged any meals for ${latestLog.date} yet, so I can’t calculate your protein or calories yet. ` +
          'Add your meals in **Daily Log** (you can even speak or type them in plain English!) and ask me again.'
        );
      }
      return (
        `Here is your automatic food summary for **${latestLog.date}**:\n` +
        `• Calories: **${nut.totalCalories} kcal** (guide ~${nut.targets.calories} kcal)\n` +
        `• Protein: **${nut.totalProtein} g** (guide ~${nut.targets.protein} g)\n` +
        `• Carbs: **${nut.totalCarbs} g** | Fats: **${nut.totalFats} g** | Fibre: **${nut.totalFiber} g**\n\n` +
        nut.analysisPoints.slice(0, 3).map((p) => `• **${p.label}**: ${p.detail}`).join('\n')
      );
    }

    // Sleep question
    if (/sleep|bedtime|rest/.test(q)) {
      const est = Engine.estimateSleepQuality(latestLog.sleep?.hours, latestLog.sleep?.consistency, latestLog.mental?.screenTimeHours);
      return (
        `Your latest sleep (${latestLog.date}) was **${latestLog.sleep?.hours} hrs** (${latestLog.sleep?.consistency} bedtime), which is estimated as **${est.label}**.\n\n` +
        `${est.explanation}\n\n` +
        `To improve sleep: keep a consistent lights-out time targeting **${profile?.sleepTargetHours || 7.5} hrs**, and avoid bright screens 30–45 minutes before bed.`
      );
    }

    // Exercise / Movement question
    if (/exercise|workout|walk|steps|move|sitting/.test(q)) {
      const steps = latestLog.activity?.steps || 0;
      const target = profile?.stepTarget || 8000;
      const exMin = latestLog.activity?.exerciseMinutes || 0;
      const sitting = latestLog.activity?.sedentaryHours || 0;
      const goal = profile?.fitnessGoal || 'general fitness';
      return (
        `On ${latestLog.date}, you walked **${steps.toLocaleString()} steps** (target ${target.toLocaleString()}), did **${exMin} min** of ${latestLog.activity?.exerciseType || 'movement'}, and sat for **${sitting} hrs**.\n\n` +
        `For your goal (**${goal}**)${conditions.length ? ` and keeping ${conditions.join(', ')} in mind` : ''}, a mix of daily brisk walking (20–35 min), hourly 3-minute standing breaks, and 2–3 gentle strength or yoga sessions a week is ideal.` +
        safetyFooter
      );
    }

    // General "Which habit should I improve?" or fallback
    const recs = Engine.generateFiveCategoryRecommendations(latestLog, profile);
    const needsWork = recs.filter((r) => r.status !== 'Good' && !r.status.includes('Good'));
    if (needsWork.length > 0) {
      return (
        `Based on your latest log (${latestLog.date}), the easiest habit to improve first is **${needsWork[0].category}** (${needsWork[0].status}):\n` +
        `• ${needsWork[0].explanation}\n` +
        `• **Try this:** ${needsWork[0].suggestion}` +
        (needsWork[1] ? `\n\nNext up: **${needsWork[1].category}** — ${needsWork[1].suggestion}` : '')
      );
    }

    return (
      `Your habits on ${latestLog.date} are well balanced across water, food, sleep, movement, and screen time! ` +
      'You can ask me for healthy food swaps, why you feel tired, or how your next 30 days look.'
    );
  }

  return { buildReply };
})();
