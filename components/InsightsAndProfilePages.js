/**
 * BODYVERSE - Simplified Everyday Pages:
 * 7. EvolutionPage ("My Timeline")
 * 8. RecommendationsPage ("Tips for You")
 * 9. ProfilePage ("My Profile")
 */

window.BodyverseInsightsPages = (function () {
  const { useState } = React;
  const { Icon } = window.BodyverseIcons;
  const { LineTrendChart, BarComparisonChart } = window.BodyverseCharts;
  const { SYSTEMS } = window.BodyverseData;
  const Engine = window.BodyverseEngine;

  /* ========================================================================
     7. MY TIMELINE (BODY EVOLUTION OVER TIME)
     ======================================================================== */
  function EvolutionPage({ profile, dailyLogs, onDeleteLog, onNavigate }) {
    const [range, setRange] = useState('14d');
    const sortedAsc = [...dailyLogs].reverse();
    const sliceCount = range === '7d' ? 7 : range === '14d' ? 14 : 30;
    const windowLogs = sortedAsc.slice(-sliceCount);

    const [compareA, setCompareA] = useState(dailyLogs[dailyLogs.length - 1]?.date || dailyLogs[0]?.date || '');
    const [compareB, setCompareB] = useState(dailyLogs[0]?.date || '');

    const logA = dailyLogs.find((l) => l.date === compareA) || dailyLogs[dailyLogs.length - 1];
    const logB = dailyLogs.find((l) => l.date === compareB) || dailyLogs[0];

    const scoreA = Engine.scoreDayPillars(logA, profile);
    const scoreB = Engine.scoreDayPillars(logB, profile);

    const labels = windowLogs.map((l) => l.date.slice(5));
    const evolutionDatasets = [
      {
        label: 'Daily Balance',
        data: windowLogs.map((l) => Engine.scoreDayPillars(l, profile).overall),
        borderColor: '#22d3ee',
        backgroundColor: 'rgba(34, 211, 238, 0.14)',
        fill: true,
        tension: 0.35
      },
      {
        label: 'Sleep',
        data: windowLogs.map((l) => Engine.scoreDayPillars(l, profile).sleep),
        borderColor: '#a855f7',
        tension: 0.35
      }
    ];

    const stepBarDatasets = [
      {
        label: 'Daily Steps',
        data: windowLogs.map((l) => l.activity?.steps || 0),
        backgroundColor: 'rgba(59, 130, 246, 0.65)',
        borderColor: '#3b82f6',
        borderWidth: 1,
        borderRadius: 6
      }
    ];

    const firstScore = windowLogs.length ? Engine.scoreDayPillars(windowLogs[0], profile).overall : 0;
    const latestScore = windowLogs.length ? Engine.scoreDayPillars(windowLogs[windowLogs.length - 1], profile).overall : 0;
    const evolutionDelta = latestScore - firstScore;
    const consistentDays = windowLogs.filter((l) => Engine.scoreDayPillars(l, profile).overall >= 70).length;

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">My Progress Over Time</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              See how your sleep, water, meals, and steps add up across days and weeks.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-slate-900/80 p-1.5 rounded-2xl border border-slate-800">
            {[
              { id: '7d', label: '7 Days' },
              { id: '14d', label: '14 Days' },
              { id: '30d', label: '30 Days' }
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRange(r.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  range === r.id ? 'bv-btn-primary text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bv-glass rounded-2xl p-4">
            <div className="text-xs text-slate-400">Days Logged</div>
            <div className="text-2xl font-extrabold text-white mt-1">{windowLogs.length} days</div>
            <div className="text-xs text-cyan-300 mt-1">{consistentDays} well-balanced days</div>
          </div>
          <div className="bv-glass rounded-2xl p-4">
            <div className="text-xs text-slate-400">Overall Habit Change</div>
            <div className={`text-2xl font-extrabold mt-1 ${evolutionDelta >= 0 ? 'text-emerald-300' : 'text-amber-300'}`}>
              {evolutionDelta >= 0 ? `+${evolutionDelta}` : evolutionDelta} pts
            </div>
            <div className="text-xs text-slate-400 mt-1">From {firstScore}/100 to {latestScore}/100</div>
          </div>
          <div className="bv-glass rounded-2xl p-4">
            <div className="text-xs text-slate-400">Direction</div>
            <div className="text-lg font-extrabold text-white mt-1">
              {evolutionDelta >= 8 ? 'Moving Up Nicely' : evolutionDelta >= -4 ? 'Steady Routine' : 'Needs More Rest'}
            </div>
            <div className="text-xs text-slate-400 mt-1">Small steady habits matter most</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bv-glass rounded-2xl p-5">
            <h2 className="text-base font-bold text-white mb-1">Daily Balance & Sleep Trend</h2>
            <p className="text-xs text-slate-400 mb-3">Your habit trend across the selected days</p>
            <LineTrendChart labels={labels} datasets={evolutionDatasets} height={240} />
          </div>
          <div className="lg:col-span-5 bv-glass rounded-2xl p-5">
            <h2 className="text-base font-bold text-white mb-1">Daily Steps</h2>
            <p className="text-xs text-slate-400 mb-3">Movement consistency over time</p>
            <BarComparisonChart labels={labels} datasets={stepBarDatasets} height={240} />
          </div>
        </div>

        {logA && logB && (
          <div className="bv-glass-bright rounded-3xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-white">Compare Two Days Side by Side</h2>
                <p className="text-xs text-slate-400">See what changed between an earlier day and a recent day</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select value={logA.date} onChange={(e) => setCompareA(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white">
                  {dailyLogs.map((l) => <option key={l.date} value={l.date}>Earlier: {l.date}</option>)}
                </select>
                <span className="text-slate-400 font-bold">vs</span>
                <select value={logB.date} onChange={(e) => setCompareB(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white">
                  {dailyLogs.map((l) => <option key={l.date} value={l.date}>Newer: {l.date}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
              {[
                { label: 'Daily Balance', a: scoreA.overall, b: scoreB.overall, unit: '/100' },
                { label: 'Water', a: logA.hydration?.waterLiters, b: logB.hydration?.waterLiters, unit: ' L' },
                { label: 'Steps', a: logA.activity?.steps, b: logB.activity?.steps, unit: '' },
                { label: 'Sleep', a: logA.sleep?.hours, b: logB.sleep?.hours, unit: ' hrs' },
                { label: 'Calories (est.)', a: scoreA.nutritionCalc?.calories || 0, b: scoreB.nutritionCalc?.calories || 0, unit: '' },
                { label: 'Stress', a: logA.mental?.stressLevel, b: logB.mental?.stressLevel, unit: '/10', lowerBetter: true }
              ].map((m) => {
                const diff = Number((Number(m.b) - Number(m.a)).toFixed(1));
                const improved = m.lowerBetter ? diff < 0 : diff > 0;
                return (
                  <div key={m.label} className="rounded-2xl bg-slate-950/75 border border-slate-800 p-3">
                    <div className="text-slate-400 mb-1">{m.label}</div>
                    <div className="text-sm font-bold text-white">{m.a}{m.unit} → {m.b}{m.unit}</div>
                    <div className={`text-[11px] font-semibold mt-1 ${diff === 0 ? 'text-slate-400' : improved ? 'text-emerald-400' : 'text-cyan-300'}`}>
                      {diff > 0 ? `+${diff}` : diff}{m.unit}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="bv-glass rounded-3xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-white">Past Daily Logs</h2>
            <button type="button" onClick={() => onNavigate('tracker')} className="text-xs font-bold text-cyan-300 hover:text-cyan-200">
              + Log / Edit a Day
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 px-3">Balance</th>
                  <th className="py-2.5 px-3">Food (Est.)</th>
                  <th className="py-2.5 px-3">Water</th>
                  <th className="py-2.5 px-3">Steps</th>
                  <th className="py-2.5 px-3">Sleep</th>
                  <th className="py-2.5 px-3">Stress</th>
                  <th className="py-2.5 pl-3 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {dailyLogs.map((log) => {
                  const sc = Engine.scoreDayPillars(log, profile);
                  const nut = sc.nutritionCalc;
                  return (
                    <tr key={log.date} className="hover:bg-slate-900/50">
                      <td className="py-2.5 pr-3 font-semibold text-white">{log.date}</td>
                      <td className="py-2.5 px-3 font-bold text-cyan-300">{sc.overall}/100</td>
                      <td className="py-2.5 px-3 text-slate-300">{nut ? `${nut.calories} kcal (${nut.protein}g P)` : '--'}</td>
                      <td className="py-2.5 px-3 text-slate-300">{log.hydration?.waterLiters} L</td>
                      <td className="py-2.5 px-3 text-slate-300">{(log.activity?.steps || 0).toLocaleString()}</td>
                      <td className="py-2.5 px-3 text-slate-300">{log.sleep?.hours} hrs</td>
                      <td className="py-2.5 px-3 text-slate-300">{log.mental?.stressLevel}/10</td>
                      <td className="py-2.5 pl-3 text-right">
                        {dailyLogs.length > 1 && (
                          <button type="button" onClick={() => onDeleteLog(log.date)} className="text-slate-500 hover:text-rose-400 p-1" title="Remove">
                            <Icon name="trash2" size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  /* ========================================================================
     8. TIPS FOR YOU (RECOMMENDATIONS)
     ======================================================================== */
  function RecommendationsPage({ profile, dailyLogs, onNavigate }) {
    const latestLog = dailyLogs[0] || window.BodyverseStorage.createEmptyDailyLog(null, profile);
    const recs = Engine.generateRecommendations(latestLog, profile);
    const [filterSystem, setFilterSystem] = useState('all');

    const filtered = filterSystem === 'all' ? recs : recs.filter((r) => r.affectedSystems.includes(filterSystem));

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Simple Tips for You</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Every tip below comes directly from your latest logged habits—with a clear reason why.
            </p>
          </div>
          <button type="button" onClick={() => onNavigate('tracker')}
            className="px-4 py-2.5 rounded-xl bv-btn-secondary text-cyan-200 text-xs font-bold">
            Update Today’s Log ({latestLog.date})
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setFilterSystem('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
              filterSystem === 'all' ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200' : 'bg-slate-900/70 border-slate-800 text-slate-400'
            }`}>
            All Tips ({recs.length})
          </button>
          {Object.values(SYSTEMS).map((s) => (
            <button key={s.id} type="button" onClick={() => setFilterSystem(s.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                filterSystem === s.id ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200' : 'bg-slate-900/70 border-slate-800 text-slate-400'
              }`}>
              {s.shortName}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((rec) => (
            <div key={rec.id} className="bv-glass-bright rounded-3xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <span className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                  rec.priority === 'Important'
                    ? 'bg-amber-500/15 text-amber-300 border-amber-400/30'
                    : rec.priority === 'Great Job'
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                    : 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30'
                }`}>
                  {rec.priority} • {rec.pillar}
                </span>

                <h2 className="text-lg font-extrabold text-white">{rec.title}</h2>

                <div className="rounded-xl bg-blue-500/10 border border-blue-400/25 p-3 text-xs text-slate-200">
                  <strong className="text-blue-300">Why you see this: </strong>{rec.triggerReason}
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  <strong>How it helps:</strong> {rec.internalContext} {rec.externalEffect}
                </p>
              </div>

              <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-emerald-100">
                <Icon name="checkCircle" size={16} className="text-emerald-400 mt-0.5" />
                <div><strong>Try this: </strong>{rec.action}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* ========================================================================
     9. MY PROFILE
     ======================================================================== */
  function ProfilePage({ profile, dailyLogs, externalLogs, isDemoMode, onUpdateProfile, onActivateDemo, onResetAll }) {
    const [form, setForm] = useState({
      name: profile?.name || '',
      age: profile?.age || 24,
      heightCm: profile?.heightCm || 170,
      weightKg: profile?.weightKg || 68,
      gender: profile?.gender || '',
      fitnessGoal: profile?.fitnessGoal || 'Build Energy & Stamina',
      activityLevel: profile?.activityLevel || 'Moderately Active',
      waterTargetLiters: profile?.waterTargetLiters || 2.5,
      sleepTargetHours: profile?.sleepTargetHours || 7.5,
      stepTarget: profile?.stepTarget || 8000
    });
    const [confirmReset, setConfirmReset] = useState(false);

    const handleSave = (e) => {
      e.preventDefault();
      onUpdateProfile(form);
    };

    const handleExportJSON = () => {
      const payload = { exportedAt: new Date().toISOString(), profile, dailyLogs, externalLogs };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bodyverse-profile-${window.BodyverseData.daysAgoISO(0)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">My Profile & Goals</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Update your personal details, daily goals, or manage your saved browser data.
            </p>
          </div>
          {isDemoMode && (
            <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-violet-500/20 border border-violet-400/40 text-violet-200">
              Sample Profile Active (14 Days Loaded)
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSave} className="lg:col-span-7 bv-glass-bright rounded-3xl p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-white">Your Details & Daily Targets</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">Your Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm" />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Age</label>
                <input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm" />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Gender (Optional)</label>
                <input type="text" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm" />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Height (cm)</label>
                <input type="number" value={form.heightCm} onChange={(e) => setForm({ ...form, heightCm: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm" />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Weight (kg)</label>
                <input type="number" step="any" value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm" />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Main Goal</label>
                <select value={form.fitnessGoal} onChange={(e) => setForm({ ...form, fitnessGoal: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm">
                  <option value="Build Energy & Stamina">Build Energy & Stamina</option>
                  <option value="Get Stronger & Recover Better">Get Stronger & Recover Better</option>
                  <option value="Sleep Better & Reduce Stress">Sleep Better & Reduce Stress</option>
                  <option value="Stay Active & Maintain Weight">Stay Active & Maintain Weight</option>
                  <option value="Eat Balanced Everyday Meals">Eat Balanced Everyday Meals</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Activity Level</label>
                <select value={form.activityLevel} onChange={(e) => setForm({ ...form, activityLevel: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm">
                  <option value="Sedentary">Mostly Sitting</option>
                  <option value="Lightly Active">Lightly Active</option>
                  <option value="Moderately Active">Moderately Active</option>
                  <option value="Very Active">Very Active</option>
                  <option value="Athlete">Sports / Heavy Training</option>
                </select>
              </div>

              <div>
                <label className="block text-cyan-300 font-semibold mb-1">Daily Water Goal (L)</label>
                <input type="number" step="any" value={form.waterTargetLiters}
                  onChange={(e) => setForm({ ...form, waterTargetLiters: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-cyan-500/30 text-white text-sm" />
              </div>
              <div>
                <label className="block text-violet-300 font-semibold mb-1">Daily Sleep Goal (hrs)</label>
                <input type="number" step="any" value={form.sleepTargetHours}
                  onChange={(e) => setForm({ ...form, sleepTargetHours: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-violet-500/30 text-white text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-blue-300 font-semibold mb-1">Daily Step Goal</label>
                <input type="number" step="1" value={form.stepTarget}
                  onChange={(e) => setForm({ ...form, stepTarget: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-blue-500/30 text-white text-sm" />
              </div>
            </div>

            <button type="submit" className="px-6 py-3 rounded-xl bv-btn-primary text-white text-xs sm:text-sm font-bold">
              Save Profile Changes
            </button>
          </form>

          <div className="lg:col-span-5 space-y-4">
            <div className="bv-glass rounded-3xl p-5 space-y-3">
              <h2 className="text-base font-bold text-white">Sample Data & Backup</h2>
              <p className="text-xs text-slate-400">
                Saved on this device: <strong className="text-white">{dailyLogs.length}</strong> daily logs and{' '}
                <strong className="text-white">{externalLogs.length}</strong> physical check-ins.
              </p>

              <button type="button" onClick={onActivateDemo}
                className="w-full py-3 px-4 rounded-xl bv-btn-secondary text-cyan-200 text-xs font-bold flex items-center justify-center gap-2">
                <Icon name="sparkles" size={16} />
                <span>Load 14-Day Sample Profile</span>
              </button>

              <button type="button" onClick={handleExportJSON}
                className="w-full py-3 px-4 rounded-xl bg-slate-900/80 border border-slate-700 hover:border-slate-500 text-slate-200 text-xs font-bold flex items-center justify-center gap-2">
                <Icon name="download" size={16} />
                <span>Download My Data Backup (JSON)</span>
              </button>

              {!confirmReset ? (
                <button type="button" onClick={() => setConfirmReset(true)}
                  className="w-full py-3 px-4 rounded-xl bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-rose-300 text-xs font-bold flex items-center justify-center gap-2">
                  <Icon name="trash2" size={16} />
                  <span>Reset Everything</span>
                </button>
              ) : (
                <div className="rounded-xl bg-rose-500/15 border border-rose-400/40 p-3 space-y-2">
                  <p className="text-xs text-rose-200 font-semibold">Clear your profile and all saved logs?</p>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => { setConfirmReset(false); onResetAll(); }}
                      className="flex-1 py-2 rounded-lg bg-rose-600 text-white text-xs font-bold">Yes, Clear All</button>
                    <button type="button" onClick={() => setConfirmReset(false)}
                      className="flex-1 py-2 rounded-lg bg-slate-800 text-slate-200 text-xs font-semibold">Cancel</button>
                  </div>
                </div>
              )}
            </div>

            <div className="bv-glass rounded-3xl p-5 space-y-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Icon name="shieldCheck" size={16} className="text-emerald-400" />
                <span>About BODYVERSE</span>
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                BODYVERSE (powered by a Human Digital Twin model for BETATHON 2026) helps you see how
                everyday food, water, sleep, movement, and stress connect across your body. It is an
                educational wellness tool—not medical advice or diagnosis.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return { EvolutionPage, RecommendationsPage, ProfilePage };
})();
