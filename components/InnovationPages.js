/**
 * BODYVERSE - Simplified Everyday Pages:
 * 4. ImpactMapPage ("Habit Impact")
 * 5. ConnectionsPage ("How Systems Connect")
 * 6. ExternalChangesPage ("Physical Progress & Measurements")
 */

window.BodyverseInnovationPages = (function () {
  const { useState } = React;
  const { Icon } = window.BodyverseIcons;
  const { AnatomyTwinSVG } = window.BodyverseAnatomy;
  const { SYSTEMS, SYSTEM_ORDER, IMPACT_SCENARIOS, SYSTEM_PATHWAYS } = window.BodyverseData;
  const Engine = window.BodyverseEngine;

  /* ========================================================================
     4. HABIT IMPACT (LIFESTYLE IMPACT MAP)
     ======================================================================== */
  function ImpactMapPage({ profile, dailyLogs }) {
    const latestLog = dailyLogs[0] || window.BodyverseStorage.createEmptyDailyLog(null, profile);
    const nut = Engine.getNutritionSummary(latestLog, profile);
    const [mode, setMode] = useState('scenarios');
    const [selectedScenarioId, setSelectedScenarioId] = useState(IMPACT_SCENARIOS[0].id);

    const [simInputs, setSimInputs] = useState({
      sleepHours: latestLog.sleep?.hours ?? 5.5,
      waterLiters: latestLog.hydration?.waterLiters ?? 1.4,
      steps: latestLog.activity?.steps ?? 4500,
      sedentaryHours: latestLog.activity?.sedentaryHours ?? 9.5,
      stressLevel: latestLog.mental?.stressLevel ?? 7,
      balanceStatus: nut.balanceStatus === 'Not Logged Yet' ? 'Moderately Balanced' : nut.balanceStatus
    });

    const activeData =
      mode === 'scenarios'
        ? IMPACT_SCENARIOS.find((s) => s.id === selectedScenarioId) || IMPACT_SCENARIOS[0]
        : mode === 'my-day'
        ? Engine.buildLiveImpactAnalysis(
            {
              sleepHours: latestLog.sleep?.hours,
              waterLiters: latestLog.hydration?.waterLiters,
              steps: latestLog.activity?.steps,
              sedentaryHours: latestLog.activity?.sedentaryHours,
              stressLevel: latestLog.mental?.stressLevel,
              balanceStatus: nut.balanceStatus
            },
            profile
          )
        : Engine.buildLiveImpactAnalysis(simInputs, profile);

    const primaryHighlighted = activeData.affectedSystems[0] || 'nervous';
    const isPositive = activeData.severity === 'positive';

    return (
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              How Everyday Habits Affect Your Body
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Pick a common habit—or test your own day—to trace step-by-step what happens inside and outside your body.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 bg-slate-900/80 p-1.5 rounded-2xl border border-slate-800">
            {[
              { id: 'scenarios', label: 'Everyday Examples' },
              { id: 'my-day', label: 'Check My Latest Day' },
              { id: 'simulator', label: 'Try What-If Sliders' }
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  mode === m.id ? 'bv-btn-primary text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {mode === 'scenarios' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {IMPACT_SCENARIOS.map((sc) => {
              const active = sc.id === selectedScenarioId;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setSelectedScenarioId(sc.id)}
                  className={`text-left p-4 rounded-2xl border transition-all ${
                    active
                      ? 'bv-glass-bright border-cyan-400'
                      : 'bv-glass border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="text-[11px] font-semibold text-cyan-300 mb-1">{sc.category}</div>
                  <div className="text-sm font-bold text-white">{sc.title}</div>
                </button>
              );
            })}
          </div>
        )}

        {mode === 'simulator' && (
          <div className="bv-glass-bright rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 text-xs">
            <div>
              <div className="flex justify-between mb-1 text-slate-300">
                <span>Sleep</span><span className="font-bold text-violet-300">{simInputs.sleepHours} hrs</span>
              </div>
              <input type="range" min="4" max="9.5" step="0.5" value={simInputs.sleepHours}
                onChange={(e) => setSimInputs({ ...simInputs, sleepHours: Number(e.target.value) })}
                className="w-full bv-slider" />
            </div>
            <div>
              <div className="flex justify-between mb-1 text-slate-300">
                <span>Water</span><span className="font-bold text-cyan-300">{simInputs.waterLiters} L</span>
              </div>
              <input type="range" min="0.5" max="3.8" step="0.1" value={simInputs.waterLiters}
                onChange={(e) => setSimInputs({ ...simInputs, waterLiters: Number(e.target.value) })}
                className="w-full bv-slider" />
            </div>
            <div>
              <div className="flex justify-between mb-1 text-slate-300">
                <span>Steps</span><span className="font-bold text-blue-300">{simInputs.steps.toLocaleString()}</span>
              </div>
              <input type="range" min="1500" max="13000" step="500" value={simInputs.steps}
                onChange={(e) => setSimInputs({ ...simInputs, steps: Number(e.target.value) })}
                className="w-full bv-slider" />
            </div>
            <div>
              <div className="flex justify-between mb-1 text-slate-300">
                <span>Sitting</span><span className="font-bold text-amber-300">{simInputs.sedentaryHours} hrs</span>
              </div>
              <input type="range" min="2" max="13" step="0.5" value={simInputs.sedentaryHours}
                onChange={(e) => setSimInputs({ ...simInputs, sedentaryHours: Number(e.target.value) })}
                className="w-full bv-slider" />
            </div>
            <div>
              <div className="flex justify-between mb-1 text-slate-300">
                <span>Stress</span><span className="font-bold text-rose-300">{simInputs.stressLevel}/10</span>
              </div>
              <input type="range" min="1" max="10" step="1" value={simInputs.stressLevel}
                onChange={(e) => setSimInputs({ ...simInputs, stressLevel: Number(e.target.value) })}
                className="w-full bv-slider" />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Meals</label>
              <select
                value={simInputs.balanceStatus}
                onChange={(e) => setSimInputs({ ...simInputs, balanceStatus: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
              >
                <option value="Balanced">Balanced</option>
                <option value="Moderately Balanced">Moderate</option>
                <option value="Unbalanced">Unbalanced</option>
              </select>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            <div className="bv-glass-bright rounded-2xl p-4 border-l-4 border-l-blue-400">
              <div className="text-xs font-bold text-blue-300 mb-1">1. Everyday Habit</div>
              <div className="text-base font-bold text-white mb-1">{activeData.title}</div>
              <p className="text-sm text-slate-200 leading-relaxed">{activeData.lifestyleActivity}</p>
            </div>

            <div className="flex justify-center">
              <Icon name="arrowDown" size={18} className="text-cyan-400" />
            </div>

            <div className="bv-glass rounded-2xl p-4 border-l-4 border-l-cyan-400">
              <div className="text-xs font-bold text-cyan-300 mb-2">2. Body Systems Involved</div>
              <div className="flex flex-wrap gap-2">
                {activeData.affectedSystems.map((sysId) => {
                  const s = SYSTEMS[sysId];
                  return (
                    <span key={sysId} className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${s.badgeClass}`}>
                      {s.name} ({s.friendlyLabel})
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-center">
              <Icon name="arrowDown" size={18} className="text-violet-400" />
            </div>

            <div className="bv-glass rounded-2xl p-4 border-l-4 border-l-violet-400">
              <div className="text-xs font-bold text-violet-300 mb-1">3. What Happens Inside Your Body</div>
              <p className="text-sm text-slate-200 leading-relaxed">{activeData.internalResponse}</p>
            </div>

            <div className="flex justify-center">
              <Icon name="arrowDown" size={18} className="text-amber-400" />
            </div>

            <div className={`bv-glass rounded-2xl p-4 border-l-4 ${isPositive ? 'border-l-emerald-400' : 'border-l-amber-400'}`}>
              <div className={`text-xs font-bold mb-2 ${isPositive ? 'text-emerald-300' : 'text-amber-300'}`}>
                4. What You May Notice Outside
              </div>
              <ul className="space-y-1.5">
                {activeData.externalEffects.map((ef, i) => (
                  <li key={i} className="text-sm text-slate-200 flex items-start gap-2">
                    <span className={isPositive ? 'text-emerald-400' : 'text-amber-400'}>•</span>
                    <span>{ef}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex justify-center">
              <Icon name="arrowDown" size={18} className="text-emerald-400" />
            </div>

            <div className="bv-glass-bright rounded-2xl p-4 border border-emerald-400/35 bg-emerald-500/5">
              <div className="text-xs font-bold text-emerald-300 mb-1 flex items-center gap-1.5">
                <Icon name="checkCircle" size={15} />
                <span>5. Simple Action You Can Take</span>
              </div>
              <p className="text-sm text-emerald-100 font-medium leading-relaxed">{activeData.recommendation}</p>
            </div>
          </div>

          <div className="lg:col-span-5 bv-glass-bright rounded-3xl p-5 sticky top-20">
            <h3 className="text-sm font-bold text-white mb-2">
              Body Regions Involved ({activeData.affectedSystems.length})
            </h3>
            <AnatomyTwinSVG
              selectedSystem={primaryHighlighted}
              highlightedSystems={activeData.affectedSystems}
              compact={true}
              showHotspots={true}
              hideScores={true}
            />
          </div>
        </div>
      </div>
    );
  }

  /* ========================================================================
     5. HOW SYSTEMS CONNECT
     ======================================================================== */
  function ConnectionsPage({ profile, dailyLogs }) {
    const latestLog = dailyLogs[0] || window.BodyverseStorage.createEmptyDailyLog(null, profile);
    const analysis = Engine.analyzeBodySystems(latestLog, profile, dailyLogs);
    const [selectedSystem, setSelectedSystem] = useState('cardiovascular');
    const [selectedPathwayId, setSelectedPathwayId] = useState(SYSTEM_PATHWAYS[0].id);

    const activePathway = SYSTEM_PATHWAYS.find((p) => p.id === selectedPathwayId) || SYSTEM_PATHWAYS[0];
    const activeSys = SYSTEMS[selectedSystem];

    const nodes = {
      nervous: { x: 220, y: 54 },
      respiratory: { x: 365, y: 122 },
      cardiovascular: { x: 365, y: 242 },
      muscular: { x: 220, y: 310 },
      skeletal: { x: 75, y: 242 },
      digestive: { x: 75, y: 122 }
    };

    const pathwaySet = new Set(activePathway.systems);
    const edges = [];
    const seen = new Set();
    SYSTEM_ORDER.forEach((from) => {
      SYSTEMS[from].connectedSystems.forEach((c) => {
        const key = [from, c.id].sort().join('--');
        if (!seen.has(key)) {
          seen.add(key);
          edges.push({ from, to: c.id });
        }
      });
    });

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">How Your Body Systems Work Together</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Nothing in your body works alone. Choose an everyday situation below to see how your organs team up.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {SYSTEM_PATHWAYS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSelectedPathwayId(p.id);
                setSelectedSystem(p.systems[0]);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                selectedPathwayId === p.id
                  ? 'bv-btn-primary text-white border-transparent'
                  : 'bv-glass text-slate-300 border-slate-800 hover:border-slate-600'
              }`}
            >
              {p.title}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bv-glass-bright rounded-3xl p-5">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold text-white">Tap Any System Circle</h2>
            </div>

            <svg viewBox="0 0 440 364" className="w-full h-auto">
              <circle cx="220" cy="182" r="128" fill="none" stroke="rgba(56,189,248,0.12)" strokeDasharray="4 6" />
              {edges.map((e) => {
                const p1 = nodes[e.from];
                const p2 = nodes[e.to];
                const inPathway = pathwaySet.has(e.from) && pathwaySet.has(e.to);
                const touchesSelected = e.from === selectedSystem || e.to === selectedSystem;
                return (
                  <line
                    key={`${e.from}-${e.to}`}
                    x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
                    stroke={inPathway ? '#22d3ee' : touchesSelected ? '#a855f7' : 'rgba(148,163,184,0.18)'}
                    strokeWidth={inPathway ? '2.8' : touchesSelected ? '2' : '1.2'}
                  />
                );
              })}

              <circle cx="220" cy="182" r="34" fill="rgba(15,23,42,0.9)" stroke="rgba(34,211,238,0.4)" strokeWidth="1.5" />
              <text x="220" y="180" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#22d3ee">YOUR</text>
              <text x="220" y="193" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#f8fafc">BODY</text>

              {SYSTEM_ORDER.map((sysId) => {
                const pos = nodes[sysId];
                const sys = SYSTEMS[sysId];
                const isSelected = sysId === selectedSystem;
                const inPathway = pathwaySet.has(sysId);
                return (
                  <g key={sysId} onClick={() => setSelectedSystem(sysId)} className="cursor-pointer">
                    <circle
                      cx={pos.x} cy={pos.y}
                      r={isSelected ? 33 : 27}
                      fill={isSelected ? 'rgba(15,23,42,0.98)' : 'rgba(9,15,32,0.92)'}
                      stroke={isSelected ? sys.accentHex : inPathway ? '#22d3ee' : 'rgba(148,163,184,0.35)'}
                      strokeWidth={isSelected ? '3' : inPathway ? '2.2' : '1.3'}
                    />
                    <text x={pos.x} y={pos.y + 3} textAnchor="middle" fontSize="10" fontWeight="700" fill="#f8fafc">
                      {sys.shortName}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="mt-3 rounded-2xl bg-slate-900/75 border border-slate-800 p-4 space-y-1.5">
              <div className="text-xs font-bold text-cyan-300">{activePathway.title}</div>
              <p className="text-sm text-slate-200 leading-relaxed">{activePathway.summary}</p>
              <p className="text-xs text-violet-200 font-medium">Why they need each other: {activePathway.whyTogether}</p>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="bv-glass rounded-3xl p-5">
              <h3 className="text-base font-bold text-white mb-1">{activePathway.title}</h3>
              <p className="text-xs text-slate-400 mb-4">{activePathway.subtitle}</p>
              <div className="space-y-2.5">
                {activePathway.steps.map((st, idx) => {
                  const s = SYSTEMS[st.system];
                  return (
                    <div
                      key={st.system}
                      onClick={() => setSelectedSystem(st.system)}
                      className="cursor-pointer rounded-xl bg-slate-900/75 border border-slate-800 hover:border-cyan-400/50 p-3.5 flex items-start gap-3"
                    >
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold text-slate-950 shrink-0"
                        style={{ backgroundColor: s.accentHex }}
                      >
                        {idx + 1}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white">{s.name} ({s.friendlyLabel})</div>
                        <p className="text-xs text-slate-300 mt-0.5">{st.role}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bv-glass rounded-3xl p-5">
              <h3 className="text-base font-bold text-white mb-3">
                Other Systems Connected to {activeSys.name}
              </h3>
              <div className="space-y-2.5">
                {activeSys.connectedSystems.map((c) => {
                  const target = SYSTEMS[c.id];
                  return (
                    <div
                      key={c.id}
                      onClick={() => setSelectedSystem(c.id)}
                      className="cursor-pointer rounded-xl bg-slate-950/70 border border-slate-800 hover:border-violet-400/50 p-3"
                    >
                      <div className="text-xs font-bold text-white flex items-center justify-between mb-1">
                        <span>{activeSys.shortName} ↔ {target.name}</span>
                        <span className="text-slate-400">{analysis.insights[c.id].state.label}</span>
                      </div>
                      <p className="text-xs text-slate-300">{c.reason}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ========================================================================
     6. PHYSICAL PROGRESS & MEASUREMENTS
     ======================================================================== */
  function ExternalChangesPage({ profile, dailyLogs, externalLogs, onAddExternalLog }) {
    const domains = Engine.analyzeExternalDomains(dailyLogs, externalLogs, profile);
    const todayStr = window.BodyverseData.daysAgoISO(0);

    const [form, setForm] = useState({
      date: todayStr,
      entryType: 'user-reported',
      weightKg: profile?.weightKg || 70,
      restingHrBpm: '',
      waistCm: '',
      enduranceRating: 7,
      energyRating: 7,
      recoveryRating: 7,
      strengthFeel: '',
      sleepRecoveryNotes: ''
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      onAddExternalLog({
        ...form,
        weightKg: form.weightKg ? Number(form.weightKg) : null,
        restingHrBpm: form.restingHrBpm ? Number(form.restingHrBpm) : null,
        waistCm: form.waistCm ? Number(form.waistCm) : null,
        enduranceRating: Number(form.enduranceRating),
        energyRating: Number(form.energyRating),
        recoveryRating: Number(form.recoveryRating)
      });
      setForm({ ...form, strengthFeel: '', sleepRecoveryNotes: '' });
    };

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Physical Progress & Real Measurements</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            See how your daily habits relate to your energy, stamina, and recovery—and log real scale or body measurements separately.
          </p>
        </div>

        <div className="bv-glass rounded-2xl p-4 border border-cyan-500/25 text-xs text-slate-300 flex items-start gap-3">
          <Icon name="shieldCheck" size={18} className="text-cyan-400 mt-0.5" />
          <span>
            <strong>Clear & Honest Tracking:</strong> We separate <strong>habit estimates</strong> from <strong>what you actually measured</strong> (like scale weight or heart rate) and <strong>how you felt</strong>.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {domains.map((dom) => (
            <div key={dom.id} className="bv-glass rounded-2xl p-5 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                    {dom.dataType}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mb-1">{dom.title}</h3>
                <p className="text-xs text-blue-300 font-medium mb-2">{dom.driverSummary}</p>
                <p className="text-sm text-slate-200 leading-relaxed">{dom.possibleExternalChange}</p>
              </div>
              <div className="pt-2 border-t border-slate-800 text-xs text-emerald-300">{dom.measuredNote}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSubmit} className="lg:col-span-5 bv-glass-bright rounded-3xl p-5 space-y-4">
            <h2 className="text-base font-bold text-white">Log a Real Measurement or How You Feel</h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Date</label>
                <input type="date" value={form.date} max={todayStr}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white" />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Entry Type</label>
                <select value={form.entryType}
                  onChange={(e) => setForm({ ...form, entryType: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white">
                  <option value="user-reported">How I Feel (Observation)</option>
                  <option value="measured">Actual Measurement (Scale/Watch)</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Weight (kg)</label>
                <input type="number" step="any" value={form.weightKg}
                  onChange={(e) => setForm({ ...form, weightKg: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white" />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Resting Heart Rate (optional)</label>
                <input type="number" placeholder="e.g., 68" value={form.restingHrBpm}
                  onChange={(e) => setForm({ ...form, restingHrBpm: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white" />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Waist (cm, optional)</label>
                <input type="number" step="any" placeholder="e.g., 81" value={form.waistCm}
                  onChange={(e) => setForm({ ...form, waistCm: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white" />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Stamina ({form.enduranceRating}/10)</label>
                <input type="range" min="1" max="10" value={form.enduranceRating}
                  onChange={(e) => setForm({ ...form, enduranceRating: e.target.value })}
                  className="w-full bv-slider mt-2" />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Energy ({form.energyRating}/10)</label>
                <input type="range" min="1" max="10" value={form.energyRating}
                  onChange={(e) => setForm({ ...form, energyRating: e.target.value })}
                  className="w-full bv-slider mt-2" />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Recovery ({form.recoveryRating}/10)</label>
                <input type="range" min="1" max="10" value={form.recoveryRating}
                  onChange={(e) => setForm({ ...form, recoveryRating: e.target.value })}
                  className="w-full bv-slider mt-2" />
              </div>
            </div>
            <div className="text-xs">
              <label className="block text-slate-300 font-semibold mb-1">Strength / Stamina Note</label>
              <input type="text" value={form.strengthFeel}
                onChange={(e) => setForm({ ...form, strengthFeel: e.target.value })}
                placeholder="e.g., Felt comfortable walking 30 minutes"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white" />
            </div>
            <button type="submit" className="w-full py-3 rounded-xl bv-btn-primary text-white text-xs font-bold">
              Save Observation
            </button>
          </form>

          <div className="lg:col-span-7 bv-glass rounded-3xl p-5 space-y-3">
            <h2 className="text-base font-bold text-white">Your Recorded Check-Ins</h2>
            {externalLogs.length === 0 ? (
              <p className="text-xs text-slate-400">No physical measurements or notes saved yet.</p>
            ) : (
              <div className="space-y-3">
                {externalLogs.map((entry) => (
                  <div key={entry.id} className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-white">{entry.date}</span>
                      <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                        entry.entryType === 'measured'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                          : 'bg-violet-500/15 text-violet-300 border-violet-400/30'
                      }`}>
                        {entry.entryType === 'measured' ? 'Actual Measurement' : 'Your Observation'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-slate-300 mb-1">
                      {entry.weightKg && <span>Weight: <strong className="text-white">{entry.weightKg} kg</strong></span>}
                      {entry.restingHrBpm && <span>Heart Rate: <strong className="text-white">{entry.restingHrBpm} bpm</strong></span>}
                      <span>Stamina: <strong className="text-cyan-300">{entry.enduranceRating}/10</strong></span>
                      <span>Energy: <strong className="text-blue-300">{entry.energyRating}/10</strong></span>
                    </div>
                    {entry.strengthFeel && <p className="text-xs text-slate-300">• {entry.strengthFeel}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return { ImpactMapPage, ConnectionsPage, ExternalChangesPage };
})();
