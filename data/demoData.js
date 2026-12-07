/**
 * BODYVERSE - Plain-English Knowledge Base, Scenarios & Realistic 14-Day Sample Data
 * Written in friendly, everyday language for ordinary users.
 */

window.BodyverseData = (function () {
  const SYSTEM_ORDER = [
    'nervous',
    'respiratory',
    'cardiovascular',
    'digestive',
    'muscular',
    'skeletal'
  ];

  const SYSTEMS = {
    nervous: {
      id: 'nervous',
      name: 'Nervous System',
      shortName: 'Nervous',
      friendlyLabel: 'Brain, Nerves & Focus',
      tagline: 'Focus, mood, sleep & stress balance',
      accent: '#a855f7',
      accentHex: '#a855f7',
      glowColor: 'rgba(168, 85, 247, 0.48)',
      badgeClass: 'text-violet-300 bg-violet-500/15 border-violet-400/30',
      basicFunction:
        'Your brain and nerves act like the control center of your body. They help you think clearly, manage stress, coordinate movement, and get restful sleep.',
      influencingFactors: [
        'How many hours you sleep and whether your bedtime is steady',
        'Daily stress levels and mood',
        'Long hours looking at phones or computer screens',
        'Drinking enough water and eating regular meals',
        'Daily walking or exercise to refresh your mind'
      ],
      connectedSystems: [
        {
          id: 'muscular',
          reason: 'Your brain sends signals to move your muscles, and good sleep helps tired muscles recover.'
        },
        {
          id: 'cardiovascular',
          reason: 'When you feel stressed or calm, your nerves tell your heart to beat faster or slow down.'
        },
        {
          id: 'digestive',
          reason: 'Stress and irregular sleep can upset your stomach and affect your appetite.'
        },
        {
          id: 'respiratory',
          reason: 'Your brain controls your breathing rhythm—stress often makes breathing quick and shallow.'
        }
      ],
      educationalNote:
        'Estimated from your sleep, stress, mood, and screen time entries — this is a lifestyle guide, not a medical scan.'
    },
    respiratory: {
      id: 'respiratory',
      name: 'Respiratory System',
      shortName: 'Respiratory',
      friendlyLabel: 'Lungs & Breathing',
      tagline: 'Fresh oxygen & breathing stamina',
      accent: '#22d3ee',
      accentHex: '#22d3ee',
      glowColor: 'rgba(34, 211, 238, 0.45)',
      badgeClass: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/30',
      basicFunction:
        'Your lungs bring fresh oxygen into your body every time you breathe in and release carbon dioxide when you breathe out, giving your cells energy.',
      influencingFactors: [
        'Walking, running, cycling, or sports that deepen breathing',
        'Taking posture breaks instead of hunching at a desk',
        'Stress levels (calm breathing vs. shallow fast breaths)',
        'Drinking enough water to keep airways comfortable',
        'Restful sleep for steady nighttime breathing'
      ],
      connectedSystems: [
        {
          id: 'cardiovascular',
          reason: 'Your lungs pass oxygen directly into your blood so your heart can carry it everywhere.'
        },
        {
          id: 'muscular',
          reason: 'Working muscles need more oxygen during activity, and your chest muscles power each breath.'
        },
        {
          id: 'nervous',
          reason: 'Slow, deep breathing helps calm your nerves when you feel stressed.'
        }
      ],
      educationalNote:
        'Estimated from your daily movement, exercise minutes, posture breaks, and stress — not a lung function test.'
    },
    cardiovascular: {
      id: 'cardiovascular',
      name: 'Cardiovascular System',
      shortName: 'Cardiovascular',
      friendlyLabel: 'Heart & Blood Flow',
      tagline: 'Circulation, energy delivery & stamina',
      accent: '#f43f5e',
      accentHex: '#f43f5e',
      glowColor: 'rgba(244, 63, 94, 0.45)',
      badgeClass: 'text-rose-300 bg-rose-500/15 border-rose-400/30',
      basicFunction:
        'Your heart pumps blood through your body to carry oxygen, water, and nutrients from food to your brain, muscles, and organs.',
      influencingFactors: [
        'Daily steps and regular physical exercise',
        'How many hours you spend sitting without moving',
        'Drinking enough water so blood flows easily',
        'Getting enough sleep so your heart can rest overnight',
        'Managing daily stress'
      ],
      connectedSystems: [
        {
          id: 'respiratory',
          reason: 'Your heart picks up fresh oxygen from your lungs and delivers it across your body.'
        },
        {
          id: 'muscular',
          reason: 'Active muscles rely on steady blood flow for energy during movement and repair afterward.'
        },
        {
          id: 'nervous',
          reason: 'Calm sleep and lower stress keep your heartbeat steady and relaxed.'
        },
        {
          id: 'skeletal',
          reason: 'Healthy blood flow nourishes bones, and walking keeps both your heart and joints active.'
        }
      ],
      educationalNote:
        'Estimated from your steps, sitting time, water, sleep, and stress — not a clinical heart checkup.'
    },
    digestive: {
      id: 'digestive',
      name: 'Digestive System',
      shortName: 'Digestive',
      friendlyLabel: 'Stomach & Nutrition',
      tagline: 'Turning food & water into daily fuel',
      accent: '#10b981',
      accentHex: '#10b981',
      glowColor: 'rgba(16, 185, 129, 0.45)',
      badgeClass: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30',
      basicFunction:
        'Your stomach and gut break down the meals you eat into energy, protein, vitamins, and water so every part of your body can stay nourished.',
      influencingFactors: [
        'Eating balanced meals with vegetables, dal, grains, and protein',
        'Drinking enough water throughout the day',
        'Eating regular meals instead of skipping or overeating late',
        'Daily stress levels (high stress can slow digestion)',
        'Light walking after meals'
      ],
      connectedSystems: [
        {
          id: 'muscular',
          reason: 'Digesting protein and healthy carbs gives your muscles the fuel they need to stay strong.'
        },
        {
          id: 'nervous',
          reason: 'Your gut and brain constantly talk—stress often leads to stomach discomfort.'
        },
        {
          id: 'cardiovascular',
          reason: 'Water and nutrients absorbed in your gut enter your bloodstream to nourish your body.'
        },
        {
          id: 'skeletal',
          reason: 'Your gut absorbs minerals and protein that help keep your bones strong.'
        }
      ],
      educationalNote:
        'Estimated from the meals you logged, water intake, and stress — not a medical digestive test.'
    },
    muscular: {
      id: 'muscular',
      name: 'Muscular System',
      shortName: 'Muscular',
      friendlyLabel: 'Muscles & Strength',
      tagline: 'Movement, posture & daily recovery',
      accent: '#3b82f6',
      accentHex: '#3b82f6',
      glowColor: 'rgba(59, 130, 246, 0.45)',
      badgeClass: 'text-blue-300 bg-blue-500/15 border-blue-400/30',
      basicFunction:
        'Your muscles help you walk, lift, sit upright, and stay strong. They rebuild and get stronger when good food and sleep follow daily movement.',
      influencingFactors: [
        'Walking, stretching, and strength or cardio exercise',
        'Getting enough protein from foods like dal, curd, paneer, eggs, chicken, or fish',
        'Sleeping well so muscles can repair overnight',
        'Drinking enough water to prevent cramps and fatigue',
        'Avoiding sitting in one position for too long'
      ],
      connectedSystems: [
        {
          id: 'skeletal',
          reason: 'Muscles pull on your bones to move your arms, legs, and spine smoothly.'
        },
        {
          id: 'digestive',
          reason: 'Protein and energy from your meals rebuild and refuel your muscles.'
        },
        {
          id: 'nervous',
          reason: 'Your brain coordinates muscle movements, and sleep helps muscles feel refreshed.'
        },
        {
          id: 'cardiovascular',
          reason: 'Blood flow brings oxygen to working muscles and helps clear soreness.'
        }
      ],
      educationalNote:
        'Estimated from your activity, meals, protein, sleep, and sitting time — does not directly measure muscle size.'
    },
    skeletal: {
      id: 'skeletal',
      name: 'Skeletal System',
      shortName: 'Skeletal',
      friendlyLabel: 'Bones & Joints',
      tagline: 'Body frame, posture & joint comfort',
      accent: '#e2e8f0',
      accentHex: '#cbd5e1',
      glowColor: 'rgba(203, 213, 225, 0.4)',
      badgeClass: 'text-slate-200 bg-slate-400/15 border-slate-300/30',
      basicFunction:
        'Your bones and joints form the sturdy frame of your body, protect your organs, and keep you moving smoothly when you walk, bend, or exercise.',
      influencingFactors: [
        'Weight-bearing movement like walking and climbing stairs',
        'Taking standing breaks instead of sitting all day',
        'Eating nutrient-rich whole foods (curd, milk, greens, nuts, dal)',
        'Staying hydrated to keep joints cushioned',
        'Getting steady sleep for natural tissue renewal'
      ],
      connectedSystems: [
        {
          id: 'muscular',
          reason: 'Strong muscles support your joints and take pressure off your back and knees.'
        },
        {
          id: 'digestive',
          reason: 'Your gut absorbs calcium, vitamins, and protein that keep bones healthy.'
        },
        {
          id: 'cardiovascular',
          reason: 'Steady circulation brings nutrients to bones and keeps joints moving comfortably.'
        }
      ],
      educationalNote:
        'Estimated from your movement, sitting habits, and nutrition — bone density can only be measured by a medical scan.'
    }
  };

  // Curated Lifestyle Impact Map Scenarios in plain English
  const IMPACT_SCENARIOS = [
    {
      id: 'insufficient-sleep',
      title: 'Sleeping Only 5 Hours',
      category: 'Sleep & Rest',
      badge: 'Common Habit 1',
      severity: 'caution',
      lifestyleActivity:
        'Sleeping only 5 hours at night with late screen use before bed.',
      affectedSystems: ['nervous', 'muscular', 'cardiovascular'],
      internalResponse:
        'Your brain does not get enough deep rest, stress stays higher during the day, and your muscles have less time to repair overnight.',
      externalEffects: [
        'Feeling tired and sluggish in the morning',
        'Harder to focus or stay alert at work or class',
        'Slower recovery and heavier legs after exercise'
      ],
      recommendation:
        'Aim for 7 to 8 hours of sleep at a steady bedtime, and put screens away 30–45 minutes before sleeping.'
    },
    {
      id: 'low-water',
      title: 'Drinking Too Little Water',
      category: 'Hydration',
      badge: 'Common Habit 2',
      severity: 'caution',
      lifestyleActivity:
        'Drinking around 1 litre of water when your body needs closer to 2.5 litres.',
      affectedSystems: ['digestive', 'cardiovascular', 'muscular'],
      internalResponse:
        'Your body has less fluid to keep blood flowing smoothly, digest food comfortably, and cool down during activity.',
      externalEffects: [
        'Dry mouth, thirst, or mild afternoon headaches',
        'Tiring out faster during walks or workouts',
        'Feeling sluggish or having slower digestion'
      ],
      recommendation:
        'Keep a water bottle nearby and drink a glass every couple of hours throughout the day.'
    },
    {
      id: 'regular-activity',
      title: 'Daily Walking & Exercise',
      category: 'Movement',
      badge: 'Healthy Habit',
      severity: 'positive',
      lifestyleActivity:
        'Walking 8,500+ steps and doing 35–40 minutes of brisk walking, cycling, or sports.',
      affectedSystems: ['cardiovascular', 'respiratory', 'muscular', 'nervous', 'skeletal'],
      internalResponse:
        'Your heart pumps more efficiently, your lungs take in oxygen better, your muscles grow stronger, and your brain releases mood-boosting signals.',
      externalEffects: [
        'Better daily stamina and less breathlessness on stairs',
        'Steadier energy and brighter mood',
        'Stronger, more comfortable joints and muscles over time'
      ],
      recommendation:
        'Keep up your daily movement routine and pair active days with good sleep and balanced meals.'
    },
    {
      id: 'unbalanced-nutrition',
      title: 'Skipping Meals or Eating Mostly Fried/Sugary Food',
      category: 'Food & Meals',
      badge: 'Common Habit 4',
      severity: 'caution',
      lifestyleActivity:
        'Skipping balanced meals and relying on fried snacks, sweets, or very low protein.',
      affectedSystems: ['digestive', 'muscular', 'nervous'],
      internalResponse:
        'Your digestive system gets uneven fuel—causing energy spikes and crashes—while your muscles miss the protein they need to repair.',
      externalEffects: [
        'Afternoon energy crashes and feeling heavy or bloated',
        'Slower muscle recovery and feeling weak during workouts',
        'Difficulty concentrating for long periods'
      ],
      recommendation:
        'Include everyday whole foods like dal, chapati, rice, vegetables, curd, paneer, eggs, fruit, or nuts across regular meals.'
    },
    {
      id: 'prolonged-sitting',
      title: 'Sitting for 10+ Hours a Day',
      category: 'Desk & Posture',
      badge: 'Common Habit 5',
      severity: 'caution',
      lifestyleActivity:
        'Sitting at a desk or on a sofa for 10 hours with very few movement breaks.',
      affectedSystems: ['muscular', 'skeletal', 'cardiovascular'],
      internalResponse:
        'Leg muscles stay inactive, blood moves more slowly from your lower body, and your back and neck joints carry continuous pressure.',
      externalEffects: [
        'Stiff back, neck, or tight hips by evening',
        'Low daily energy and sluggish feeling',
        'Gradual loss of stamina if repeated every day'
      ],
      recommendation:
        'Stand up and walk or stretch for 3 to 5 minutes once every hour.'
    },
    {
      id: 'high-stress-screens',
      title: 'High Stress & Heavy Screen Time',
      category: 'Mind & Screens',
      badge: 'Common Habit 6',
      severity: 'caution',
      lifestyleActivity:
        'Feeling stressed all day while spending 9+ hours on phones or laptops.',
      affectedSystems: ['nervous', 'cardiovascular', 'digestive', 'respiratory'],
      internalResponse:
        'Your nervous system stays on high alert, breathing becomes shallower, heart rate stays slightly higher, and digestion can feel unsettled.',
      externalEffects: [
        'Mental tiredness, eye strain, and tight shoulders',
        'Trouble falling asleep at night',
        'Scattered focus even when working long hours'
      ],
      recommendation:
        'Take short screen-free breaks, step outside for fresh air, and practice 5 minutes of slow, deep breathing.'
    }
  ];

  // Body System Connection Pathways (Plain English)
  const SYSTEM_PATHWAYS = [
    {
      id: 'exercise-synergy',
      title: 'When You Walk or Exercise',
      subtitle: '4 body systems team up together',
      systems: ['cardiovascular', 'respiratory', 'muscular', 'nervous'],
      summary:
        'Moving your body makes your brain, lungs, heart, and muscles work as one team to keep you going.',
      steps: [
        { system: 'nervous', role: 'Your brain tells your muscles to move and adjusts your body pace.' },
        { system: 'respiratory', role: 'Your lungs breathe deeper to bring in extra oxygen.' },
        { system: 'cardiovascular', role: 'Your heart beats faster to send oxygen-rich blood to working muscles.' },
        { system: 'muscular', role: 'Your muscles use that oxygen and food fuel to power every step.' }
      ],
      whyTogether:
        'If your breathing or blood flow falls behind, your muscles feel tired much faster.'
    },
    {
      id: 'sleep-recovery',
      title: 'When You Sleep & Recover',
      subtitle: 'Overnight repair for brain, muscles & heart',
      systems: ['nervous', 'muscular', 'cardiovascular'],
      summary:
        'Good sleep switches your body into repair mode—refreshing your mind, relaxing your heart, and rebuilding tired muscles.',
      steps: [
        { system: 'nervous', role: 'Clears mental fatigue, organizes memories, and calms stress.' },
        { system: 'muscular', role: 'Repairs daily wear-and-tear so you wake up feeling fresh.' },
        { system: 'cardiovascular', role: 'Lets your heart rate and blood pressure settle peacefully overnight.' }
      ],
      whyTogether:
        'Short sleep keeps your nerves stressed, which slows down muscle and heart recovery the next day.'
    },
    {
      id: 'nutrition-fueling',
      title: 'When You Eat Balanced Meals',
      subtitle: 'Turning Indian & everyday food into strength',
      systems: ['digestive', 'muscular', 'skeletal'],
      summary:
        'Foods like dal, chapati, rice, vegetables, curd, paneer, eggs, chicken, and fish give your muscles and bones what they need.',
      steps: [
        { system: 'digestive', role: 'Breaks down meals into protein, carbs, healthy fats, and minerals.' },
        { system: 'muscular', role: 'Uses protein and energy to maintain strength and support workout recovery.' },
        { system: 'skeletal', role: 'Uses minerals and protein to keep bones and joints sturdy.' }
      ],
      whyTogether:
        'Exercising without nourishing food leaves your muscles and bones under-supported.'
    },
    {
      id: 'movement-posture',
      title: 'Standing Breaks vs. Long Sitting',
      subtitle: 'Keeping joints, muscles & circulation fresh',
      systems: ['muscular', 'skeletal', 'cardiovascular'],
      summary:
        'Simple standing and walking breaks pump blood through your legs and take stiffness off your spine and joints.',
      steps: [
        { system: 'skeletal', role: 'Your spine and joints get relief from staying locked in one chair posture.' },
        { system: 'muscular', role: 'Leg muscles squeeze blood upward as you walk.' },
        { system: 'cardiovascular', role: 'Circulation stays brisk instead of feeling sluggish.' }
      ],
      whyTogether:
        'Sitting too long affects joints, muscles, and blood flow all at the same time.'
    },
    {
      id: 'hydration-gut-brain',
      title: 'Hydration Across Gut, Heart & Brain',
      subtitle: 'Why water makes everything run smoother',
      systems: ['digestive', 'cardiovascular', 'nervous'],
      summary:
        'Drinking enough water helps your stomach digest smoothly, keeps blood flowing easily, and keeps your mind sharp.',
      steps: [
        { system: 'digestive', role: 'Softens food and helps your gut absorb nutrients smoothly.' },
        { system: 'cardiovascular', role: 'Keeps blood fluid volume steady so your heart does not work overtime.' },
        { system: 'nervous', role: 'Helps prevent dehydration tiredness and keeps your focus steady.' }
      ],
      whyTogether:
        'Even mild dehydration can make your digestion feel heavy and your brain feel foggy.'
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
      age: 23,
      heightCm: 175,
      weightKg: 71.5,
      gender: 'Male',
      fitnessGoal: 'Build Energy & Stamina',
      activityLevel: 'Moderately Active',
      waterTargetLiters: 2.5,
      sleepTargetHours: 7.5,
      stepTarget: 8000,
      onboardedAt: daysAgoISO(14),
      isDemo: true
    };
  }

  // Helper to build realistic meal items for demo days
  function mealSet(variant) {
    if (variant === 'crunch') {
      return [
        { id: 'm1', mealType: 'Breakfast', foodId: 'chai', quantity: 1, cookingMethod: 'standard' },
        { id: 'm2', mealType: 'Breakfast', foodId: 'biscuits', quantity: 1, cookingMethod: 'standard' },
        { id: 'm3', mealType: 'Lunch', foodId: 'masala-dosa', quantity: 1, cookingMethod: 'rich' },
        { id: 'm4', mealType: 'Snacks', foodId: 'samosa', quantity: 1, cookingMethod: 'fried' },
        { id: 'm5', mealType: 'Dinner', foodId: 'rice', quantity: 1.5, cookingMethod: 'standard' },
        { id: 'm6', mealType: 'Dinner', foodId: 'dal', quantity: 1, cookingMethod: 'standard' }
      ];
    }
    if (variant === 'moderate') {
      return [
        { id: 'm1', mealType: 'Breakfast', foodId: 'poha', quantity: 1, cookingMethod: 'standard' },
        { id: 'm2', mealType: 'Breakfast', foodId: 'chai', quantity: 1, cookingMethod: 'standard' },
        { id: 'm3', mealType: 'Lunch', foodId: 'chapati', quantity: 2, cookingMethod: 'standard' },
        { id: 'm4', mealType: 'Lunch', foodId: 'dal', quantity: 1, cookingMethod: 'standard' },
        { id: 'm5', mealType: 'Lunch', foodId: 'sabzi', quantity: 1, cookingMethod: 'standard' },
        { id: 'm6', mealType: 'Snacks', foodId: 'banana', quantity: 1, cookingMethod: 'steamed' },
        { id: 'm7', mealType: 'Dinner', foodId: 'rice', quantity: 1, cookingMethod: 'steamed' },
        { id: 'm8', mealType: 'Dinner', foodId: 'sambar', quantity: 1, cookingMethod: 'standard' },
        { id: 'm9', mealType: 'Dinner', foodId: 'curd', quantity: 1, cookingMethod: 'steamed' }
      ];
    }
    if (variant === 'balanced-veg') {
      return [
        { id: 'm1', mealType: 'Breakfast', foodId: 'idli', quantity: 3, cookingMethod: 'steamed' },
        { id: 'm2', mealType: 'Breakfast', foodId: 'sambar', quantity: 1, cookingMethod: 'standard' },
        { id: 'm3', mealType: 'Breakfast', foodId: 'milk', quantity: 1, cookingMethod: 'standard' },
        { id: 'm4', mealType: 'Lunch', foodId: 'chapati', quantity: 2, cookingMethod: 'standard' },
        { id: 'm5', mealType: 'Lunch', foodId: 'dal', quantity: 1, cookingMethod: 'standard' },
        { id: 'm6', mealType: 'Lunch', foodId: 'paneer-curry', quantity: 1, cookingMethod: 'standard' },
        { id: 'm7', mealType: 'Lunch', foodId: 'salad', quantity: 1, cookingMethod: 'steamed' },
        { id: 'm8', mealType: 'Snacks', foodId: 'fruit-bowl', quantity: 1, cookingMethod: 'steamed' },
        { id: 'm9', mealType: 'Snacks', foodId: 'nuts', quantity: 1, cookingMethod: 'grilled' },
        { id: 'm10', mealType: 'Dinner', foodId: 'khichdi', quantity: 1, cookingMethod: 'standard' },
        { id: 'm11', mealType: 'Dinner', foodId: 'curd', quantity: 1, cookingMethod: 'steamed' },
        { id: 'm12', mealType: 'Dinner', foodId: 'sabzi', quantity: 1, cookingMethod: 'standard' }
      ];
    }
    // balanced-protein
    return [
      { id: 'm1', mealType: 'Breakfast', foodId: 'omelette', quantity: 1, cookingMethod: 'standard' },
      { id: 'm2', mealType: 'Breakfast', foodId: 'toast', quantity: 2, cookingMethod: 'standard' },
      { id: 'm3', mealType: 'Breakfast', foodId: 'apple', quantity: 1, cookingMethod: 'steamed' },
      { id: 'm4', mealType: 'Lunch', foodId: 'chapati', quantity: 2, cookingMethod: 'standard' },
      { id: 'm5', mealType: 'Lunch', foodId: 'dal', quantity: 1, cookingMethod: 'standard' },
      { id: 'm6', mealType: 'Lunch', foodId: 'sabzi', quantity: 1, cookingMethod: 'standard' },
      { id: 'm7', mealType: 'Lunch', foodId: 'curd', quantity: 1, cookingMethod: 'steamed' },
      { id: 'm8', mealType: 'Snacks', foodId: 'nuts', quantity: 1, cookingMethod: 'grilled' },
      { id: 'm9', mealType: 'Snacks', foodId: 'buttermilk', quantity: 1, cookingMethod: 'steamed' },
      { id: 'm10', mealType: 'Dinner', foodId: 'rice', quantity: 1, cookingMethod: 'steamed' },
      { id: 'm11', mealType: 'Dinner', foodId: 'chicken-grilled', quantity: 1, cookingMethod: 'grilled' },
      { id: 'm12', mealType: 'Dinner', foodId: 'salad', quantity: 1, cookingMethod: 'steamed' }
    ];
  }

  function createDemoDailyLogs() {
    const templates = [
      {
        daysAgo: 13, mealVariant: 'crunch',
        waterLiters: 1.3, steps: 3600, exerciseMinutes: 0, exerciseType: 'None', sedentaryHours: 10.5,
        sleepHours: 5.2, sleepQuality: 'Poor', sleepConsistency: 'Irregular',
        stressLevel: 8, mood: 'Tired', screenTimeHours: 10, mentalFocus: 4,
        notes: 'Late night work, skipped breakfast, grabbed samosa & rice.'
      },
      {
        daysAgo: 12, mealVariant: 'crunch',
        waterLiters: 1.5, steps: 4200, exerciseMinutes: 10, exerciseType: 'Stretching', sedentaryHours: 10,
        sleepHours: 5.5, sleepQuality: 'Poor', sleepConsistency: 'Irregular',
        stressLevel: 8, mood: 'Stressed', screenTimeHours: 9.5, mentalFocus: 5,
        notes: 'Long desk hours; back felt stiff.'
      },
      {
        daysAgo: 11, mealVariant: 'moderate',
        waterLiters: 1.8, steps: 5400, exerciseMinutes: 20, exerciseType: 'Brisk Walk', sedentaryHours: 9,
        sleepHours: 6.0, sleepQuality: 'Fair', sleepConsistency: 'Irregular',
        stressLevel: 7, mood: 'Neutral', screenTimeHours: 8.5, mentalFocus: 5,
        notes: 'Went for an evening walk and ate home-cooked lunch.'
      },
      {
        daysAgo: 10, mealVariant: 'moderate',
        waterLiters: 2.1, steps: 6800, exerciseMinutes: 30, exerciseType: 'Cycling', sedentaryHours: 8,
        sleepHours: 6.6, sleepQuality: 'Fair', sleepConsistency: 'Moderate',
        stressLevel: 6, mood: 'Focused', screenTimeHours: 7.5, mentalFocus: 6,
        notes: 'Kept a water bottle at the desk all afternoon.'
      },
      {
        daysAgo: 9, mealVariant: 'balanced-veg',
        waterLiters: 2.3, steps: 7600, exerciseMinutes: 35, exerciseType: 'Running', sedentaryHours: 7.5,
        sleepHours: 7.0, sleepQuality: 'Good', sleepConsistency: 'Moderate',
        stressLevel: 5, mood: 'Energized', screenTimeHours: 7, mentalFocus: 7,
        notes: 'Idli + sambar breakfast and paneer lunch kept energy steady.'
      },
      {
        daysAgo: 8, mealVariant: 'crunch',
        waterLiters: 1.6, steps: 4900, exerciseMinutes: 15, exerciseType: 'Yoga', sedentaryHours: 9.5,
        sleepHours: 5.8, sleepQuality: 'Fair', sleepConsistency: 'Irregular',
        stressLevel: 7, mood: 'Tired', screenTimeHours: 8.8, mentalFocus: 5,
        notes: 'Busy travel day; missed normal water & balanced meals.'
      },
      {
        daysAgo: 7, mealVariant: 'balanced-protein',
        waterLiters: 2.4, steps: 8400, exerciseMinutes: 40, exerciseType: 'Strength Training', sedentaryHours: 7,
        sleepHours: 7.4, sleepQuality: 'Good', sleepConsistency: 'Consistent',
        stressLevel: 5, mood: 'Calm', screenTimeHours: 6, mentalFocus: 7,
        notes: 'Good home meals and gym session.'
      },
      {
        daysAgo: 6, mealVariant: 'balanced-veg',
        waterLiters: 2.5, steps: 8900, exerciseMinutes: 35, exerciseType: 'Brisk Walk', sedentaryHours: 7,
        sleepHours: 7.5, sleepQuality: 'Good', sleepConsistency: 'Consistent',
        stressLevel: 4, mood: 'Energized', screenTimeHours: 6.5, mentalFocus: 8,
        notes: 'Took short standing breaks every hour.'
      },
      {
        daysAgo: 5, mealVariant: 'balanced-protein',
        waterLiters: 2.6, steps: 9600, exerciseMinutes: 45, exerciseType: 'Running', sedentaryHours: 6.5,
        sleepHours: 7.8, sleepQuality: 'Excellent', sleepConsistency: 'Consistent',
        stressLevel: 4, mood: 'Motivated', screenTimeHours: 5.5, mentalFocus: 8,
        notes: 'Felt light and energetic on evening run.'
      },
      {
        daysAgo: 4, mealVariant: 'balanced-veg',
        waterLiters: 2.4, steps: 7900, exerciseMinutes: 30, exerciseType: 'Yoga', sedentaryHours: 7.5,
        sleepHours: 7.2, sleepQuality: 'Good', sleepConsistency: 'Consistent',
        stressLevel: 4, mood: 'Calm', screenTimeHours: 6, mentalFocus: 8,
        notes: 'Stretching and calm breathing.'
      },
      {
        daysAgo: 3, mealVariant: 'moderate',
        waterLiters: 1.9, steps: 6100, exerciseMinutes: 20, exerciseType: 'Brisk Walk', sedentaryHours: 8.5,
        sleepHours: 6.3, sleepQuality: 'Fair', sleepConsistency: 'Moderate',
        stressLevel: 6, mood: 'Neutral', screenTimeHours: 8, mentalFocus: 6,
        notes: 'Slightly late bedtime.'
      },
      {
        daysAgo: 2, mealVariant: 'balanced-protein',
        waterLiters: 2.5, steps: 9300, exerciseMinutes: 45, exerciseType: 'Strength Training', sedentaryHours: 6.5,
        sleepHours: 7.6, sleepQuality: 'Good', sleepConsistency: 'Consistent',
        stressLevel: 4, mood: 'Energized', screenTimeHours: 6, mentalFocus: 8,
        notes: 'Strong workout and solid dinner.'
      },
      {
        daysAgo: 1, mealVariant: 'balanced-veg',
        waterLiters: 2.6, steps: 10200, exerciseMinutes: 50, exerciseType: 'Sports', sedentaryHours: 6,
        sleepHours: 7.9, sleepQuality: 'Excellent', sleepConsistency: 'Consistent',
        stressLevel: 3, mood: 'Focused', screenTimeHours: 5.5, mentalFocus: 9,
        notes: 'Hit water, steps, and sleep comfortably.'
      },
      {
        daysAgo: 0, mealVariant: 'moderate',
        waterLiters: 1.8, steps: 6900, exerciseMinutes: 25, exerciseType: 'Brisk Walk', sedentaryHours: 8.0,
        sleepHours: 6.5, sleepQuality: 'Fair', sleepConsistency: 'Moderate',
        stressLevel: 6, mood: 'Focused', screenTimeHours: 7.0, mentalFocus: 7,
        notes: 'Today so far — could use a bit more water and an evening walk.'
      }
    ];

    return templates.map((t) => {
      const date = daysAgoISO(t.daysAgo);
      return {
        id: `log-${date}`,
        date,
        nutrition: {
          meals: mealSet(t.mealVariant),
          notes: t.notes
        },
        hydration: {
          waterLiters: t.waterLiters,
          targetLiters: 2.5
        },
        activity: {
          steps: t.steps,
          exerciseMinutes: t.exerciseMinutes,
          exerciseType: t.exerciseType,
          sedentaryHours: t.sedentaryHours
        },
        sleep: {
          hours: t.sleepHours,
          quality: t.sleepQuality,
          consistency: t.sleepConsistency
        },
        mental: {
          stressLevel: t.stressLevel,
          mood: t.mood,
          screenTimeHours: t.screenTimeHours,
          mentalFocus: t.mentalFocus
        },
        updatedAt: new Date().toISOString()
      };
    });
  }

  function createDemoExternalLogs() {
    return [
      {
        id: 'ext-1',
        date: daysAgoISO(12),
        entryType: 'measured',
        weightKg: 72.4,
        restingHrBpm: 74,
        waistCm: 82.0,
        enduranceRating: 5,
        energyRating: 4,
        recoveryRating: 4,
        strengthFeel: 'Legs felt heavy after short sleep',
        sleepRecoveryNotes: 'Woke up tired during busy week.'
      },
      {
        id: 'ext-2',
        date: daysAgoISO(6),
        entryType: 'user-reported',
        weightKg: 71.9,
        restingHrBpm: 69,
        waistCm: 81.5,
        enduranceRating: 7,
        energyRating: 7,
        recoveryRating: 7,
        strengthFeel: 'More stamina on evening walks',
        sleepRecoveryNotes: '7+ hrs sleep stopped afternoon slump.'
      },
      {
        id: 'ext-3',
        date: daysAgoISO(1),
        entryType: 'measured',
        weightKg: 71.5,
        restingHrBpm: 66,
        waistCm: 81.0,
        enduranceRating: 8,
        energyRating: 8,
        recoveryRating: 8,
        strengthFeel: 'Felt fresh and strong after exercise',
        sleepRecoveryNotes: 'Waking up rested with steadier heartbeat.'
      }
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
