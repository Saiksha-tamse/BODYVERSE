/**
 * BODYVERSE - Everyday Body Systems Knowledge Base & Optional Sample Data
 * Simple everyday language for ordinary users.
 * Note: Demo data is strictly isolated and never presented as a user's own history.
 */

window.BodyverseData = (function () {
  const SYSTEM_ORDER = [
    'cardiovascular',
    'respiratory',
    'muscular',
    'skeletal',
    'digestive',
    'nervous'
  ];

  const SYSTEMS = {
    cardiovascular: {
      id: 'cardiovascular',
      name: 'Heart & Blood Flow',
      shortName: 'Heart & Blood',
      labelShort: 'Heart & Blood',
      tagline: 'Circulation & Daily Stamina',
      accent: '#E06D7A',
      accentHex: '#E06D7A',
      badgeClass: 'bv-badge-peach',
      basicFunction:
        'Your heart pumps blood through your body to carry oxygen, water, and nutrients from your food to your muscles and brain.',
      influencingFactors: [
        'Daily walking and active movement',
        'Sitting still for many hours at a stretch',
        'Drinking enough water through the day',
        'Getting restful sleep at night',
        'Ongoing daily stress'
      ],
      connectedSystems: [
        {
          id: 'respiratory',
          reason: 'Your lungs bring fresh oxygen into your blood so your heart can deliver it around your body.'
        },
        {
          id: 'muscular',
          reason: 'Active muscles need steady blood flow to keep moving and recover comfortably.'
        },
        {
          id: 'nervous',
          reason: 'Your brain and nerves speed up your heartbeat during stress and calm it down when you rest.'
        },
        {
          id: 'skeletal',
          reason: 'Walking and standing help blood circulate smoothly through your legs while keeping bones strong.'
        }
      ],
      educationalNote:
        'Estimated from your logged daily habits (steps, water, sleep, and stress) — not a medical heart test.'
    },
    respiratory: {
      id: 'respiratory',
      name: 'Lungs & Breathing',
      shortName: 'Lungs',
      labelShort: 'Lungs',
      tagline: 'Breathing & Oxygen Energy',
      accent: '#35C6B0',
      accentHex: '#35C6B0',
      badgeClass: 'bv-badge-teal',
      basicFunction:
        'Your lungs bring fresh oxygen into your body when you breathe in and release stale air when you breathe out.',
      influencingFactors: [
        'Brisk walking, running, cycling, or sports',
        'Sitting hunched vs. standing and stretching',
        'Stress (which can make breathing fast and shallow)',
        'Staying hydrated through the day',
        'Good-quality sleep'
      ],
      connectedSystems: [
        {
          id: 'cardiovascular',
          reason: 'Your lungs pass oxygen straight into your blood, and your heart carries it to every cell.'
        },
        {
          id: 'muscular',
          reason: 'Your chest muscles power every breath, and your legs use that oxygen while moving.'
        },
        {
          id: 'nervous',
          reason: 'Calm, deep breathing helps quiet stress signals in your brain.'
        }
      ],
      educationalNote:
        'Estimated from your daily movement, posture breaks, and stress — not a medical lung scan.'
    },
    muscular: {
      id: 'muscular',
      name: 'Muscles & Strength',
      shortName: 'Muscles',
      labelShort: 'Muscles',
      tagline: 'Strength, Movement & Recovery',
      accent: '#7B6AD8',
      accentHex: '#A99AEF',
      badgeClass: 'bv-badge-lavender',
      basicFunction:
        'Your muscles help you walk, lift, and keep good posture every day. After activity, they repair and recover while you sleep.',
      influencingFactors: [
        'Daily exercise, walking, and strength work',
        'Eating enough protein (dal, eggs, curd, paneer, chicken, fish)',
        'Getting enough sleep so muscles can recover',
        'Drinking water to avoid cramps and tiredness',
        'Long sitting hours that cause stiffness'
      ],
      connectedSystems: [
        {
          id: 'skeletal',
          reason: 'Your muscles pull on your bones to move your joints and protect your knees and back.'
        },
        {
          id: 'digestive',
          reason: 'Food digested in your gut gives muscles the protein and energy they need to repair.'
        },
        {
          id: 'nervous',
          reason: 'Nerves tell muscles when to move, and deep sleep helps them feel fresh the next day.'
        },
        {
          id: 'cardiovascular',
          reason: 'Blood flow brings oxygen to working muscles and clears soreness after activity.'
        }
      ],
      educationalNote:
        'Estimated from your logged movement, meals, and sleep — does not measure muscle mass directly.'
    },
    skeletal: {
      id: 'skeletal',
      name: 'Bones & Joints',
      shortName: 'Bones & Joints',
      labelShort: 'Bones & Joints',
      tagline: 'Posture & Joint Comfort',
      accent: '#8B92B8',
      accentHex: '#8B92B8',
      badgeClass: 'bv-badge-lavender',
      basicFunction:
        'Your bones and joints form your body’s frame, protect your organs, and let you stand tall, walk, and bend smoothly.',
      influencingFactors: [
        'Weight-bearing movement like walking and stairs',
        'Sitting in one place for too long',
        'Eating calcium- & nutrient-rich foods (milk, curd, greens, nuts)',
        'Drinking enough water for joint comfort',
        'Regular sleep for daily tissue upkeep'
      ],
      connectedSystems: [
        {
          id: 'muscular',
          reason: 'Strong muscles support your joints and reduce strain on your lower back and knees.'
        },
        {
          id: 'digestive',
          reason: 'Your gut absorbs calcium, minerals, and protein from meals to keep bones sturdy.'
        },
        {
          id: 'cardiovascular',
          reason: 'Gentle daily movement keeps fluids and blood flowing around your joints.'
        }
      ],
      educationalNote:
        'Estimated from your daily steps, sitting hours, and meals — not a bone scan.'
    },
    digestive: {
      id: 'digestive',
      name: 'Digestion & Food Fuel',
      shortName: 'Digestion',
      labelShort: 'Digestion',
      tagline: 'Turning Food & Water into Energy',
      accent: '#35C6B0',
      accentHex: '#35C6B0',
      badgeClass: 'bv-badge-teal',
      basicFunction:
        'Your stomach and gut break down the meals you eat into energy, protein, vitamins, and water to power your body.',
      influencingFactors: [
        'Balance of whole foods, fibre, and home-cooked meals',
        'Drinking enough water throughout the day',
        'Eating regular meals instead of skipping',
        'Daily stress (which can unsettle your stomach)',
        'Light walking after meals'
      ],
      connectedSystems: [
        {
          id: 'muscular',
          reason: 'Protein and carbs from your meals fuel activity and help muscles recover.'
        },
        {
          id: 'nervous',
          reason: 'Your brain and stomach talk constantly — high stress can affect digestion and appetite.'
        },
        {
          id: 'cardiovascular',
          reason: 'Water and nutrients absorbed from food enter your bloodstream to keep energy steady.'
        },
        {
          id: 'skeletal',
          reason: 'Healthy digestion absorbs calcium and minerals needed for bone support.'
        }
      ],
      educationalNote:
        'Estimated from the meals, water, and stress you log — not a medical gut check.'
    },
    nervous: {
      id: 'nervous',
      name: 'Brain, Sleep & Focus',
      shortName: 'Brain & Nerves',
      labelShort: 'Brain & Nerves',
      tagline: 'Focus, Mood, Stress & Sleep',
      accent: '#A99AEF',
      accentHex: '#A99AEF',
      badgeClass: 'bv-badge-lavender',
      basicFunction:
        'Your brain and nerves guide your focus, mood, stress response, coordination, and sleep-wake rhythm.',
      influencingFactors: [
        'How many hours you sleep and how regular your bedtime is',
        'Daily stress level and emotional mood',
        'Hours spent on phone or laptop screens',
        'Drinking water and eating steady meals',
        'Daily movement to clear stress'
      ],
      connectedSystems: [
        {
          id: 'muscular',
          reason: 'Your brain coordinates muscle movement, and restful sleep prevents heavy tiredness.'
        },
        {
          id: 'cardiovascular',
          reason: 'Stress makes your heart work harder; calm rest helps your pulse relax.'
        },
        {
          id: 'digestive',
          reason: 'Stress and irregular sleep often influence hunger, cravings, and stomach comfort.'
        },
        {
          id: 'respiratory',
          reason: 'Slow, deep breathing signals your brain to calm down and lower tension.'
        }
      ],
      educationalNote:
        'Estimated from your sleep, stress, mood, and screen time — not a medical test.'
    }
  };

  const IMPACT_SCENARIOS = [
    {
      id: 'insufficient-sleep',
      title: 'Sleeping Only 5 Hours',
      severity: 'caution',
      lifestyleActivity: 'Sleeping around 5 hours with irregular bedtime or late screen use.',
      affectedSystems: ['nervous', 'muscular', 'cardiovascular'],
      internalResponse: 'Your brain gets less deep rest overnight, stress stays higher the next day, and tired muscles do not fully recover.',
      externalEffects: ['Feeling groggy in the morning', 'Harder to focus during work or study', 'Workouts or stairs feel heavier'],
      recommendation: 'Aim for 7–8 hours of sleep and dim screens 30–45 minutes before bed.'
    },
    {
      id: 'low-water',
      title: 'Not Drinking Enough Water',
      severity: 'caution',
      lifestyleActivity: 'Drinking around 1 litre of water across a busy day instead of your personal goal.',
      affectedSystems: ['digestive', 'cardiovascular', 'muscular'],
      internalResponse: 'Your body has less fluid to keep blood flowing easily, digestion slows down, and muscles tire sooner.',
      externalEffects: ['Thirst, dry mouth, or mild headache', 'Sluggish digestion', 'Dip in afternoon focus'],
      recommendation: 'Keep a bottle nearby and sip steadily from morning to evening.'
    },
    {
      id: 'regular-activity',
      title: 'Daily Walking & Exercise',
      severity: 'positive',
      lifestyleActivity: 'Walking 8,000+ steps and doing 30–40 minutes of brisk walking or exercise.',
      affectedSystems: ['cardiovascular', 'respiratory', 'muscular', 'nervous', 'skeletal'],
      internalResponse: 'Your heart pumps more smoothly, lungs take in oxygen easily, muscles strengthen, and mood improves.',
      externalEffects: ['Stairs feel easier', 'Steadier daytime energy', 'Deeper, calmer sleep at night'],
      recommendation: 'Keep up steady movement and pair active days with good sleep and protein.'
    },
    {
      id: 'unbalanced-nutrition',
      title: 'Low Protein or Heavy Fried Snacks',
      severity: 'caution',
      lifestyleActivity: 'Eating mostly fried snacks or refined carbs with very little dal, curd, eggs, paneer, or vegetables.',
      affectedSystems: ['digestive', 'muscular', 'nervous'],
      internalResponse: 'Energy rises and crashes quickly, digestion works harder on heavy oils, and muscles miss protein for repair.',
      externalEffects: ['Afternoon energy crashes', 'Slower recovery after walking/exercise', 'Heavy stomach'],
      recommendation: 'Include a protein food and a bowl of vegetables or fruit in your main meals.'
    },
    {
      id: 'prolonged-sitting',
      title: 'Sitting 10+ Hours at a Desk',
      severity: 'caution',
      lifestyleActivity: 'Staying seated for 10+ hours with very few standing or walking breaks.',
      affectedSystems: ['muscular', 'skeletal', 'cardiovascular'],
      internalResponse: 'Leg muscles stay inactive so blood flow slows down, while your back and neck hold steady pressure.',
      externalEffects: ['Stiff neck, shoulders, or lower back', 'Heavy legs by evening', 'Gradual drop in stamina'],
      recommendation: 'Stand up and walk or stretch for 3–5 minutes every hour.'
    },
    {
      id: 'high-stress-screens',
      title: 'High Stress & Heavy Screens',
      severity: 'caution',
      lifestyleActivity: 'High daily stress paired with 9+ hours of phone or laptop screens.',
      affectedSystems: ['nervous', 'cardiovascular', 'digestive', 'respiratory'],
      internalResponse: 'Your body stays on high alert, breathing becomes shallow, and stomach comfort can feel unsettled.',
      externalEffects: ['Eye strain and mental tiredness', 'Trouble falling asleep', 'Restlessness'],
      recommendation: 'Take a 10-minute screen-free walk or 2 minutes of slow belly breathing.'
    }
  ];

  const SYSTEM_PATHWAYS = [
    {
      id: 'exercise-synergy',
      title: 'Exercise Teamwork',
      subtitle: '4 systems working together when you move',
      systems: ['cardiovascular', 'respiratory', 'muscular', 'nervous'],
      summary: 'When you walk briskly or exercise, your brain activates muscles, lungs pull in oxygen, and your heart delivers it.',
      steps: [
        { system: 'nervous', role: 'Sends signals from your brain to move your muscles.' },
        { system: 'respiratory', role: 'Breathes deeper to pull in fresh oxygen.' },
        { system: 'cardiovascular', role: 'Pumps oxygen-rich blood smoothly to active muscles.' },
        { system: 'muscular', role: 'Uses oxygen and food fuel to power your movement.' }
      ],
      whyTogether: 'Stamina comes from teamwork across your brain, lungs, heart, and muscles.'
    },
    {
      id: 'sleep-recovery',
      title: 'Sleep & Overnight Repair',
      subtitle: 'Restoring brain, heart, and muscles',
      systems: ['nervous', 'muscular', 'cardiovascular'],
      summary: 'Good sleep lets your brain reset, lowers daily heart strain, and gives muscles quiet time to repair.',
      steps: [
        { system: 'nervous', role: 'Clears mental fatigue and resets focus.' },
        { system: 'muscular', role: 'Repairs tired muscle fibers overnight.' },
        { system: 'cardiovascular', role: 'Rests with a calmer nighttime pulse.' }
      ],
      whyTogether: 'Too little sleep keeps stress high and slows recovery the next day.'
    },
    {
      id: 'nutrition-fueling',
      title: 'Food to Strength',
      subtitle: 'How meals support muscles and bones',
      systems: ['digestive', 'muscular', 'skeletal'],
      summary: 'Balanced meals are digested in your gut to feed muscles and keep bones strong.',
      steps: [
        { system: 'digestive', role: 'Breaks down meals into protein, carbs, fats, and minerals.' },
        { system: 'muscular', role: 'Uses protein and energy for repair and strength.' },
        { system: 'skeletal', role: 'Uses calcium, minerals, and protein for sturdy bones.' }
      ],
      whyTogether: 'Movement works best when your meals supply the building blocks your body needs.'
    },
    {
      id: 'hydration-gut-brain',
      title: 'Water Across Gut, Blood & Brain',
      subtitle: 'Why regular water sips help all day',
      systems: ['digestive', 'cardiovascular', 'nervous'],
      summary: 'Steady water intake helps digestion, keeps blood moving smoothly, and prevents afternoon brain fog.',
      steps: [
        { system: 'digestive', role: 'Helps break down food comfortably.' },
        { system: 'cardiovascular', role: 'Keeps fluid levels healthy so blood circulates easily.' },
        { system: 'nervous', role: 'Supports clear focus and steady mood.' }
      ],
      whyTogether: 'Even mild dehydration can leave your stomach sluggish and your mind tired.'
    }
  ];

  function daysAgoISO(daysAgo) {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function createDemoProfile() {
    return {
      name: 'Aarav Mehta',
      age: 24,
      heightCm: 175,
      weightKg: 71.5,
      gender: 'Male',
      fitnessGoal: 'Build Endurance & Recovery',
      activityLevel: 'Moderately Active',
      dietPreference: 'Non-Vegetarian',
      allergies: [],
      hasMedicalConditions: false,
      medicalConditions: [],
      medicines: [],
      uploadedReports: [],
      menstrualHealth: null,
      waterTargetLiters: 2.8,
      sleepTargetHours: 7.5,
      stepTarget: 8500,
      onboardedAt: daysAgoISO(14),
      isDemo: true
    };
  }

  function makeMeal(mealType, foodId, quantity = 1, unit = null) {
    const food = window.BodyverseNutrition ? window.BodyverseNutrition.getFoodById(foodId) : null;
    const chosenUnit = unit || food?.defaultUnit || 'serving';
    const gramsPerUnit = food ? (food.unitMap[chosenUnit] || 100) : 100;
    return {
      id: `${mealType}-${foodId}-${Math.random().toString(36).slice(2, 7)}`,
      mealType,
      foodId,
      foodName: food?.name || foodId,
      quantity,
      unit: chosenUnit,
      gramsPerUnit,
      cookingMethod: 'standard',
      extras: []
    };
  }

  function createDemoDailyLogs() {
    const templates = [
      { daysAgo: 7, meals: [makeMeal('breakfast', 'idli', 3), makeMeal('breakfast', 'sambar', 1), makeMeal('lunch', 'chapati', 2), makeMeal('lunch', 'dal_tadka', 1), makeMeal('lunch', 'veg_curry', 1), makeMeal('snacks', 'banana', 1), makeMeal('dinner', 'khichdi', 1), makeMeal('dinner', 'curd', 1)], waterLiters: 2.4, steps: 8400, exerciseMinutes: 35, exerciseType: 'Brisk Walk', sedentaryHours: 7.0, sleepHours: 7.4, sleepConsistency: 'Consistent', stressLevel: 5, mood: 'Calm', screenTimeHours: 6.2 },
      { daysAgo: 6, meals: [makeMeal('breakfast', 'poha', 1), makeMeal('breakfast', 'egg_boiled', 2), makeMeal('lunch', 'rice_brown', 1), makeMeal('lunch', 'chole', 1), makeMeal('lunch', 'green_salad', 1), makeMeal('snacks', 'papaya', 1), makeMeal('dinner', 'chapati', 2), makeMeal('dinner', 'fish_grilled', 1)], waterLiters: 2.5, steps: 8900, exerciseMinutes: 35, exerciseType: 'Brisk Walk', sedentaryHours: 7.2, sleepHours: 7.5, sleepConsistency: 'Consistent', stressLevel: 4, mood: 'Energized', screenTimeHours: 6.5 },
      { daysAgo: 5, meals: [makeMeal('breakfast', 'besan_chilla', 2), makeMeal('breakfast', 'milk', 1), makeMeal('lunch', 'chapati', 2), makeMeal('lunch', 'dal_tadka', 1), makeMeal('lunch', 'chicken_grilled', 1), makeMeal('snacks', 'almonds', 1), makeMeal('dinner', 'rice_white', 1), makeMeal('dinner', 'sambar', 1)], waterLiters: 2.7, steps: 9600, exerciseMinutes: 45, exerciseType: 'Running', sedentaryHours: 6.5, sleepHours: 7.8, sleepConsistency: 'Consistent', stressLevel: 4, mood: 'Motivated', screenTimeHours: 5.8 },
      { daysAgo: 4, meals: [makeMeal('breakfast', 'dosa_plain', 2), makeMeal('breakfast', 'sambar', 1), makeMeal('lunch', 'chapati', 2), makeMeal('lunch', 'rajma', 1), makeMeal('lunch', 'curd', 1), makeMeal('snacks', 'apple', 1), makeMeal('dinner', 'palak_paneer', 1), makeMeal('dinner', 'chapati', 2)], waterLiters: 2.3, steps: 7900, exerciseMinutes: 30, exerciseType: 'Yoga', sedentaryHours: 7.4, sleepHours: 7.2, sleepConsistency: 'Consistent', stressLevel: 4, mood: 'Calm', screenTimeHours: 6.4 },
      { daysAgo: 3, meals: [makeMeal('breakfast', 'tea_chai', 1), makeMeal('breakfast', 'biscuits', 3), makeMeal('lunch', 'rice_white', 1), makeMeal('lunch', 'dal_tadka', 1), makeMeal('snacks', 'samosa', 1), makeMeal('dinner', 'chapati', 2), makeMeal('dinner', 'bhindi', 1)], waterLiters: 1.9, steps: 6100, exerciseMinutes: 20, exerciseType: 'Brisk Walk', sedentaryHours: 8.6, sleepHours: 6.1, sleepConsistency: 'Moderate', stressLevel: 6, mood: 'Okay', screenTimeHours: 8.0 },
      { daysAgo: 2, meals: [makeMeal('breakfast', 'oats', 1), makeMeal('breakfast', 'egg_boiled', 2), makeMeal('lunch', 'chapati', 3), makeMeal('lunch', 'chicken_curry', 1), makeMeal('lunch', 'green_salad', 1), makeMeal('snacks', 'banana', 1), makeMeal('dinner', 'dal_tadka', 1), makeMeal('dinner', 'rice_white', 1)], waterLiters: 2.6, steps: 9300, exerciseMinutes: 45, exerciseType: 'Strength Training', sedentaryHours: 6.8, sleepHours: 7.6, sleepConsistency: 'Consistent', stressLevel: 4, mood: 'Energized', screenTimeHours: 6.0 },
      { daysAgo: 1, meals: [makeMeal('breakfast', 'idli', 3), makeMeal('breakfast', 'sambar', 1), makeMeal('lunch', 'chapati', 2), makeMeal('lunch', 'palak_paneer', 1), makeMeal('lunch', 'green_salad', 1), makeMeal('snacks', 'almonds', 1), makeMeal('dinner', 'fish_grilled', 1), makeMeal('dinner', 'rice_brown', 1)], waterLiters: 2.8, steps: 10200, exerciseMinutes: 50, exerciseType: 'Running', sedentaryHours: 6.0, sleepHours: 7.9, sleepConsistency: 'Consistent', stressLevel: 3, mood: 'Focused', screenTimeHours: 5.5 },
      { daysAgo: 0, meals: [makeMeal('breakfast', 'mango_juice', 1), makeMeal('breakfast', 'veg_sandwich', 1), makeMeal('lunch', 'rice_white', 1), makeMeal('lunch', 'egg_curry', 0.5), makeMeal('lunch', 'fish_fry', 1), makeMeal('snacks', 'banana', 1)], waterLiters: 1.9, steps: 7100, exerciseMinutes: 30, exerciseType: 'Cycling', sedentaryHours: 8.2, sleepHours: 6.4, sleepConsistency: 'Moderate', stressLevel: 6, mood: 'Focused', screenTimeHours: 7.4 }
    ];

    const demoProfile = createDemoProfile();

    return templates.map((t) => {
      const date = daysAgoISO(t.daysAgo);
      const summary = window.BodyverseNutrition
        ? window.BodyverseNutrition.summarizeDailyMeals(t.meals, demoProfile)
        : null;
      return {
        id: `log-${date}`,
        date,
        meals: t.meals,
        nutrition: {
          mealsCount: summary ? summary.mealSlotCount : 3,
          calories: summary ? summary.totalCalories : 1700,
          proteinGrams: summary ? summary.totalProtein : 65,
          carbsGrams: summary ? summary.totalCarbs : 210,
          fatsGrams: summary ? summary.totalFats : 52,
          fiberGrams: summary ? summary.totalFiber : 20,
          foodQuality: summary ? summary.foodQuality : 'Good',
          balanceStatus: summary ? summary.balanceStatus : 'Moderately Balanced'
        },
        hydration: { waterLiters: t.waterLiters, targetLiters: 2.8 },
        activity: { steps: t.steps, exerciseMinutes: t.exerciseMinutes, exerciseType: t.exerciseType, sedentaryHours: t.sedentaryHours },
        sleep: { hours: t.sleepHours, consistency: t.sleepConsistency },
        mental: { stressLevel: t.stressLevel, mood: t.mood, screenTimeHours: t.screenTimeHours },
        updatedAt: new Date().toISOString()
      };
    });
  }

  function createDemoExternalLogs() {
    return [
      { id: 'ext-1', date: daysAgoISO(6), entryType: 'measured', weightKg: 71.9, restingHrBpm: 69, waistCm: 81.5, enduranceRating: 7, energyRating: 7, recoveryRating: 7, strengthFeel: 'Steadier stamina on walks', sleepRecoveryNotes: 'Sleeping 7+ hrs helped afternoon focus.' },
      { id: 'ext-2', date: daysAgoISO(1), entryType: 'measured', weightKg: 71.5, restingHrBpm: 66, waistCm: 81.0, enduranceRating: 8, energyRating: 8, recoveryRating: 8, strengthFeel: 'Good muscle recovery', sleepRecoveryNotes: 'Woke up refreshed.' }
    ];
  }

  return {
    SYSTEM_ORDER,
    SYSTEMS,
    IMPACT_SCENARIOS,
    SYSTEM_PATHWAYS,
    daysAgoISO,
    createDemoProfile,
    createDemoDailyLogs,
    createDemoExternalLogs
  };
})();
