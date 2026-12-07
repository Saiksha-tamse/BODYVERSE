/**
 * BODYVERSE - Core Pages:
 * 1. Home (DashboardPage)
 * 2. My Body Insights (DigitalBodyPage)
 * 3. Daily Log (TrackerPage: Guided Meals -> Habits -> 5-Category Recommendations)
 */

window.BodyverseCorePages = (function () {
  const { useState, useEffect } = React;
  const { Icon } = window.BodyverseIcons;
  const { AnatomyTwinSVG } = window.BodyverseAnatomy;
  const { SmartNutritionCard } = window.BodyverseNutritionUI;
  const { SYSTEMS } = window.BodyverseData;
  const Engine = window.BodyverseEngine;

  /* ========================================================================
     1. HOME (CLEAN DASHBOARD)
     ======================================================================== */
  function DashboardPage({ profile, dailyLogs, routine, theme, onNavigate }) {
    const todayStr = window.BodyverseData.daysAgoISO(0);
    const hasLogs = dailyLogs && dailyLogs.length > 0;
    const latestLog = hasLogs ? dailyLogs[0] : null;
    const nut = latestLog ? Engine.getResolvedNutrition(latestLog, profile) : null;
    const sleepEst = latestLog
      ? Engine.estimateSleepQuality(latestLog.sleep?.hours, latestLog.sleep?.consistency, latestLog.mental?.screenTimeHours)
      : null;
    const fiveRecs = latestLog ? Engine.generateFiveCategoryRecommendations(latestLog, profile) : [];

    const waterTarget = latestLog?.hydration?.targetLiters || profile?.waterTargetLiters || 2.5;
    const routineItems = routine?.items || [];
    const routineDone = routineItems.filter((i) => routine?.statusByDate?.[todayStr]?.[i.id] === 'completed').length;

    return (
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="bv-card-accent rounded-3xl p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            <h1 className="text-2xl sm:text-3xl font-extrabold bv-text">
              Hi, {profile?.name || 'there'}
            </h1>
            <p className="text-sm bv-muted leading-relaxed">
              {hasLogs
                ? `Showing your latest summary from ${latestLog.date}. Every meal, glass of water, and walk shapes how your body feels.`
                : 'Welcome to BODYVERSE! Log your first meal and daily habits to unlock personalized insights and trends.'}
            </p>
            {profile?.medicalConditions?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {profile.medicalConditions.map((c) => (
                  <span key={c} className="bv-badge-lavender text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                    Note: {c}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('tracker')}
              className="px-5 py-3 rounded-2xl bv-btn-primary text-sm flex items-center gap-2"
            >
              <Icon name="plus" size={16} />
              <span>{hasLogs ? 'Log Today' : 'Start Daily Log'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('digital-body')}
              className="px-4 py-3 rounded-2xl bv-btn-secondary text-sm font-semibold flex items-center gap-2"
            >
              <Icon name="eye" size={16} className="text-[#35C6B0]" />
              <span>My Body Insights</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('companion')}
              className="px-4 py-3 rounded-2xl bv-btn-secondary text-sm font-semibold flex items-center gap-2"
            >
              <Icon name="bot" size={16} className="text-[#A99AEF]" />
              <span>Ask AI Companion</span>
            </button>
          </div>
        </div>

        {/* 5 Clean Daily Snapshot Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          <button type="button" onClick={() => onNavigate('tracker')} className="bv-card rounded-2xl p-4 text-left hover:border-[#35C6B0] transition-all">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold bv-muted">Food</span>
              <Icon name="utensils" size={16} className="text-[#35C6B0]" />
            </div>
            <div className="text-lg font-extrabold bv-text">
              {nut && nut.hasLoggedMeals ? `${nut.totalCalories} kcal` : 'Not logged'}
            </div>
            <p className="text-xs bv-muted mt-0.5">
              {nut && nut.hasLoggedMeals ? `${nut.totalProtein}g P • ${nut.totalCarbs}g C` : 'Tap to add meals'}
            </p>
          </button>

          <button type="button" onClick={() => onNavigate('tracker')} className="bv-card rounded-2xl p-4 text-left hover:border-[#35C6B0] transition-all">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold bv-muted">Water</span>
              <Icon name="droplets" size={16} className="text-[#35C6B0]" />
            </div>
            <div className="text-lg font-extrabold bv-text">
              {latestLog ? `${latestLog.hydration?.waterLiters} / ${waterTarget} L` : `-- / ${waterTarget} L`}
            </div>
            <p className="text-xs bv-muted mt-0.5">
              {latestLog && latestLog.hydration?.waterLiters >= waterTarget * 0.85 ? 'On track' : 'Drink steadily'}
            </p>
          </button>

          <button type="button" onClick={() => onNavigate('tracker')} className="bv-card rounded-2xl p-4 text-left hover:border-[#35C6B0] transition-all">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold bv-muted">Sleep Quality</span>
              <Icon name="moon" size={16} className="text-[#A99AEF]" />
            </div>
            <div className="text-lg font-extrabold bv-text">
              {latestLog ? `${latestLog.sleep?.hours} hrs` : '-- hrs'}
            </div>
            <p className="text-xs bv-muted mt-0.5">
              {sleepEst ? sleepEst.label : 'Auto-estimated'}
            </p>
          </button>

          <button type="button" onClick={() => onNavigate('tracker')} className="bv-card rounded-2xl p-4 text-left hover:border-[#35C6B0] transition-all">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold bv-muted">Movement</span>
              <Icon name="flame" size={16} className="text-[#F2B880]" />
            </div>
            <div className="text-lg font-extrabold bv-text">
              {latestLog ? `${(latestLog.activity?.steps || 0).toLocaleString()} steps` : '-- steps'}
            </div>
            <p className="text-xs bv-muted mt-0.5">
              {latestLog ? `${latestLog.activity?.exerciseMinutes} min exercise` : 'Log movement'}
            </p>
          </button>

          <button type="button" onClick={() => onNavigate('tracker')} className="bv-card rounded-2xl p-4 text-left hover:border-[#35C6B0] transition-all">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold bv-muted">Screen Time</span>
              <Icon name="eye" size={16} className="text-[#A99AEF]" />
            </div>
            <div className="text-lg font-extrabold bv-text">
              {latestLog ? `${latestLog.mental?.screenTimeHours} hrs` : '-- hrs'}
            </div>
            <p className="text-xs bv-muted mt-0.5">
              {latestLog ? `Mood: ${latestLog.mental?.mood}` : 'Log screen time'}
            </p>
          </button>
        </div>

        {/* Recommendations Preview or Getting Started Card */}
        {hasLogs ? (
          <div className="bv-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold bv-text">Your Lifestyle Check ({latestLog.date})</h2>
                <p className="text-xs bv-muted">5 core areas based on your latest record</p>
              </div>
              <button type="button" onClick={() => onNavigate('tracker')} className="text-xs font-bold text-[#0F8B79] dark:text-[#35C6B0] hover:underline">
                Edit Log →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {fiveRecs.slice(0, 3).map((rec) => (
                <div key={rec.id} className="bv-card-soft rounded-2xl p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold bv-text">{rec.category}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      rec.tone === 'teal' ? 'bv-badge-teal' : rec.tone === 'lavender' ? 'bv-badge-lavender' : 'bv-badge-peach'
                    }`}>
                      {rec.status}
                    </span>
                  </div>
                  <p className="text-xs bv-muted">{rec.suggestion}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bv-card rounded-3xl p-6 text-center space-y-3">
            <h2 className="text-lg font-bold bv-text">Ready for your first day?</h2>
            <p className="text-sm bv-muted max-w-md mx-auto">
              Log what you ate for breakfast or lunch, how much water you drank, and your sleep — it takes less than a minute!
            </p>
            <button type="button" onClick={() => onNavigate('tracker')} className="px-6 py-2.5 rounded-xl bv-btn-primary text-sm">
              Log Today’s Meals & Habits
            </button>
          </div>
        )}

        {/* Quick Links to Routine & Future Trends */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button type="button" onClick={() => onNavigate('future-trends')} className="bv-card rounded-2xl p-5 text-left hover:border-[#35C6B0] flex items-center justify-between">
            <div>
              <div className="text-sm font-bold bv-text">Future Health Trends</div>
              <div className="text-xs bv-muted mt-0.5">See 7, 30 & 90-day projections and test "What If I Continue?"</div>
            </div>
            <Icon name="trendingUp" size={20} className="text-[#35C6B0]" />
          </button>
          <button type="button" onClick={() => onNavigate('routine')} className="bv-card rounded-2xl p-5 text-left hover:border-[#A99AEF] flex items-center justify-between">
            <div>
              <div className="text-sm font-bold bv-text flex items-center gap-2">
                <span>My Daily Routine</span>
                <span className="text-[10px] bv-badge-lavender px-2 py-0.5 rounded-full">Optional</span>
              </div>
              <div className="text-xs bv-muted mt-0.5">
                {routineItems.length > 0 ? `${routineDone}/${routineItems.length} routine activities done today` : 'Create an optional daily schedule'}
              </div>
            </div>
            <Icon name="clock" size={20} className="text-[#A99AEF]" />
          </button>
        </div>
      </div>
    );
  }

  /* ========================================================================
     2. MY BODY INSIGHTS (RENAMED FROM MY DIGITAL BODY)
     ======================================================================== */
  function DigitalBodyPage({ profile, dailyLogs, theme, onNavigate }) {
    const { ImpactMapSection, ConnectionsSection } = window.BodyverseInnovationPages;
    const baseLog = dailyLogs[0] || window.BodyverseStorage.createEmptyDailyLog(null, profile);

    const [subTab, setSubTab] = useState('systems');
    const [selectedSystem, setSelectedSystem] = useState('cardiovascular');
    const [simMode, setSimMode] = useState(false);
    const [simOverrides, setSimOverrides] = useState({
      waterLiters: baseLog.hydration?.waterLiters ?? 2.0,
      sleepHours: baseLog.sleep?.hours ?? 7.0,
      steps: baseLog.activity?.steps ?? 7000,
      stressLevel: baseLog.mental?.stressLevel ?? 5,
      sedentaryHours: baseLog.activity?.sedentaryHours ?? 7.5
    });

    useEffect(() => {
      setSimOverrides({
        waterLiters: baseLog.hydration?.waterLiters ?? 2.0,
        sleepHours: baseLog.sleep?.hours ?? 7.0,
        steps: baseLog.activity?.steps ?? 7000,
        stressLevel: baseLog.mental?.stressLevel ?? 5,
        sedentaryHours: baseLog.activity?.sedentaryHours ?? 7.5
      });
    }, [baseLog.date, baseLog.updatedAt]);

    const effectiveLog = simMode
      ? {
          ...baseLog,
          hydration: { ...baseLog.hydration, waterLiters: Number(simOverrides.waterLiters) },
          sleep: { ...baseLog.sleep, hours: Number(simOverrides.sleepHours) },
          activity: { ...baseLog.activity, steps: Number(simOverrides.steps), sedentaryHours: Number(simOverrides.sedentaryHours) },
          mental: { ...baseLog.mental, stressLevel: Number(simOverrides.stressLevel) }
        }
      : baseLog;

    const analysis = Engine.analyzeBodySystems(effectiveLog, profile);
    const sysMeta = SYSTEMS[selectedSystem];
    const sysInsight = analysis.insights[selectedSystem];

    return (
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold bv-text">My Body Insights</h1>
            <p className="text-xs sm:text-sm bv-muted mt-1">
              Understand how your everyday meals, water, sleep, and movement affect your body systems.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 bv-card p-1.5 rounded-2xl">
            {[
              { id: 'systems', label: '6 Body Systems' },
              { id: 'impact', label: 'How Habits Affect You' },
              { id: 'connections', label: 'System Connections' }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  subTab === t.id ? 'bg-[#35C6B0] text-[#171B35]' : 'bv-muted hover:bv-text'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bv-badge-lavender rounded-2xl px-4 py-3 flex items-start gap-2.5 text-xs">
          <Icon name="info" size={16} className="mt-0.5" />
          <span>
            <strong>Habit-based estimates:</strong> Insights below are educational estimates from your logged lifestyle habits — not medical test results.
          </span>
        </div>

        {subTab === 'systems' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setSimMode(!simMode)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 ${
                  simMode ? 'bv-btn-primary' : 'bv-btn-secondary'
                }`}
              >
                <Icon name="sliders" size={14} />
                <span>{simMode ? 'Testing "What-If" Changes (Reset)' : 'Test "What-If" Habit Changes'}</span>
              </button>
              <button type="button" onClick={() => onNavigate('tracker')} className="text-xs font-bold text-[#0F8B79] dark:text-[#35C6B0] hover:underline">
                Update Today’s Log →
              </button>
            </div>

            {simMode && (
              <div className="bv-card-accent rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
                {[
                  { label: 'Water', val: `${simOverrides.waterLiters} L`, min: 0.5, max: 4, step: 0.1, key: 'waterLiters' },
                  { label: 'Sleep', val: `${simOverrides.sleepHours} hrs`, min: 4, max: 9.5, step: 0.5, key: 'sleepHours' },
                  { label: 'Steps', val: simOverrides.steps.toLocaleString(), min: 1500, max: 14000, step: 500, key: 'steps' },
                  { label: 'Sitting', val: `${simOverrides.sedentaryHours} hrs`, min: 2, max: 13, step: 0.5, key: 'sedentaryHours' },
                  { label: 'Stress', val: `${simOverrides.stressLevel}/10`, min: 1, max: 10, step: 1, key: 'stressLevel' }
                ].map((sl) => (
                  <div key={sl.key}>
                    <div className="flex justify-between mb-1 font-semibold">
                      <span>{sl.label}</span>
                      <span className="text-[#35C6B0]">{sl.val}</span>
                    </div>
                    <input
                      type="range" min={sl.min} max={sl.max} step={sl.step}
                      value={simOverrides[sl.key]}
                      onChange={(e) => setSimOverrides({ ...simOverrides, [sl.key]: Number(e.target.value) })}
                      className="w-full bv-slider"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 bv-card rounded-3xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase bv-muted">
                      {simMode ? 'What-If Preview' : dailyLogs.length > 0 ? `Based on ${effectiveLog.date}` : 'Preview'}
                    </span>
                    <h2 className="text-base font-bold bv-text">Tap any system</h2>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${sysInsight.state.badgeClass}`}>
                    {sysInsight.state.shortLabel}
                  </span>
                </div>
                <AnatomyTwinSVG
                  selectedSystem={selectedSystem}
                  highlightedSystems={[selectedSystem, ...sysMeta.connectedSystems.map((c) => c.id)]}
                  systemScores={analysis.systemScores}
                  onSelectSystem={setSelectedSystem}
                  showStatusDots={true}
                  theme={theme}
                />
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div className="bv-card rounded-3xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: sysMeta.accentHex }} />
                        <h2 className="text-xl sm:text-2xl font-extrabold bv-text">{sysMeta.name}</h2>
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-[#0F8B79] dark:text-[#35C6B0] mt-0.5">{sysMeta.tagline}</p>
                    </div>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${sysInsight.state.badgeClass}`}>
                      {sysInsight.state.label}
                    </span>
                  </div>

                  <div className="bv-card-soft rounded-2xl p-4">
                    <h3 className="text-xs font-bold uppercase bv-muted mb-1">What It Does</h3>
                    <p className="text-sm bv-text leading-relaxed">{sysMeta.basicFunction}</p>
                  </div>

                  <div className="bv-badge-teal rounded-2xl p-4 space-y-1.5">
                    <h3 className="text-xs font-bold uppercase">Based on Your Habits</h3>
                    <p className="text-sm font-semibold">{sysInsight.userInsight}</p>
                    <ul className="space-y-1 text-xs">
                      {sysInsight.possibleResponses.map((resp, idx) => (
                        <li key={idx}>• {resp}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bv-card-soft rounded-2xl p-4">
                      <h3 className="text-xs font-bold uppercase bv-muted mb-2">Daily Habits That Affect It</h3>
                      <ul className="space-y-1.5 text-xs bv-muted">
                        {sysMeta.influencingFactors.map((f, i) => <li key={i}>• {f}</li>)}
                      </ul>
                    </div>
                    <div className="bv-badge-teal rounded-2xl p-4">
                      <h3 className="text-xs font-bold uppercase mb-2">Simple Tips</h3>
                      <ul className="space-y-1.5 text-xs">
                        {sysInsight.recommendations.map((rec, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <Icon name="checkCircle" size={14} className="mt-0.5" />
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="bv-card rounded-3xl p-5">
                  <h3 className="text-sm font-bold bv-text mb-3">Connected Body Systems</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {sysMeta.connectedSystems.map((conn) => {
                      const target = SYSTEMS[conn.id];
                      return (
                        <button
                          key={conn.id}
                          type="button"
                          onClick={() => setSelectedSystem(conn.id)}
                          className="text-left bv-card-soft rounded-xl p-3 hover:border-[#35C6B0] transition-all"
                        >
                          <div className="text-xs font-bold bv-text flex items-center gap-1.5 mb-1">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: target.accentHex }} />
                            {target.name}
                          </div>
                          <p className="text-[11px] bv-muted leading-relaxed">{conn.reason}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {subTab === 'impact' && <ImpactMapSection profile={profile} dailyLogs={dailyLogs} theme={theme} />}
        {subTab === 'connections' && <ConnectionsSection profile={profile} dailyLogs={dailyLogs} />}
      </div>
    );
  }

  /* ========================================================================
     3. DAILY LOG PAGE (GUIDED: MEALS -> HABITS -> 5-CATEGORY RECOMMENDATIONS)
     ======================================================================== */
  function TrackerPage({ profile, dailyLogs, initialDate, onSaveLog, onNotify, onNavigate }) {
    const todayStr = window.BodyverseData.daysAgoISO(0);
    const [selectedDate, setSelectedDate] = useState(initialDate || todayStr);
    const [logStage, setLogStage] = useState('meals'); // 'meals' | 'habits' | 'recommendations'

    const buildFormForDate = (dateStr) => {
      const found = dailyLogs.find((l) => l.date === dateStr);
      return found ? JSON.parse(JSON.stringify(found)) : window.BodyverseStorage.createEmptyDailyLog(dateStr, profile);
    };

    const [form, setForm] = useState(() => buildFormForDate(selectedDate));

    useEffect(() => {
      if (initialDate) setSelectedDate(initialDate);
    }, [initialDate]);

    useEffect(() => {
      setForm(buildFormForDate(selectedDate));
    }, [selectedDate]);

    const autoSleepEst = Engine.estimateSleepQuality(form.sleep?.hours, form.sleep?.consistency, form.mental?.screenTimeHours);
    const waterTarget = form.hydration?.targetLiters || profile?.waterTargetLiters || 2.5;
    const waterPct = Math.min(100, Math.round(((form.hydration?.waterLiters || 0) / Math.max(0.5, waterTarget)) * 100));
    const fiveRecs = Engine.generateFiveCategoryRecommendations(form, profile);

    const handleMealsChange = (nextMeals) => {
      const updated = { ...form, meals: nextMeals };
      setForm(updated);
      onSaveLog(updated); // Auto-persist meals immediately per date without overwriting other dates
    };

    const handleSaveHabitsAndProceed = (e) => {
      e.preventDefault();
      onSaveLog(form);
      setLogStage('recommendations');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const addWater = (delta) => {
      const nextVal = Math.max(0, Math.min(6, Number((Number(form.hydration.waterLiters || 0) + delta).toFixed(2))));
      setForm({ ...form, hydration: { ...form.hydration, waterLiters: nextVal } });
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold bv-text">Daily Log</h1>
            <p className="text-xs sm:text-sm bv-muted mt-1">
              Each date is saved separately so your past records stay safe.
            </p>
          </div>

          <div className="flex items-center gap-2 bv-card rounded-xl px-3 py-2">
            <Icon name="calendar" size={16} className="text-[#35C6B0]" />
            <input
              type="date"
              value={selectedDate}
              max={todayStr}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-xs sm:text-sm bv-text focus:outline-none"
            />
          </div>
        </div>

        {/* Clear 3-Stage Flow Indicator */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'meals', label: '1. Food & Nutrition' },
            { id: 'habits', label: '2. Water, Sleep, Movement & Screens' },
            { id: 'recommendations', label: '3. Daily Recommendations' }
          ].map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setLogStage(st.id)}
              className={`p-2.5 rounded-xl text-xs font-bold border transition-all ${
                logStage === st.id ? 'bg-[#35C6B0] text-[#171B35] border-[#35C6B0]' : 'bv-btn-secondary'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        {/* STAGE 1: SMART NUTRITION */}
        {logStage === 'meals' && (
          <SmartNutritionCard
            meals={form.meals || []}
            profile={profile}
            onChangeMeals={handleMealsChange}
            onSaveAndProceedToHabits={() => {
              onSaveLog(form);
              setLogStage('habits');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNotify={onNotify}
          />
        )}

        {/* STAGE 2: WATER, SLEEP (AUTO QUALITY), MOVEMENT, SCREENS */}
        {logStage === 'habits' && (
          <form onSubmit={handleSaveHabitsAndProceed} className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* WATER */}
              <div className="bv-card rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold bv-text flex items-center gap-2">
                    <Icon name="droplets" size={18} className="text-[#35C6B0]" />
                    <span>Water Intake</span>
                  </h2>
                  <span className="text-xs font-bold bv-badge-teal px-2.5 py-0.5 rounded-full">{waterPct}%</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block bv-muted font-semibold mb-1">Water Today (L)</label>
                    <input
                      type="number" step="any" min="0" max="8"
                      value={form.hydration.waterLiters}
                      onChange={(e) => setForm({ ...form, hydration: { ...form.hydration, waterLiters: Number(e.target.value) } })}
                      className="w-full px-3 py-2 rounded-xl bv-input text-sm"
                    />
                  </div>
                  <div>
                    <label className="block bv-muted font-semibold mb-1">Daily Target (L)</label>
                    <input
                      type="number" step="any" min="1" max="6"
                      value={form.hydration.targetLiters}
                      onChange={(e) => setForm({ ...form, hydration: { ...form.hydration, targetLiters: Number(e.target.value) } })}
                      className="w-full px-3 py-2 rounded-xl bv-input text-sm"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    { delta: 0.25, label: '+ 1 Glass (250ml)' },
                    { delta: 0.5, label: '+ 1 Bottle (500ml)' },
                    { delta: -0.25, label: '- 1 Glass' }
                  ].map((b) => (
                    <button key={b.label} type="button" onClick={() => addWater(b.delta)} className="px-2.5 py-1 rounded-lg bv-btn-secondary text-xs font-semibold">
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* SLEEP (NO MANUAL SLEEP QUALITY INPUT — AUTOMATICALLY ESTIMATED!) */}
              <div className="bv-card rounded-2xl p-5 space-y-3">
                <h2 className="text-base font-bold bv-text flex items-center gap-2">
                  <Icon name="moon" size={18} className="text-[#A99AEF]" />
                  <span>Sleep</span>
                </h2>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block bv-muted font-semibold mb-1">Hours Slept</label>
                    <input
                      type="number" step="any" min="1" max="14"
                      value={form.sleep.hours}
                      onChange={(e) => setForm({ ...form, sleep: { ...form.sleep, hours: Number(e.target.value) } })}
                      className="w-full px-3 py-2 rounded-xl bv-input text-sm"
                    />
                  </div>
                  <div>
                    <label className="block bv-muted font-semibold mb-1">Bedtime Consistency</label>
                    <select
                      value={form.sleep.consistency}
                      onChange={(e) => setForm({ ...form, sleep: { ...form.sleep, consistency: e.target.value } })}
                      className="w-full px-3 py-2 rounded-xl bv-input text-sm"
                    >
                      <option value="Consistent">Regular bedtime</option>
                      <option value="Moderate">Slightly varied</option>
                      <option value="Irregular">Very irregular</option>
                    </select>
                  </div>
                </div>
                <div className="bv-badge-lavender rounded-xl p-2.5 text-xs">
                  <strong>Auto-Estimated Sleep Quality:</strong> {autoSleepEst.label} — {autoSleepEst.explanation}
                </div>
              </div>

              {/* BODY MOVEMENT */}
              <div className="bv-card rounded-2xl p-5 space-y-3">
                <h2 className="text-base font-bold bv-text flex items-center gap-2">
                  <Icon name="flame" size={18} className="text-[#F2B880]" />
                  <span>Body Movement & Sitting</span>
                </h2>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block bv-muted font-semibold mb-1">Daily Steps</label>
                    <input
                      type="number" step="100" min="0" max="40000"
                      value={form.activity.steps}
                      onChange={(e) => setForm({ ...form, activity: { ...form.activity, steps: Number(e.target.value) } })}
                      className="w-full px-3 py-2 rounded-xl bv-input text-sm"
                    />
                  </div>
                  <div>
                    <label className="block bv-muted font-semibold mb-1">Exercise Duration (min)</label>
                    <input
                      type="number" min="0" max="300"
                      value={form.activity.exerciseMinutes}
                      onChange={(e) => setForm({ ...form, activity: { ...form.activity, exerciseMinutes: Number(e.target.value) } })}
                      className="w-full px-3 py-2 rounded-xl bv-input text-sm"
                    />
                  </div>
                  <div>
                    <label className="block bv-muted font-semibold mb-1">Exercise Type</label>
                    <select
                      value={form.activity.exerciseType}
                      onChange={(e) => setForm({ ...form, activity: { ...form.activity, exerciseType: e.target.value } })}
                      className="w-full px-3 py-2 rounded-xl bv-input text-sm"
                    >
                      <option value="None">None / Rest</option>
                      <option value="Brisk Walk">Brisk Walk</option>
                      <option value="Running">Running</option>
                      <option value="Strength Training">Strength Training</option>
                      <option value="Cycling">Cycling</option>
                      <option value="Yoga">Yoga</option>
                      <option value="Sports">Sports</option>
                    </select>
                  </div>
                  <div>
                    <label className="block bv-muted font-semibold mb-1">Sitting Hours</label>
                    <input
                      type="number" step="any" min="0" max="18"
                      value={form.activity.sedentaryHours}
                      onChange={(e) => setForm({ ...form, activity: { ...form.activity, sedentaryHours: Number(e.target.value) } })}
                      className="w-full px-3 py-2 rounded-xl bv-input text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* SCREEN TIME & MOOD */}
              <div className="bv-card rounded-2xl p-5 space-y-3">
                <h2 className="text-base font-bold bv-text flex items-center gap-2">
                  <Icon name="smile" size={18} className="text-[#35C6B0]" />
                  <span>Screen Time, Mood & Notes</span>
                </h2>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block bv-muted font-semibold mb-1">Screen Time (hours)</label>
                    <input
                      type="number" step="any" min="0" max="18"
                      value={form.mental.screenTimeHours}
                      onChange={(e) => setForm({ ...form, mental: { ...form.mental, screenTimeHours: Number(e.target.value) } })}
                      className="w-full px-3 py-2 rounded-xl bv-input text-sm"
                    />
                  </div>
                  <div>
                    <label className="block bv-muted font-semibold mb-1">Mood</label>
                    <select
                      value={form.mental.mood}
                      onChange={(e) => setForm({ ...form, mental: { ...form.mental, mood: e.target.value } })}
                      className="w-full px-3 py-2 rounded-xl bv-input text-sm"
                    >
                      <option value="Energized">Energized</option>
                      <option value="Focused">Focused</option>
                      <option value="Calm">Calm</option>
                      <option value="Okay">Okay</option>
                      <option value="Tired">Tired</option>
                      <option value="Stressed">Stressed</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <div className="flex justify-between bv-muted font-semibold mb-1">
                      <span>Stress Level (1 calm – 10 high)</span>
                      <span className="bv-text font-bold">{form.mental.stressLevel}/10</span>
                    </div>
                    <input
                      type="range" min="1" max="10"
                      value={form.mental.stressLevel}
                      onChange={(e) => setForm({ ...form, mental: { ...form.mental, stressLevel: Number(e.target.value) } })}
                      className="w-full bv-slider"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setLogStage('meals')}
                className="px-4 py-2.5 rounded-xl bv-btn-secondary text-xs font-semibold flex items-center gap-1.5"
              >
                <Icon name="arrowLeft" size={14} />
                <span>Back to Meals</span>
              </button>
              <button type="submit" className="px-6 py-3 rounded-xl bv-btn-primary text-sm flex items-center gap-2">
                <span>Save Day & See Recommendations</span>
                <Icon name="arrowRight" size={15} />
              </button>
            </div>
          </form>
        )}

        {/* STAGE 3: DEDICATED 5-CATEGORY RECOMMENDATIONS (NO MISLEADING SCORES) */}
        {logStage === 'recommendations' && (
          <div className="space-y-5">
            <div className="bv-card-accent rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold bv-text">Your 5-Area Daily Recommendations ({selectedDate})</h2>
                <p className="text-xs bv-muted">Automatically analyzed from your meals, water, sleep, movement, and screen time.</p>
              </div>
              <button type="button" onClick={() => onNavigate('progress')} className="px-4 py-2 rounded-xl bv-btn-secondary text-xs font-bold">
                View My Progress →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {fiveRecs.map((rec) => (
                <div key={rec.id} className="bv-card rounded-2xl p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Icon name={rec.icon} size={18} className="text-[#35C6B0]" />
                      <h3 className="text-base font-bold bv-text">{rec.category}</h3>
                    </div>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      rec.tone === 'teal' ? 'bv-badge-teal' : rec.tone === 'lavender' ? 'bv-badge-lavender' : 'bv-badge-peach'
                    }`}>
                      {rec.status}
                    </span>
                  </div>
                  <div className="text-xs font-semibold bv-muted">Progress vs target: <strong className="bv-text">{rec.progress}</strong></div>
                  <p className="text-xs sm:text-sm bv-text">{rec.explanation}</p>
                  <div className="bv-card-soft rounded-xl p-3 text-xs">
                    <strong>Suggestion: </strong>{rec.suggestion}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setLogStage('habits')}
                className="px-4 py-2.5 rounded-xl bv-btn-secondary text-xs font-semibold"
              >
                ← Edit Habits
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="px-5 py-2.5 rounded-xl bv-btn-primary text-xs"
              >
                Done — Go to Home
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return { DashboardPage, DigitalBodyPage, TrackerPage };
})();
