/**
 * BODYVERSE - My Progress (Daily/Weekly/Monthly/Custom Reports + PDF Export)
 *             & Future Health Trends (7/30/90 Days + What-If Scenarios)
 */

window.BodyverseProgressPages = (function () {
  const { useState } = React;
  const { Icon } = window.BodyverseIcons;
  const { LineTrendChart, BarComparisonChart } = window.BodyverseCharts;
  const Engine = window.BodyverseEngine;

  /* ========================================================================
     1. MY PROGRESS & HEALTH REPORTS
     ======================================================================== */
  function ProgressPage({ profile, dailyLogs, externalLogs, isDemoMode, theme, onAddExternalLog, onEditLogDate, onDeleteLog, onNavigate }) {
    const [tab, setTab] = useState('reports'); // 'reports' | 'measurements'
    const [period, setPeriod] = useState('weekly'); // 'daily' | 'weekly' | 'monthly' | 'custom'
    const todayStr = window.BodyverseData.daysAgoISO(0);
    const [customFrom, setCustomFrom] = useState(window.BodyverseData.daysAgoISO(14));
    const [customTo, setCustomTo] = useState(todayStr);
    const [selectedDayDate, setSelectedDayDate] = useState(dailyLogs[0]?.date || todayStr);

    const [compareA, setCompareA] = useState(dailyLogs[dailyLogs.length - 1]?.date || '');
    const [compareB, setCompareB] = useState(dailyLogs[0]?.date || '');

    // Measurements form
    const [extForm, setExtForm] = useState({
      date: todayStr,
      entryType: 'measured',
      weightKg: profile?.weightKg || 70,
      restingHrBpm: '',
      waistCm: '',
      enduranceRating: 7,
      energyRating: 7,
      strengthFeel: ''
    });

    const sortedAsc = [...(dailyLogs || [])].sort((a, b) => (a.date > b.date ? 1 : -1));

    let windowLogs = sortedAsc;
    let periodLabel = 'Weekly (Last 7 Days)';
    if (period === 'daily') {
      const found = sortedAsc.find((l) => l.date === selectedDayDate) || sortedAsc[sortedAsc.length - 1];
      windowLogs = found ? [found] : [];
      periodLabel = `Daily (${found?.date || selectedDayDate})`;
    } else if (period === 'weekly') {
      windowLogs = sortedAsc.slice(-7);
      periodLabel = 'Weekly (Last 7 Days)';
    } else if (period === 'monthly') {
      windowLogs = sortedAsc.slice(-30);
      periodLabel = 'Monthly (Last 30 Days)';
    } else {
      windowLogs = sortedAsc.filter((l) => l.date >= customFrom && l.date <= customTo);
      periodLabel = `Custom (${customFrom} to ${customTo})`;
    }

    const analysis = Engine.analyzeProgressPeriod(windowLogs, profile);
    const labels = windowLogs.map((l) => l.date.slice(5));

    const waterData = {
      labels,
      datasets: [{ label: 'Water (Litres)', data: windowLogs.map((l) => l.hydration?.waterLiters || 0), borderColor: '#35C6B0', backgroundColor: 'rgba(53, 198, 176, 0.15)', fill: true, tension: 0.3 }]
    };
    const caloriesData = {
      labels,
      datasets: [{ label: 'Calories (kcal)', data: windowLogs.map((l) => Engine.getResolvedNutrition(l, profile).totalCalories), backgroundColor: 'rgba(53, 198, 176, 0.78)', borderRadius: 6 }]
    };
    const macrosData = {
      labels,
      datasets: [
        { label: 'Protein (g)', data: windowLogs.map((l) => Engine.getResolvedNutrition(l, profile).totalProtein), borderColor: '#35C6B0', tension: 0.3 },
        { label: 'Carbs (g)', data: windowLogs.map((l) => Engine.getResolvedNutrition(l, profile).totalCarbs), borderColor: '#A99AEF', tension: 0.3 },
        { label: 'Fats (g)', data: windowLogs.map((l) => Engine.getResolvedNutrition(l, profile).totalFats), borderColor: '#F2B880', tension: 0.3 }
      ]
    };
    const sleepScreenData = {
      labels,
      datasets: [
        { label: 'Sleep (hrs)', data: windowLogs.map((l) => l.sleep?.hours || 0), borderColor: '#A99AEF', tension: 0.3 },
        { label: 'Screen Time (hrs)', data: windowLogs.map((l) => l.mental?.screenTimeHours || 0), borderColor: '#F2B880', tension: 0.3 }
      ]
    };
    const stepsData = {
      labels,
      datasets: [{ label: 'Daily Steps', data: windowLogs.map((l) => l.activity?.steps || 0), backgroundColor: 'rgba(169, 154, 239, 0.78)', borderRadius: 6 }]
    };
    const overallData = {
      labels,
      datasets: [{ label: 'Overall Lifestyle Consistency', data: windowLogs.map((l) => Engine.scoreDayPillars(l, profile).overall), borderColor: '#35C6B0', backgroundColor: 'rgba(53, 198, 176, 0.15)', fill: true, tension: 0.35 }]
    };

    const logA = dailyLogs.find((l) => l.date === compareA);
    const logB = dailyLogs.find((l) => l.date === compareB);

    const handleDownloadPDF = () => {
      Engine.downloadHealthReportPDF(profile, windowLogs.length ? windowLogs : dailyLogs, periodLabel);
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold bv-text">My Progress & Health Reports</h1>
            <p className="text-xs sm:text-sm bv-muted mt-1">
              {isDemoMode ? 'Viewing Sample Profile data.' : 'Generated directly from your saved daily records.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="flex gap-1.5 bv-card p-1 rounded-xl">
              <button type="button" onClick={() => setTab('reports')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${tab === 'reports' ? 'bg-[#35C6B0] text-[#171B35]' : 'bv-muted'}`}>
                Charts & History
              </button>
              <button type="button" onClick={() => setTab('measurements')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${tab === 'measurements' ? 'bg-[#35C6B0] text-[#171B35]' : 'bv-muted'}`}>
                Real Measurements
              </button>
            </div>
            {dailyLogs.length > 0 && (
              <button type="button" onClick={handleDownloadPDF} className="px-3.5 py-2 rounded-xl bv-btn-primary text-xs flex items-center gap-1.5">
                <Icon name="download" size={14} />
                <span>Download PDF Report</span>
              </button>
            )}
          </div>
        </div>

        {tab === 'measurements' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onAddExternalLog({
                  ...extForm,
                  weightKg: extForm.weightKg ? Number(extForm.weightKg) : null,
                  restingHrBpm: extForm.restingHrBpm ? Number(extForm.restingHrBpm) : null,
                  waistCm: extForm.waistCm ? Number(extForm.waistCm) : null,
                  enduranceRating: Number(extForm.enduranceRating),
                  energyRating: Number(extForm.energyRating)
                });
                setExtForm({ ...extForm, strengthFeel: '' });
              }}
              className="lg:col-span-5 bv-card rounded-3xl p-5 space-y-4 text-xs"
            >
              <h2 className="text-base font-bold bv-text">Record Actual Measurement or Feel</h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block bv-muted font-semibold mb-1">Date</label>
                  <input type="date" value={extForm.date} max={todayStr} onChange={(e) => setExtForm({ ...extForm, date: e.target.value })} className="w-full px-3 py-2 rounded-xl bv-input" />
                </div>
                <div>
                  <label className="block bv-muted font-semibold mb-1">Type</label>
                  <select value={extForm.entryType} onChange={(e) => setExtForm({ ...extForm, entryType: e.target.value })} className="w-full px-3 py-2 rounded-xl bv-input">
                    <option value="measured">Real Measurement</option>
                    <option value="user-reported">How I Feel</option>
                  </select>
                </div>
                <div>
                  <label className="block bv-muted font-semibold mb-1">Weight (kg)</label>
                  <input type="number" step="any" value={extForm.weightKg} onChange={(e) => setExtForm({ ...extForm, weightKg: e.target.value })} className="w-full px-3 py-2 rounded-xl bv-input" />
                </div>
                <div>
                  <label className="block bv-muted font-semibold mb-1">Resting Pulse (bpm)</label>
                  <input type="number" placeholder="e.g. 68" value={extForm.restingHrBpm} onChange={(e) => setExtForm({ ...extForm, restingHrBpm: e.target.value })} className="w-full px-3 py-2 rounded-xl bv-input" />
                </div>
                <div>
                  <label className="block bv-muted font-semibold mb-1">Waist (cm)</label>
                  <input type="number" step="any" value={extForm.waistCm} onChange={(e) => setExtForm({ ...extForm, waistCm: e.target.value })} className="w-full px-3 py-2 rounded-xl bv-input" />
                </div>
                <div>
                  <label className="block bv-muted font-semibold mb-1">Energy ({extForm.energyRating}/10)</label>
                  <input type="range" min="1" max="10" value={extForm.energyRating} onChange={(e) => setExtForm({ ...extForm, energyRating: e.target.value })} className="w-full bv-slider mt-2" />
                </div>
              </div>
              <input type="text" value={extForm.strengthFeel} onChange={(e) => setExtForm({ ...extForm, strengthFeel: e.target.value })} placeholder="Optional note (e.g. Felt energetic on stairs)" className="w-full px-3 py-2 rounded-xl bv-input" />
              <button type="submit" className="w-full py-2.5 rounded-xl bv-btn-primary">Save Measurement</button>
            </form>

            <div className="lg:col-span-7 bv-card rounded-3xl p-5 space-y-3">
              <h2 className="text-base font-bold bv-text">Saved Measurements vs. Estimates</h2>
              <p className="text-xs bv-muted">Real measurements stay clearly separated from habit-based estimates.</p>
              {externalLogs.length === 0 ? (
                <p className="text-xs bv-muted py-4">No measurements logged yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {externalLogs.map((e) => (
                    <div key={e.id} className="bv-card-soft rounded-xl p-3 text-xs flex flex-wrap justify-between gap-2">
                      <div>
                        <span className="font-bold bv-text">{e.date}</span> •{' '}
                        {e.weightKg && <span>Weight: <strong>{e.weightKg} kg</strong> </span>}
                        {e.restingHrBpm && <span>• Pulse: <strong>{e.restingHrBpm} bpm</strong> </span>}
                        {e.waistCm && <span>• Waist: <strong>{e.waistCm} cm</strong> </span>}
                        {e.strengthFeel && <div className="bv-muted mt-0.5">{e.strengthFeel}</div>}
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold self-start ${e.entryType === 'measured' ? 'bv-badge-teal' : 'bv-badge-lavender'}`}>
                        {e.entryType === 'measured' ? 'Real Measurement' : 'Self-Reported'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : dailyLogs.length === 0 ? (
          <div className="bv-card rounded-3xl p-8 text-center space-y-3">
            <h2 className="text-lg font-bold bv-text">No Saved Daily Records Yet</h2>
            <p className="text-sm bv-muted max-w-md mx-auto">
              Your graphs and progress analysis appear automatically once you log your first day — we never show sample numbers as your real progress.
            </p>
            <button type="button" onClick={() => onNavigate('tracker')} className="px-5 py-2.5 rounded-xl bv-btn-primary text-sm">
              Log Your First Day
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Period Filter */}
            <div className="bv-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'daily', label: 'Daily Report' },
                  { id: 'weekly', label: 'Weekly (7D)' },
                  { id: 'monthly', label: 'Monthly (30D)' },
                  { id: 'custom', label: 'Custom Range' }
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPeriod(p.id)}
                    className={`px-3 py-1.5 rounded-xl font-bold border ${
                      period === p.id ? 'bg-[#35C6B0] text-[#171B35] border-[#35C6B0]' : 'bv-btn-secondary'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {period === 'daily' && (
                <select value={selectedDayDate} onChange={(e) => setSelectedDayDate(e.target.value)} className="px-3 py-1.5 rounded-xl bv-input">
                  {dailyLogs.map((l) => <option key={l.date} value={l.date}>{l.date}</option>)}
                </select>
              )}

              {period === 'custom' && (
                <div className="flex items-center gap-2">
                  <input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} className="px-2.5 py-1.5 rounded-xl bv-input" />
                  <span>to</span>
                  <input type="date" value={customTo} max={todayStr} onChange={(e) => setCustomTo(e.target.value)} className="px-2.5 py-1.5 rounded-xl bv-input" />
                </div>
              )}
            </div>

            {/* Automatic Progress Analysis */}
            <div className="bv-card rounded-3xl p-5 space-y-3">
              <h2 className="text-base font-bold bv-text">Automatic Progress Analysis ({periodLabel})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="bv-badge-teal rounded-2xl p-3.5 space-y-1">
                  <div className="font-bold">What Improved</div>
                  {analysis.improved.length ? analysis.improved.map((t, i) => <p key={i}>• {t}</p>) : <p>Keep logging multiple days to spot upward gains.</p>}
                </div>
                <div className="bv-badge-peach rounded-2xl p-3.5 space-y-1">
                  <div className="font-bold">What Decreased / Needs Care</div>
                  {analysis.decreased.length || analysis.attention.length
                    ? [...analysis.decreased, ...analysis.attention].slice(0, 3).map((t, i) => <p key={i}>• {t}</p>)
                    : <p>No major drops detected in this window.</p>}
                </div>
                <div className="bv-badge-lavender rounded-2xl p-3.5 space-y-1">
                  <div className="font-bold">Consistent Habits</div>
                  {analysis.consistent.length ? analysis.consistent.map((t, i) => <p key={i}>• {t}</p>) : <p>Consistency appears as more days match your goals.</p>}
                </div>
                <div className="bv-card-soft rounded-2xl p-3.5 space-y-1">
                  <div className="font-bold bv-text">What to Focus On Next</div>
                  <p className="bv-muted">{analysis.nextFocus}</p>
                </div>
              </div>
            </div>

            {/* Graphical Reports Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bv-card rounded-2xl p-5">
                <h3 className="text-sm font-bold bv-text mb-2">Daily Water Intake (Litres)</h3>
                <LineTrendChart labels={labels} datasets={waterData.datasets} height={200} yMax={5} theme={theme} />
              </div>
              <div className="bv-card rounded-2xl p-5">
                <h3 className="text-sm font-bold bv-text mb-2">Calories Intake (kcal)</h3>
                <BarComparisonChart labels={labels} datasets={caloriesData.datasets} height={200} theme={theme} />
              </div>
              <div className="bv-card rounded-2xl p-5">
                <h3 className="text-sm font-bold bv-text mb-2">Protein, Carbohydrates & Fats (g)</h3>
                <LineTrendChart labels={labels} datasets={macrosData.datasets} height={200} theme={theme} />
              </div>
              <div className="bv-card rounded-2xl p-5">
                <h3 className="text-sm font-bold bv-text mb-2">Sleep Hours & Screen Time (hrs)</h3>
                <LineTrendChart labels={labels} datasets={sleepScreenData.datasets} height={200} yMax={16} theme={theme} />
              </div>
              <div className="bv-card rounded-2xl p-5">
                <h3 className="text-sm font-bold bv-text mb-2">Physical Activity (Daily Steps)</h3>
                <BarComparisonChart labels={labels} datasets={stepsData.datasets} height={200} theme={theme} />
              </div>
              <div className="bv-card rounded-2xl p-5">
                <h3 className="text-sm font-bold bv-text mb-2">Overall Lifestyle Progress</h3>
                <LineTrendChart labels={labels} datasets={overallData.datasets} height={200} yMax={100} theme={theme} />
              </div>
            </div>

            {/* Compare Periods / Any 2 Days */}
            {dailyLogs.length >= 2 && logA && logB && (
              <div className="bv-card rounded-3xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-bold bv-text">Compare Any Two Days</h2>
                  <div className="flex items-center gap-2 text-xs">
                    <select value={logA.date} onChange={(e) => setCompareA(e.target.value)} className="px-3 py-1.5 rounded-xl bv-input">
                      {dailyLogs.map((l) => <option key={l.date} value={l.date}>Day 1: {l.date}</option>)}
                    </select>
                    <span className="bv-muted font-bold">vs</span>
                    <select value={logB.date} onChange={(e) => setCompareB(e.target.value)} className="px-3 py-1.5 rounded-xl bv-input">
                      {dailyLogs.map((l) => <option key={l.date} value={l.date}>Day 2: {l.date}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                  {[
                    { label: 'Water', a: logA.hydration?.waterLiters, b: logB.hydration?.waterLiters, unit: ' L' },
                    { label: 'Steps', a: logA.activity?.steps, b: logB.activity?.steps, unit: '' },
                    { label: 'Sleep', a: logA.sleep?.hours, b: logB.sleep?.hours, unit: ' hrs' },
                    { label: 'Calories', a: Engine.getResolvedNutrition(logA, profile).totalCalories, b: Engine.getResolvedNutrition(logB, profile).totalCalories, unit: ' kcal' },
                    { label: 'Screen Time', a: logA.mental?.screenTimeHours, b: logB.mental?.screenTimeHours, unit: ' hrs' }
                  ].map((m) => (
                    <div key={m.label} className="bv-card-soft rounded-xl p-3">
                      <div className="bv-muted">{m.label}</div>
                      <div className="font-bold bv-text mt-0.5">{m.a}{m.unit} → {m.b}{m.unit}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* History Table with Edit & Delete */}
            <div className="bv-card rounded-3xl p-5">
              <h2 className="text-base font-bold bv-text mb-3">Saved Daily Records</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--bv-border)] bv-muted">
                      <th className="py-2 pr-3">Date</th>
                      <th className="py-2 px-3">Food</th>
                      <th className="py-2 px-3">Water</th>
                      <th className="py-2 px-3">Steps</th>
                      <th className="py-2 px-3">Sleep</th>
                      <th className="py-2 px-3">Screens</th>
                      <th className="py-2 pl-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--bv-border)]">
                    {dailyLogs.map((l) => {
                      const nut = Engine.getResolvedNutrition(l, profile);
                      return (
                        <tr key={l.date}>
                          <td className="py-2.5 pr-3 font-bold bv-text">{l.date}</td>
                          <td className="py-2.5 px-3">{nut.totalCalories} kcal ({nut.totalProtein}g P)</td>
                          <td className="py-2.5 px-3">{l.hydration?.waterLiters} L</td>
                          <td className="py-2.5 px-3">{(l.activity?.steps || 0).toLocaleString()}</td>
                          <td className="py-2.5 px-3">{l.sleep?.hours} hrs</td>
                          <td className="py-2.5 px-3">{l.mental?.screenTimeHours} hrs</td>
                          <td className="py-2.5 pl-3 text-right space-x-2">
                            <button type="button" onClick={() => onEditLogDate(l.date)} className="text-[#0F8B79] dark:text-[#35C6B0] font-bold hover:underline">
                              Edit
                            </button>
                            <button type="button" onClick={() => onDeleteLog(l.date)} className="text-rose-500 font-semibold hover:underline">
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ========================================================================
     2. FUTURE HEALTH TRENDS (7 / 30 / 90 DAYS + WHAT IF I CONTINUE?)
     ======================================================================== */
  function FutureTrendsPage({ profile, dailyLogs, theme, onNavigate }) {
    const [horizon, setHorizon] = useState(30);
    const [whatIf, setWhatIf] = useState({
      sleepRegular: false,
      increaseExercise: false,
      improveProtein: false,
      maintainWater: false
    });

    const prediction = Engine.predictFutureTrends(dailyLogs, profile, horizon, whatIf);

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold bv-text">Future Health Trends</h1>
            <p className="text-xs sm:text-sm bv-muted mt-1">
              Explore how continuing or upgrading your current lifestyle habits may shape your consistency over time.
            </p>
          </div>
          <div className="flex gap-1.5 bv-card p-1.5 rounded-2xl">
            {[7, 30, 90].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setHorizon(d)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                  horizon === d ? 'bg-[#35C6B0] text-[#171B35]' : 'bv-muted'
                }`}
              >
                Next {d} Days
              </button>
            ))}
          </div>
        </div>

        <div className="bv-badge-lavender rounded-2xl px-4 py-3 text-xs flex items-start gap-2">
          <Icon name="shieldCheck" size={16} className="mt-0.5" />
          <span>
            <strong>Transparent Habit Projection:</strong> Estimates are calculated from your actual recorded history — they do not predict or diagnose diseases, and do not guarantee weight loss or medical outcomes.
          </span>
        </div>

        {!prediction.sufficientData ? (
          <div className="bv-card rounded-3xl p-8 text-center space-y-3">
            <h2 className="text-lg font-bold bv-text">More Daily Records Needed</h2>
            <p className="text-sm bv-muted max-w-lg mx-auto">{prediction.message}</p>
            <button type="button" onClick={() => onNavigate('tracker')} className="px-5 py-2.5 rounded-xl bv-btn-primary text-sm">
              Log Daily Habits
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Interactive "What If I Continue?" Toggles */}
            <div className="bv-card rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold bv-text">What If I Continue?</h2>
                  <p className="text-xs bv-muted">Toggle healthy changes below to compare projected trends against your current path.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                {[
                  { key: 'sleepRegular', label: 'What if I sleep regularly?' },
                  { key: 'increaseExercise', label: 'What if I increase daily exercise?' },
                  { key: 'improveProtein', label: 'What if I improve protein intake?' },
                  { key: 'maintainWater', label: 'What if I maintain water intake?' }
                ].map((item) => {
                  const active = whatIf[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setWhatIf({ ...whatIf, [item.key]: !active })}
                      className={`p-3 rounded-xl border text-left font-bold transition-all ${
                        active ? 'bg-[#35C6B0] text-[#171B35] border-[#35C6B0]' : 'bv-btn-secondary'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}{item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Graphical Historical vs Projected Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 bv-card rounded-3xl p-5 space-y-3">
                <h2 className="text-base font-bold bv-text">
                  Recorded History vs. Next {horizon} Days Trend
                </h2>
                <LineTrendChart
                  labels={prediction.chart.labels}
                  datasets={[
                    {
                      label: 'Actual Recorded Habits',
                      data: prediction.chart.historySeries,
                      borderColor: '#35C6B0',
                      backgroundColor: 'rgba(53, 198, 176, 0.14)',
                      fill: true,
                      tension: 0.3
                    },
                    {
                      label: 'If Current Habits Continue',
                      data: prediction.chart.currentProjSeries,
                      borderColor: '#A99AEF',
                      borderDash: [6, 5],
                      tension: 0.3
                    },
                    ...(prediction.appliedScenarios.length > 0
                      ? [
                          {
                            label: 'With "What-If" Improvements',
                            data: prediction.chart.whatIfProjSeries,
                            borderColor: '#F2B880',
                            borderDash: [4, 4],
                            tension: 0.3
                          }
                        ]
                      : [])
                  ]}
                  height={260}
                  yMax={100}
                  theme={theme}
                />
              </div>

              <div className="lg:col-span-4 bv-card rounded-3xl p-5 space-y-4 text-xs">
                <h3 className="text-base font-bold bv-text">What Shapes This Projection</h3>
                <p className="bv-text leading-relaxed">{prediction.summaryText}</p>
                <div className="space-y-2">
                  <div className="font-bold bv-muted uppercase text-[11px]">Influencing Habits</div>
                  {prediction.influencingHabits.map((h, i) => (
                    <div key={i} className="bv-card-soft rounded-xl p-2.5">{h}</div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return { ProgressPage, FutureTrendsPage };
})();
