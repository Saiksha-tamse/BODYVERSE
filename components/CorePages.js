/**
 * BODYVERSE - Simplified Everyday Core Pages:
 * 1. DashboardPage ("Home")
 * 2. DigitalBodyPage ("My Body" — Interactive 6-System Body Visualization)
 * 3. TrackerPage ("Daily Log" — Smart Automatic Indian & Everyday Food Calculator)
 */

window.BodyverseCorePages = (function () {
  const { useState, useEffect } = React;
  const { Icon } = window.BodyverseIcons;
  const { AnatomyTwinSVG } = window.BodyverseAnatomy;
  const { LineTrendChart, RadarAlignmentChart } = window.BodyverseCharts;
  const { SYSTEMS, SYSTEM_ORDER } = window.BodyverseData;
  const FoodDB = window.BodyverseFoodDB;
  const Engine = window.BodyverseEngine;

  /* ========================================================================
     1. HOME (DASHBOARD)
     ======================================================================== */
  function DashboardPage({ profile, dailyLogs, onNavigate }) {
    const latestLog = dailyLogs[0] || window.BodyverseStorage.createEmptyDailyLog(null, profile);
    const analysis = Engine.analyzeBodySystems(latestLog, profile, dailyLogs);
    const recs = Engine.generateRecommendations(latestLog, profile);
    const [showRadar, setShowRadar] = useState(false);

    const nut = analysis.nutrition;
    const status = Engine.classifyState(analysis.pillars.overall);

    const last7 = [...dailyLogs].slice(0, 7).reverse();
    const chartLabels = last7.map((l) => l.date.slice(5));
    const trendDatasets = [
      {
        label: 'Daily Balance',
        data: last7.map((l) => Engine.scoreDayPillars(l, profile).overall),
        borderColor: '#22d3ee',
        backgroundColor: 'rgba(34, 211, 238, 0.12)',
        fill: true,
        tension: 0.35
      },
      {
        label: 'Sleep',
        data: last7.map((l) => Engine.scoreDayPillars(l, profile).sleep),
        borderColor: '#a855f7',
        tension: 0.35
      }
    ];

    const waterTarget = latestLog.hydration?.targetLiters || profile?.waterTargetLiters || 2.5;
    const waterPct = Math.min(100, Math.round(((latestLog.hydration?.waterLiters || 0) / waterTarget) * 100));

    return (
      <div className="space-y-6">
        {/* Friendly Welcome Banner */}
        <div className="bv-glass-bright rounded-3xl p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${status.badgeClass}`}>
                Today’s Summary: {status.label}
              </span>
              <span className="text-xs text-slate-400">Latest log: {latestLog.date}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Hi, <span className="bv-gradient-text">{profile?.name || 'there'}</span>
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Your daily habits are working together for a{' '}
              <strong className="text-white">{analysis.pillars.overall}/100</strong> overall daily balance.
              Tap <strong>My Body</strong> to see how your food, water, movement, and sleep affect each organ system.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('digital-body')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bv-btn-primary text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              <Icon name="eye" size={18} />
              <span>Explore My Body</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tracker')}
              className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bv-btn-secondary text-cyan-100 font-semibold text-sm flex items-center justify-center gap-2"
            >
              <Icon name="plus" size={17} />
              <span>Log Today</span>
            </button>
          </div>
        </div>

        {/* Today's 5 Everyday Habit Summaries */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          <div className="bv-glass rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">Water</span>
              <Icon name="droplets" size={17} className="text-cyan-400" />
            </div>
            <div className="text-2xl font-extrabold text-white">
              {latestLog.hydration?.waterLiters} <span className="text-xs font-normal text-slate-400">/ {waterTarget} L</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
                style={{ width: `${waterPct}%` }}
              />
            </div>
            <p className="text-xs text-cyan-300">{waterPct}% of your daily goal</p>
          </div>

          <div className="bv-glass rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">Food & Nutrition</span>
              <Icon name="utensils" size={17} className="text-emerald-400" />
            </div>
            <div className="text-2xl font-extrabold text-white">
              {nut.calories} <span className="text-xs font-normal text-slate-400">kcal est.</span>
            </div>
            <p className="text-xs text-emerald-300 font-medium">
              {nut.protein}g protein • {nut.carbs}g carbs
            </p>
            <p className="text-xs text-slate-400">{nut.balanceStatus}</p>
          </div>

          <div className="bv-glass rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">Movement</span>
              <Icon name="flame" size={17} className="text-blue-400" />
            </div>
            <div className="text-2xl font-extrabold text-white">
              {(latestLog.activity?.steps || 0).toLocaleString()} <span className="text-xs font-normal text-slate-400">steps</span>
            </div>
            <p className="text-xs text-blue-300 font-medium">
              {latestLog.activity?.exerciseMinutes} min {latestLog.activity?.exerciseType}
            </p>
            <p className="text-xs text-slate-400">Sitting: {latestLog.activity?.sedentaryHours} hrs</p>
          </div>

          <div className="bv-glass rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">Sleep</span>
              <Icon name="moon" size={17} className="text-violet-400" />
            </div>
            <div className="text-2xl font-extrabold text-white">
              {latestLog.sleep?.hours} <span className="text-xs font-normal text-slate-400">hrs</span>
            </div>
            <p className="text-xs text-violet-300 font-medium">Quality: {latestLog.sleep?.quality}</p>
            <p className="text-xs text-slate-400">Routine: {latestLog.sleep?.consistency}</p>
          </div>

          <div className="bv-glass rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">Stress & Mind</span>
              <Icon name="brain" size={17} className="text-rose-400" />
            </div>
            <div className="text-2xl font-extrabold text-white">
              {latestLog.mental?.stressLevel}/10 <span className="text-xs font-normal text-slate-400">stress</span>
            </div>
            <p className="text-xs text-slate-300">Mood: {latestLog.mental?.mood}</p>
            <p className="text-xs text-slate-400">Screens: {latestLog.mental?.screenTimeHours} hrs</p>
          </div>
        </div>

        {/* Simple Tips + Optional Detailed Trend */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bv-glass rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">Simple Tips for Today</h2>
                <p className="text-xs text-slate-400">Based directly on what you logged</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('recommendations')}
                className="text-xs font-semibold text-cyan-300 hover:text-cyan-200"
              >
                See all tips →
              </button>
            </div>

            <div className="space-y-3">
              {recs.slice(0, 3).map((rec) => (
                <div key={rec.id} className="rounded-xl bg-slate-900/75 border border-slate-800 p-3.5 space-y-1">
                  <div className="text-sm font-bold text-white">{rec.title}</div>
                  <p className="text-xs text-slate-300">{rec.triggerReason}</p>
                  <p className="text-xs text-emerald-300 font-medium">Try this: {rec.action}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bv-glass rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 className="text-base font-bold text-white">
                  {showRadar ? '6 Body Systems Overview' : 'This Week’s Habit Trend'}
                </h2>
                <p className="text-xs text-slate-400">
                  {showRadar ? 'Estimated support across your 6 body systems' : 'How your daily balance & sleep changed this week'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRadar(!showRadar)}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-cyan-200"
              >
                {showRadar ? 'Show Weekly Line' : 'Explore 6-System Chart'}
              </button>
            </div>

            {showRadar ? (
              <RadarAlignmentChart
                labels={SYSTEM_ORDER.map((id) => SYSTEMS[id].shortName)}
                values={SYSTEM_ORDER.map((id) => analysis.systemScores[id])}
                height={230}
              />
            ) : (
              <LineTrendChart labels={chartLabels} datasets={trendDatasets} height={230} />
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ========================================================================
     2. MY BODY — INTERACTIVE 6-SYSTEM BODY VISUALIZATION
     ======================================================================== */
  function DigitalBodyPage({ profile, dailyLogs, onNavigate }) {
    const baseLog = dailyLogs[0] || window.BodyverseStorage.createEmptyDailyLog(null, profile);
    const [selectedSystem, setSelectedSystem] = useState('cardiovascular');
    const [simMode, setSimMode] = useState(false);
    const [simOverrides, setSimOverrides] = useState({
      waterLiters: baseLog.hydration?.waterLiters ?? 2.0,
      sleepHours: baseLog.sleep?.hours ?? 7.0,
      steps: baseLog.activity?.steps ?? 7000,
      stressLevel: baseLog.mental?.stressLevel ?? 5,
      sedentaryHours: baseLog.activity?.sedentaryHours ?? 8.0
    });

    useEffect(() => {
      setSimOverrides({
        waterLiters: baseLog.hydration?.waterLiters ?? 2.0,
        sleepHours: baseLog.sleep?.hours ?? 7.0,
        steps: baseLog.activity?.steps ?? 7000,
        stressLevel: baseLog.mental?.stressLevel ?? 5,
        sedentaryHours: baseLog.activity?.sedentaryHours ?? 8.0
      });
    }, [baseLog.date, baseLog.updatedAt]);

    const effectiveLog = simMode
      ? {
          ...baseLog,
          hydration: { ...baseLog.hydration, waterLiters: Number(simOverrides.waterLiters) },
          sleep: { ...baseLog.sleep, hours: Number(simOverrides.sleepHours) },
          activity: {
            ...baseLog.activity,
            steps: Number(simOverrides.steps),
            sedentaryHours: Number(simOverrides.sedentaryHours)
          },
          mental: { ...baseLog.mental, stressLevel: Number(simOverrides.stressLevel) }
        }
      : baseLog;

    const analysis = Engine.analyzeBodySystems(effectiveLog, profile, dailyLogs);
    const sysMeta = SYSTEMS[selectedSystem];
    const sysInsight = analysis.insights[selectedSystem];

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              My Body — Explore Your 6 Systems
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Click any part of the body below to understand what it does, how your habits affect it, and which other systems it works with.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSimMode(!simMode)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
                simMode
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bv-btn-secondary text-slate-200'
              }`}
            >
              <Icon name="sliders" size={15} />
              <span>{simMode ? 'Hide What-If Sliders' : 'Try What-If Sliders'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tracker')}
              className="px-4 py-2 rounded-xl text-xs font-bold bv-btn-primary text-white"
            >
              Update Today’s Log
            </button>
          </div>
        </div>

        {/* Clear distinction notice */}
        <div className="bv-glass rounded-2xl px-4 py-3 border border-cyan-500/20 flex items-center gap-2.5 text-xs text-slate-300">
          <Icon name="info" size={16} className="text-cyan-400" />
          <span>
            <strong>Important:</strong> Everything shown here is an <strong>estimate based on your daily habits</strong> to help you learn—it is not a medical test or measurement.
          </span>
        </div>

        {simMode && (
          <div className="bv-glass-bright rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-300">
                Test How Changes Affect Your Body (Move any slider)
              </span>
              <button type="button" onClick={() => setSimMode(false)} className="text-xs text-slate-400 hover:text-white">
                Reset to Saved Day
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>Water</span><span className="font-bold text-cyan-300">{simOverrides.waterLiters} L</span>
                </div>
                <input type="range" min="0.5" max="4.0" step="0.1" value={simOverrides.waterLiters}
                  onChange={(e) => setSimOverrides({ ...simOverrides, waterLiters: Number(e.target.value) })}
                  className="w-full bv-slider" />
              </div>
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>Sleep</span><span className="font-bold text-violet-300">{simOverrides.sleepHours} hrs</span>
                </div>
                <input type="range" min="4.0" max="9.5" step="0.5" value={simOverrides.sleepHours}
                  onChange={(e) => setSimOverrides({ ...simOverrides, sleepHours: Number(e.target.value) })}
                  className="w-full bv-slider" />
              </div>
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>Steps</span><span className="font-bold text-blue-300">{simOverrides.steps.toLocaleString()}</span>
                </div>
                <input type="range" min="1500" max="14000" step="500" value={simOverrides.steps}
                  onChange={(e) => setSimOverrides({ ...simOverrides, steps: Number(e.target.value) })}
                  className="w-full bv-slider" />
              </div>
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>Sitting</span><span className="font-bold text-amber-300">{simOverrides.sedentaryHours} hrs</span>
                </div>
                <input type="range" min="2" max="13" step="0.5" value={simOverrides.sedentaryHours}
                  onChange={(e) => setSimOverrides({ ...simOverrides, sedentaryHours: Number(e.target.value) })}
                  className="w-full bv-slider" />
              </div>
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>Stress</span><span className="font-bold text-rose-300">{simOverrides.stressLevel}/10</span>
                </div>
                <input type="range" min="1" max="10" step="1" value={simOverrides.stressLevel}
                  onChange={(e) => setSimOverrides({ ...simOverrides, stressLevel: Number(e.target.value) })}
                  className="w-full bv-slider" />
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Body Visualization */}
          <div className="lg:col-span-5 bv-glass-bright rounded-3xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-400">
                {simMode ? 'What-If Preview' : `Synced to ${effectiveLog.date}`}
              </span>
              <span className={`text-xs px-2.5 py-1 rounded-full border font-semibold ${sysInsight.state.badgeClass}`}>
                {sysInsight.state.label}
              </span>
            </div>

            <AnatomyTwinSVG
              selectedSystem={selectedSystem}
              highlightedSystems={[selectedSystem, ...sysMeta.connectedSystems.map((c) => c.id)]}
              systemScores={analysis.systemScores}
              onSelectSystem={setSelectedSystem}
            />
          </div>

          {/* Clear Everyday System Explanation */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bv-glass rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: sysMeta.accentHex }} />
                    <h2 className="text-xl sm:text-2xl font-extrabold text-white">{sysMeta.name}</h2>
                  </div>
                  <p className="text-sm text-cyan-300 font-medium mt-0.5">{sysMeta.friendlyLabel}</p>
                </div>
                <div className="text-right">
                  <div className="text-xl font-extrabold text-white">{sysInsight.score}/100</div>
                  <div className="text-[11px] text-slate-400">Estimated Habit Support</div>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  What It Does
                </h3>
                <p className="text-sm text-slate-200 leading-relaxed">{sysMeta.basicFunction}</p>
              </div>

              <div className="rounded-2xl bg-cyan-500/10 border border-cyan-400/25 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300 mb-1">
                  Your Personal Insight Today
                </h3>
                <p className="text-sm text-white leading-relaxed">{sysInsight.userInsight}</p>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  How Your Daily Habits Affect It
                </h3>
                <ul className="space-y-2">
                  {sysInsight.possibleResponses.map((resp, idx) => (
                    <li key={idx} className="text-sm text-slate-200 flex items-start gap-2.5 bg-slate-900/55 rounded-xl p-3 border border-slate-800/80">
                      <Icon name="activity" size={15} className="text-cyan-400 mt-1" />
                      <span>{resp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/25 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-2">
                  Simple Things You Can Do Today
                </h3>
                <ul className="space-y-1.5 text-sm text-emerald-100">
                  {sysInsight.recommendations.map((rec, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Icon name="checkCircle" size={15} className="text-emerald-400 mt-0.5" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Connected Systems */}
            <div className="bv-glass rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Connected Body Systems (Click to Explore)</h3>
                <button
                  type="button"
                  onClick={() => onNavigate('connections')}
                  className="text-xs text-cyan-300 hover:text-cyan-200 font-semibold"
                >
                  See full map →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {sysMeta.connectedSystems.map((conn) => {
                  const target = SYSTEMS[conn.id];
                  return (
                    <button
                      key={conn.id}
                      type="button"
                      onClick={() => setSelectedSystem(conn.id)}
                      className="text-left rounded-xl bg-slate-900/75 border border-slate-800 hover:border-cyan-400/50 p-3 transition-all"
                    >
                      <div className="text-xs font-bold text-white flex items-center gap-1.5 mb-1">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: target.accentHex }} />
                        <span>{target.name} ({target.friendlyLabel})</span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{conn.reason}</p>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-500">{sysMeta.educationalNote}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ========================================================================
     3. DAILY LOG — SMART INDIAN & EVERYDAY FOOD NUTRITION CALCULATOR
     ======================================================================== */
  function TrackerPage({ profile, dailyLogs, onSaveLog, onNavigate }) {
    const todayStr = window.BodyverseData.daysAgoISO(0);
    const [selectedDate, setSelectedDate] = useState(dailyLogs[0]?.date || todayStr);

    const buildFormForDate = (dateStr) => {
      const found = dailyLogs.find((l) => l.date === dateStr);
      if (found) return JSON.parse(JSON.stringify(found));
      return window.BodyverseStorage.createEmptyDailyLog(dateStr, profile);
    };

    const [form, setForm] = useState(() => buildFormForDate(selectedDate));
    const [mealInput, setMealInput] = useState({
      mealType: 'Breakfast',
      foodId: 'idli',
      customName: '',
      quantity: 2,
      cookingMethod: 'standard'
    });
    const [foodSearch, setFoodSearch] = useState('');

    useEffect(() => {
      setForm(buildFormForDate(selectedDate));
    }, [selectedDate]);

    const preview = Engine.analyzeBodySystems(form, profile, dailyLogs);
    const nut = preview.nutrition;
    const waterTarget = form.hydration?.targetLiters || profile?.waterTargetLiters || 2.5;
    const waterPct = Math.min(100, Math.round(((form.hydration?.waterLiters || 0) / Math.max(0.5, waterTarget)) * 100));

    const filteredFoods = FoodDB.FOODS.filter((f) =>
      f.name.toLowerCase().includes(foodSearch.trim().toLowerCase()) ||
      f.category.toLowerCase().includes(foodSearch.trim().toLowerCase())
    );

    const handleAddFoodItem = () => {
      if (mealInput.foodId === 'custom' && !mealInput.customName.trim()) return;
      const currentMeals = Array.isArray(form.nutrition?.meals) ? form.nutrition.meals : [];
      const newItem = {
        id: `meal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        mealType: mealInput.mealType,
        foodId: mealInput.foodId,
        customName: mealInput.foodId === 'custom' ? mealInput.customName.trim() : '',
        quantity: Math.max(0.25, Number(mealInput.quantity || 1)),
        cookingMethod: mealInput.cookingMethod
      };
      setForm({
        ...form,
        nutrition: {
          ...form.nutrition,
          meals: [...currentMeals, newItem]
        }
      });
      if (mealInput.foodId === 'custom') {
        setMealInput({ ...mealInput, customName: '' });
      }
    };

    const handleAddPresetMeal = (preset) => {
      const currentMeals = Array.isArray(form.nutrition?.meals) ? form.nutrition.meals : [];
      const added = preset.items.map((it, idx) => ({
        id: `preset-${Date.now()}-${idx}`,
        mealType: preset.mealType,
        foodId: it.foodId,
        quantity: it.quantity,
        cookingMethod: it.cookingMethod
      }));
      setForm({
        ...form,
        nutrition: {
          ...form.nutrition,
          meals: [...currentMeals, ...added]
        }
      });
    };

    const handleRemoveFoodItem = (itemId) => {
      const currentMeals = Array.isArray(form.nutrition?.meals) ? form.nutrition.meals : [];
      setForm({
        ...form,
        nutrition: {
          ...form.nutrition,
          meals: currentMeals.filter((m) => m.id !== itemId)
        }
      });
    };

    const addWater = (delta) => {
      const nextVal = Math.max(0, Math.min(6, Number((Number(form.hydration.waterLiters || 0) + delta).toFixed(2))));
      setForm({ ...form, hydration: { ...form.hydration, waterLiters: nextVal } });
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      onSaveLog(form);
    };

    const selectedFoodMeta = FoodDB.findFoodById(mealInput.foodId);

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Daily Log</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Just tell us what you ate and how your day went — BODYVERSE calculates nutrition and body effects for you.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2 w-fit">
            <Icon name="calendar" size={16} className="text-cyan-400" />
            <input
              type="date"
              value={selectedDate}
              max={todayStr}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-xs sm:text-sm text-white focus:outline-none"
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-5">
            {/* 1. SMART NUTRITION ANALYSIS (NO MANUAL MACROS!) */}
            <div className="bv-glass-bright rounded-3xl p-5 space-y-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <Icon name="utensils" size={18} className="text-emerald-400" />
                  <span>What Did You Eat Today? (Smart Food Analyzer)</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Pick your meal, food item, and portion size — Calories, Protein, Carbs, Fats, and meal balance are calculated automatically.
                </p>
              </div>

              {/* Automatic Nutrition Readout */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl bg-slate-950/75 border border-slate-800 p-3 text-center">
                  <div className="text-[11px] text-slate-400">Calories (est.)</div>
                  <div className="text-xl font-extrabold text-white">{nut.calories} <span className="text-xs font-normal text-slate-400">kcal</span></div>
                </div>
                <div className="rounded-2xl bg-slate-950/75 border border-slate-800 p-3 text-center">
                  <div className="text-[11px] text-slate-400">Protein</div>
                  <div className="text-xl font-extrabold text-emerald-300">{nut.protein} g</div>
                </div>
                <div className="rounded-2xl bg-slate-950/75 border border-slate-800 p-3 text-center">
                  <div className="text-[11px] text-slate-400">Carbohydrates</div>
                  <div className="text-xl font-extrabold text-cyan-300">{nut.carbs} g</div>
                </div>
                <div className="rounded-2xl bg-slate-950/75 border border-slate-800 p-3 text-center">
                  <div className="text-[11px] text-slate-400">Fats & Fiber</div>
                  <div className="text-sm font-bold text-slate-200 mt-1">{nut.fats}g fat • {nut.fiber}g fiber</div>
                </div>
              </div>

              <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 px-3.5 py-2.5 text-xs text-emerald-100">
                <strong>Meal Summary ({nut.balanceStatus}):</strong> {nut.nutritionSummary}
              </div>

              {/* Food Adder Form */}
              <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">1. Meal Type</label>
                    <select
                      value={mealInput.mealType}
                      onChange={(e) => setMealInput({ ...mealInput, mealType: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    >
                      <option value="Breakfast">Breakfast</option>
                      <option value="Lunch">Lunch</option>
                      <option value="Snacks">Snacks</option>
                      <option value="Dinner">Dinner</option>
                    </select>
                  </div>

                  <div className="lg:col-span-2">
                    <label className="block text-slate-300 font-semibold mb-1">2. Choose Food Item (or search)</label>
                    <div className="space-y-1.5">
                      <input
                        type="text"
                        value={foodSearch}
                        onChange={(e) => setFoodSearch(e.target.value)}
                        placeholder="Search: idli, dosa, chapati, dal, paneer, egg..."
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white text-xs"
                      />
                      <select
                        value={mealInput.foodId}
                        onChange={(e) => setMealInput({ ...mealInput, foodId: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                      >
                        {filteredFoods.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.name} (per {f.unit} • ~{f.calories} kcal)
                          </option>
                        ))}
                        <option value="custom">+ Other / Custom food I ate</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      3. Quantity {selectedFoodMeta ? `(${selectedFoodMeta.unit}s)` : ''}
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0.25"
                      max="15"
                      value={mealInput.quantity}
                      onChange={(e) => setMealInput({ ...mealInput, quantity: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                </div>

                {mealInput.foodId === 'custom' && (
                  <div className="text-xs">
                    <label className="block text-slate-300 font-semibold mb-1">Type what you ate</label>
                    <input
                      type="text"
                      value={mealInput.customName}
                      onChange={(e) => setMealInput({ ...mealInput, customName: e.target.value })}
                      placeholder="e.g., Moong dal chilla or Vegetable sandwich"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-xs">
                  <div className="flex-1">
                    <label className="block text-slate-300 font-semibold mb-1">Cooking Style (Optional)</label>
                    <select
                      value={mealInput.cookingMethod}
                      onChange={(e) => setMealInput({ ...mealInput, cookingMethod: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    >
                      {FoodDB.COOKING_METHODS.map((m) => (
                        <option key={m.id} value={m.id}>{m.label}</option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddFoodItem}
                    className="px-5 py-2.5 rounded-xl bv-btn-primary text-white font-bold flex items-center justify-center gap-1.5"
                  >
                    <Icon name="plus" size={15} />
                    <span>Add Food to {mealInput.mealType}</span>
                  </button>
                </div>

                {/* One-Tap Indian Meal Presets */}
                <div className="pt-2 border-t border-slate-800">
                  <div className="text-[11px] text-slate-400 mb-1.5 font-semibold">Quick Add Common Meals:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {FoodDB.QUICK_MEAL_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => handleAddPresetMeal(preset)}
                        className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 hover:border-cyan-400 text-[11px] text-cyan-200 transition-colors"
                      >
                        + {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Logged Meals List Grouped by Meal Type */}
              {nut.items.length > 0 && (
                <div className="space-y-2.5">
                  <div className="text-xs font-bold text-slate-300">Foods Logged Today ({nut.items.length} items)</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {nut.items.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl bg-slate-900/80 border border-slate-800 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <div className="font-bold text-white">
                            {item.quantity} × {item.displayName}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {item.mealType} • {item.calories} kcal • {item.protein}g P • {item.carbs}g C
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveFoodItem(item.id)}
                          className="p-1.5 text-slate-500 hover:text-rose-400"
                          title="Remove food"
                        >
                          <Icon name="trash2" size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 2. WATER */}
            <div className="bv-glass rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Icon name="droplets" size={18} className="text-cyan-400" />
                  <span>Water You Drank Today</span>
                </h2>
                <span className="text-xs font-semibold text-cyan-300">{waterPct}% of goal</span>
              </div>
              <p className="text-xs text-slate-400">
                1 regular glass is about 0.25 L. Staying hydrated helps digestion, energy, and blood flow.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Water (Litres)</label>
                  <input
                    type="number" step="any" min="0" max="8"
                    value={form.hydration.waterLiters}
                    onChange={(e) => setForm({ ...form, hydration: { ...form.hydration, waterLiters: Number(e.target.value) } })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Your Daily Water Goal (Litres)</label>
                  <input
                    type="number" step="any" min="1" max="6"
                    value={form.hydration.targetLiters}
                    onChange={(e) => setForm({ ...form, hydration: { ...form.hydration, targetLiters: Number(e.target.value) } })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {[0.25, 0.5, -0.25].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => addWater(d)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-semibold text-cyan-200"
                  >
                    {d > 0 ? `+${d} L (1 glass)` : `${d} L`}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. MOVEMENT & SITTING */}
            <div className="bv-glass rounded-2xl p-5 space-y-3">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Icon name="flame" size={18} className="text-blue-400" />
                <span>Movement & Sitting Time</span>
              </h2>
              <p className="text-xs text-slate-400">
                Both exercise and how long you sit affect your heart, lungs, muscles, and joints.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Daily Steps (approx.)</label>
                  <input
                    type="number" step="1" min="0" max="40000"
                    value={form.activity.steps}
                    onChange={(e) => setForm({ ...form, activity: { ...form.activity, steps: Number(e.target.value) } })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Exercise Time (minutes)</label>
                  <input
                    type="number" step="1" min="0" max="300"
                    value={form.activity.exerciseMinutes}
                    onChange={(e) => setForm({ ...form, activity: { ...form.activity, exerciseMinutes: Number(e.target.value) } })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Type of Activity</label>
                  <select
                    value={form.activity.exerciseType}
                    onChange={(e) => setForm({ ...form, activity: { ...form.activity, exerciseType: e.target.value } })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
                  >
                    <option value="None">None / Rest Day</option>
                    <option value="Brisk Walk">Brisk Walk</option>
                    <option value="Running">Running</option>
                    <option value="Strength Training">Strength / Gym</option>
                    <option value="Cycling">Cycling</option>
                    <option value="Yoga">Yoga / Stretching</option>
                    <option value="Sports">Sports / Badminton / Cricket</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Total Hours Spent Sitting</label>
                  <input
                    type="number" step="any" min="0" max="18"
                    value={form.activity.sedentaryHours}
                    onChange={(e) => setForm({ ...form, activity: { ...form.activity, sedentaryHours: Number(e.target.value) } })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
                  />
                </div>
              </div>
            </div>

            {/* 4. SLEEP & 5. STRESS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bv-glass rounded-2xl p-5 space-y-3">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Icon name="moon" size={18} className="text-violet-400" />
                  <span>Last Night’s Sleep</span>
                </h2>
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Hours Slept</label>
                    <input
                      type="number" step="any" min="1" max="14"
                      value={form.sleep.hours}
                      onChange={(e) => setForm({ ...form, sleep: { ...form.sleep, hours: Number(e.target.value) } })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">How Restful Was It?</label>
                    <select
                      value={form.sleep.quality}
                      onChange={(e) => setForm({ ...form, sleep: { ...form.sleep, quality: e.target.value } })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
                    >
                      <option value="Excellent">Very Refreshing</option>
                      <option value="Good">Good</option>
                      <option value="Fair">Okay / Light</option>
                      <option value="Poor">Tired / Interrupted</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Bedtime Routine</label>
                    <select
                      value={form.sleep.consistency}
                      onChange={(e) => setForm({ ...form, sleep: { ...form.sleep, consistency: e.target.value } })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
                    >
                      <option value="Consistent">Steady bedtime</option>
                      <option value="Moderate">Mostly steady</option>
                      <option value="Irregular">Late or changing</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="bv-glass rounded-2xl p-5 space-y-3">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Icon name="brain" size={18} className="text-rose-400" />
                  <span>Stress, Mood & Screens</span>
                </h2>
                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between text-slate-300 font-semibold mb-1">
                      <span>Stress Today (1 Calm – 10 High)</span>
                      <span className="text-rose-300 font-bold">{form.mental.stressLevel}/10</span>
                    </div>
                    <input
                      type="range" min="1" max="10"
                      value={form.mental.stressLevel}
                      onChange={(e) => setForm({ ...form, mental: { ...form.mental, stressLevel: Number(e.target.value) } })}
                      className="w-full bv-slider"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Overall Mood</label>
                    <select
                      value={form.mental.mood}
                      onChange={(e) => setForm({ ...form, mental: { ...form.mental, mood: e.target.value } })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
                    >
                      <option value="Energized">Energized</option>
                      <option value="Focused">Focused</option>
                      <option value="Calm">Calm</option>
                      <option value="Neutral">Normal / Neutral</option>
                      <option value="Tired">Tired</option>
                      <option value="Stressed">Stressed</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Phone / Laptop Screen Hours</label>
                    <input
                      type="number" step="any" min="0" max="18"
                      value={form.mental.screenTimeHours}
                      onChange={(e) => setForm({ ...form, mental: { ...form.mental, screenTimeHours: Number(e.target.value) } })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-7 py-3.5 rounded-2xl bv-btn-primary text-white font-bold text-sm flex items-center gap-2"
              >
                <Icon name="checkCircle" size={18} />
                <span>Save My Day ({selectedDate})</span>
              </button>
            </div>
          </div>

          {/* Right Live Summary Sidebar */}
          <div className="lg:col-span-4 bv-glass-bright rounded-3xl p-5 sticky top-20 space-y-4">
            <div>
              <span className="text-xs font-semibold text-cyan-300">Live Body Preview</span>
              <h3 className="text-lg font-extrabold text-white mt-0.5">
                Today’s Balance: {preview.pillars.overall}/100
              </h3>
            </div>

            <div className="space-y-2.5">
              {SYSTEM_ORDER.map((sysId) => {
                const sys = SYSTEMS[sysId];
                const score = preview.systemScores[sysId];
                return (
                  <div key={sysId} className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-bold text-white">{sys.friendlyLabel}</span>
                      <span className="text-slate-300">{preview.insights[sysId].state.label}</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${score}%`, backgroundColor: sys.accentHex }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                onSaveLog(form);
                onNavigate('digital-body');
              }}
              className="w-full py-3 rounded-xl bv-btn-secondary text-cyan-200 font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <span>Save & See Inside My Body</span>
              <Icon name="arrowRight" size={14} />
            </button>
          </div>
        </form>
      </div>
    );
  }

  return { DashboardPage, DigitalBodyPage, TrackerPage };
})();
