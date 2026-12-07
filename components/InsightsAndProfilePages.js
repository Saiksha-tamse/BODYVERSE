/**
 * BODYVERSE - My Profile Page
 * Includes:
 * - Personal details & daily targets
 * - Medical History (conditions, PDF/image upload with consent & confirm, current medicines)
 * - Female-only Menstrual Health & Cycle History Tracking
 * - Clean data export/reset (Hackathon Demo panel removed as requested)
 */

window.BodyverseInsightsPages = (function () {
  const { useState } = React;
  const { Icon } = window.BodyverseIcons;

  const CONDITION_OPTIONS = [
    'Diabetes', 'Hypertension (High BP)', 'Thyroid Disorder', 'PCOS',
    'High Cholesterol', 'Asthma', 'Anemia', 'Acid Reflux / GERD', 'Joint / Knee Pain'
  ];
  const ALLERGY_OPTIONS = ['Nuts', 'Peanuts', 'Dairy / Lactose', 'Gluten / Wheat', 'Eggs', 'Fish / Seafood', 'Soy'];
  const SYMPTOM_OPTIONS = ['Cramps', 'Fatigue', 'Bloating', 'Headache', 'Mood changes', 'None'];

  function ProfilePage({ profile, dailyLogs, isDemoMode, backendStatus, onBackendConnected, onUpdateProfile, onResetAll }) {
    const [form, setForm] = useState({
      name: profile?.name || '',
      age: profile?.age || 24,
      heightCm: profile?.heightCm || 168,
      weightKg: profile?.weightKg || 65,
      gender: profile?.gender || '',
      fitnessGoal: profile?.fitnessGoal || 'Build Endurance & Recovery',
      activityLevel: profile?.activityLevel || 'Moderately Active',
      dietPreference: profile?.dietPreference || 'All',
      allergies: profile?.allergies || [],
      hasMedicalConditions: Boolean(profile?.hasMedicalConditions),
      medicalConditions: profile?.medicalConditions || [],
      medicines: profile?.medicines || [],
      uploadedReports: profile?.uploadedReports || [],
      menstrualHealth: profile?.menstrualHealth || {
        lastPeriodDate: '',
        cycleLength: 28,
        periodDuration: 5,
        regularity: 'Regular',
        symptoms: [],
        notes: '',
        history: []
      },
      waterTargetLiters: profile?.waterTargetLiters || 2.5,
      sleepTargetHours: profile?.sleepTargetHours || 7.5,
      stepTarget: profile?.stepTarget || 8000
    });

    const [customCondition, setCustomCondition] = useState('');
    const [medName, setMedName] = useState('');
    const [medDose, setMedDose] = useState('');
    const [medFreq, setMedFreq] = useState('Once daily');
    const [medNotes, setMedNotes] = useState('');
    const [reportConsent, setReportConsent] = useState(false);
    const [pendingReport, setPendingReport] = useState(null);
    const [manualReportSummary, setManualReportSummary] = useState('');
    const [confirmReset, setConfirmReset] = useState(false);
    const [apiUrlInput, setApiUrlInput] = useState(() => (window.BodyverseAPI ? window.BodyverseAPI.getSavedApiUrl() : ''));
    const [apiCheckMsg, setApiCheckMsg] = useState('');

    const handleSave = (e) => {
      e.preventDefault();
      onUpdateProfile(form);
    };

    const handleReportUpload = async (e) => {
      const file = e.target.files?.[0];
      if (!file || !reportConsent) return;
      const analysis = await window.BodyverseEngine.analyzeMedicalReportFile(file);
      setPendingReport(analysis);
      setManualReportSummary('');
    };

    const handleConfirmReport = () => {
      if (!pendingReport) return;
      const newConds = [...new Set([...(form.medicalConditions || []), ...(pendingReport.extractedConditions || [])])];
      const rec = {
        id: `rep-${Date.now()}`,
        fileName: pendingReport.fileName,
        uploadedAt: window.BodyverseData.daysAgoISO(0),
        extractedFindings: pendingReport.extractedFindings || [],
        manualSummary: manualReportSummary.trim(),
        confirmed: true
      };
      const updated = {
        ...form,
        hasMedicalConditions: form.hasMedicalConditions || newConds.length > 0,
        medicalConditions: newConds,
        uploadedReports: [...form.uploadedReports, rec]
      };
      setForm(updated);
      onUpdateProfile(updated);
      setPendingReport(null);
      setManualReportSummary('');
    };

    const handleLogMenstrualEntry = () => {
      if (!form.menstrualHealth.lastPeriodDate) return;
      const entry = {
        id: `cycle-${Date.now()}`,
        startDate: form.menstrualHealth.lastPeriodDate,
        duration: form.menstrualHealth.periodDuration,
        regularity: form.menstrualHealth.regularity,
        symptoms: form.menstrualHealth.symptoms || [],
        notes: form.menstrualHealth.notes || ''
      };
      const existingHist = form.menstrualHealth.history || [];
      const nextMh = {
        ...form.menstrualHealth,
        history: [entry, ...existingHist.filter((h) => h.startDate !== entry.startDate)]
      };
      const updated = { ...form, menstrualHealth: nextMh };
      setForm(updated);
      onUpdateProfile(updated);
    };

    const handleExportJSON = () => {
      const state = window.BodyverseStorage.loadState();
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bodyverse-backup-${window.BodyverseData.daysAgoISO(0)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    };

    const isFemale = form.gender === 'Female';

    return (
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold bv-text">My Profile & Health Details</h1>
          <p className="text-xs sm:text-sm bv-muted mt-1">
            Personalize your goals, food preferences, medical history, and privacy settings.
            {isDemoMode && ' (Currently exploring Sample Profile — save changes to make it your own.)'}
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Basic Details & Targets */}
          <div className="bv-card rounded-3xl p-5 sm:p-6 space-y-4 text-xs">
            <h2 className="text-base font-bold bv-text">Personal Details & Daily Targets</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold bv-muted mb-1">Your Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-xl bv-input text-sm" />
              </div>
              <div>
                <label className="block font-semibold bv-muted mb-1">Age</label>
                <input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} className="w-full px-3 py-2 rounded-xl bv-input text-sm" />
              </div>
              <div>
                <label className="block font-semibold bv-muted mb-1">Gender</label>
                <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="w-full px-3 py-2 rounded-xl bv-input text-sm">
                  <option value="">Prefer not to say</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold bv-muted mb-1">Height (cm)</label>
                <input type="number" value={form.heightCm} onChange={(e) => setForm({ ...form, heightCm: e.target.value })} className="w-full px-3 py-2 rounded-xl bv-input text-sm" />
              </div>
              <div>
                <label className="block font-semibold bv-muted mb-1">Weight (kg)</label>
                <input type="number" step="any" value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} className="w-full px-3 py-2 rounded-xl bv-input text-sm" />
              </div>
              <div>
                <label className="block font-semibold bv-muted mb-1">Food Preference</label>
                <select value={form.dietPreference} onChange={(e) => setForm({ ...form, dietPreference: e.target.value })} className="w-full px-3 py-2 rounded-xl bv-input text-sm">
                  <option value="All">All foods</option>
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Eggetarian">Eggetarian</option>
                  <option value="Vegan">Vegan</option>
                  <option value="Non-Vegetarian">Non-Vegetarian</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold bv-muted mb-1">Main Goal</label>
                <select value={form.fitnessGoal} onChange={(e) => setForm({ ...form, fitnessGoal: e.target.value })} className="w-full px-3 py-2 rounded-xl bv-input text-sm">
                  <option value="Build Endurance & Recovery">Build Stamina & Fitness</option>
                  <option value="Strength & Muscle Support">Get Stronger</option>
                  <option value="Energy & Sleep Consistency">Improve Sleep & Energy</option>
                  <option value="Balanced Weight & Mobility">Healthy Weight & Mobility</option>
                  <option value="Stress & Cognitive Wellness">Lower Stress & Feel Calmer</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold bv-muted mb-1">Water Target (L)</label>
                <input type="number" step="any" value={form.waterTargetLiters} onChange={(e) => setForm({ ...form, waterTargetLiters: e.target.value })} className="w-full px-3 py-2 rounded-xl bv-input text-sm" />
              </div>
              <div>
                <label className="block font-semibold bv-muted mb-1">Sleep Target (hrs) & Steps</label>
                <div className="flex gap-2">
                  <input type="number" step="any" value={form.sleepTargetHours} onChange={(e) => setForm({ ...form, sleepTargetHours: e.target.value })} className="w-1/2 px-2.5 py-2 rounded-xl bv-input text-sm" />
                  <input type="number" step="100" value={form.stepTarget} onChange={(e) => setForm({ ...form, stepTarget: e.target.value })} className="w-1/2 px-2.5 py-2 rounded-xl bv-input text-sm" />
                </div>
              </div>
            </div>

            <div>
              <label className="block font-semibold bv-muted mb-1.5">Food Allergies (strictly avoided in suggestions)</label>
              <div className="flex flex-wrap gap-1.5">
                {ALLERGY_OPTIONS.map((al) => {
                  const active = form.allergies.includes(al);
                  return (
                    <button
                      key={al}
                      type="button"
                      onClick={() => setForm({ ...form, allergies: active ? form.allergies.filter((x) => x !== al) : [...form.allergies, al] })}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                        active ? 'bg-[#F2B880] text-[#171B35] border-[#F2B880]' : 'bv-btn-secondary'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}{al}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Medical History & Medicines */}
          <div className="bv-card rounded-3xl p-5 sm:p-6 space-y-4 text-xs">
            <h2 className="text-base font-bold bv-text">Medical History & Current Medicines</h2>
            <div className="flex items-center gap-3">
              <span className="font-semibold bv-text">Do you have any existing medical conditions?</span>
              <button type="button" onClick={() => setForm({ ...form, hasMedicalConditions: false, medicalConditions: [] })} className={`px-3 py-1 rounded-lg border font-bold ${!form.hasMedicalConditions ? 'bg-[#35C6B0] text-[#171B35] border-[#35C6B0]' : 'bv-btn-secondary'}`}>No</button>
              <button type="button" onClick={() => setForm({ ...form, hasMedicalConditions: true })} className={`px-3 py-1 rounded-lg border font-bold ${form.hasMedicalConditions ? 'bg-[#35C6B0] text-[#171B35] border-[#35C6B0]' : 'bv-btn-secondary'}`}>Yes</button>
            </div>

            {form.hasMedicalConditions && (
              <div className="space-y-3 pt-2 border-t border-[var(--bv-border)]">
                <div className="flex flex-wrap gap-1.5">
                  {CONDITION_OPTIONS.map((c) => {
                    const active = form.medicalConditions.includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setForm({ ...form, medicalConditions: active ? form.medicalConditions.filter((x) => x !== c) : [...form.medicalConditions, c] })}
                        className={`px-2.5 py-1 rounded-full font-semibold border ${active ? 'bg-[#A99AEF] text-[#171B35] border-[#A99AEF]' : 'bv-btn-secondary'}`}
                      >
                        {active ? '✓ ' : '+ '}{c}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input type="text" value={customCondition} onChange={(e) => setCustomCondition(e.target.value)} placeholder="Add another condition..." className="flex-1 px-3 py-2 rounded-xl bv-input" />
                  <button type="button" onClick={() => { if (!customCondition.trim()) return; setForm({ ...form, medicalConditions: [...new Set([...form.medicalConditions, customCondition.trim()])] }); setCustomCondition(''); }} className="px-3 py-2 rounded-xl bv-btn-secondary font-bold">Add</button>
                </div>

                {/* Medical Report Upload */}
                <div className="bv-card-soft rounded-2xl p-4 space-y-2.5">
                  <div className="font-bold bv-text">Medical Reports (PDF or Image)</div>
                  <label className="flex items-start gap-2 bv-muted cursor-pointer">
                    <input type="checkbox" checked={reportConsent} onChange={(e) => setReportConsent(e.target.checked)} className="mt-0.5" />
                    <span>I consent to BODYVERSE reading this file privately inside my browser. Nothing is sent to external servers.</span>
                  </label>
                  {reportConsent && (
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bv-btn-secondary font-semibold cursor-pointer">
                      <Icon name="upload" size={14} className="text-[#35C6B0]" />
                      <span>Upload PDF or Image Report</span>
                      <input type="file" accept=".pdf,image/*" onChange={handleReportUpload} className="hidden" />
                    </label>
                  )}
                  {pendingReport && (
                    <div className="bv-card rounded-xl p-3 space-y-2">
                      <div className="font-bold bv-text">{pendingReport.fileName}</div>
                      <p className="bv-muted">{pendingReport.note}</p>
                      {pendingReport.extractedFindings.length > 0 && (
                        <div className="bv-badge-teal rounded-lg p-2">Extracted: {pendingReport.extractedFindings.join(', ')}</div>
                      )}
                      <input type="text" value={manualReportSummary} onChange={(e) => setManualReportSummary(e.target.value)} placeholder="Review or enter key report notes before confirming" className="w-full px-3 py-2 rounded-lg bv-input" />
                      <button type="button" onClick={handleConfirmReport} className="px-3.5 py-1.5 rounded-lg bv-btn-primary">Confirm Report Details</button>
                    </div>
                  )}
                  {form.uploadedReports.map((r) => (
                    <div key={r.id} className="bv-card rounded-xl p-2.5 flex justify-between items-center">
                      <div>
                        <strong className="bv-text">{r.fileName}</strong> ({r.uploadedAt})
                        <div className="bv-muted">{[...(r.extractedFindings || []), r.manualSummary].filter(Boolean).join(' • ') || 'Uploaded & confirmed'}</div>
                      </div>
                      <button type="button" onClick={() => setForm({ ...form, uploadedReports: form.uploadedReports.filter((x) => x.id !== r.id) })} className="text-rose-500">Remove</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Current Medicines */}
            <div className="bv-card-soft rounded-2xl p-4 space-y-2.5">
              <div className="font-bold bv-text">Current Medicines & Tablets</div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input type="text" value={medName} onChange={(e) => setMedName(e.target.value)} placeholder="Medicine name" className="px-3 py-2 rounded-xl bv-input" />
                <input type="text" value={medDose} onChange={(e) => setMedDose(e.target.value)} placeholder="Dosage (e.g. 500mg)" className="px-3 py-2 rounded-xl bv-input" />
                <select value={medFreq} onChange={(e) => setMedFreq(e.target.value)} className="px-2 py-2 rounded-xl bv-input">
                  <option value="Once daily">Once daily</option>
                  <option value="Twice daily">Twice daily</option>
                  <option value="After meals">After meals</option>
                  <option value="Before breakfast">Before breakfast</option>
                  <option value="As needed">As needed</option>
                </select>
                <div className="flex gap-1.5">
                  <input type="text" value={medNotes} onChange={(e) => setMedNotes(e.target.value)} placeholder="Notes (optional)" className="flex-1 px-2.5 py-2 rounded-xl bv-input" />
                  <button
                    type="button"
                    onClick={() => {
                      if (!medName.trim()) return;
                      setForm({ ...form, medicines: [...form.medicines, { id: `med-${Date.now()}`, name: medName.trim(), dosage: medDose.trim(), frequency: medFreq, notes: medNotes.trim() }] });
                      setMedName(''); setMedDose(''); setMedNotes('');
                    }}
                    className="px-3 py-2 rounded-xl bv-btn-primary"
                  >
                    Add
                  </button>
                </div>
              </div>
              {form.medicines.length > 0 && (
                <div className="space-y-1.5">
                  {form.medicines.map((m) => (
                    <div key={m.id} className="bv-card rounded-xl px-3 py-2 flex justify-between items-center">
                      <span><strong>{m.name}</strong> {m.dosage && `(${m.dosage})`} • {m.frequency} {m.notes && `— ${m.notes}`}</span>
                      <button type="button" onClick={() => setForm({ ...form, medicines: form.medicines.filter((x) => x.id !== m.id) })} className="text-rose-500">Remove</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Female-Specific Menstrual Health Section */}
          {isFemale && (
            <div className="bv-card rounded-3xl p-5 sm:p-6 space-y-4 text-xs">
              <div>
                <h2 className="text-base font-bold bv-text">Menstrual Health & Cycle Tracking</h2>
                <p className="bv-muted">Private to you — shown only for female profiles and used gently for hydration, iron, and rest tips.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block font-semibold bv-muted mb-1">Last Period Start Date</label>
                  <input type="date" value={form.menstrualHealth.lastPeriodDate} onChange={(e) => setForm({ ...form, menstrualHealth: { ...form.menstrualHealth, lastPeriodDate: e.target.value } })} className="w-full px-3 py-2 rounded-xl bv-input" />
                </div>
                <div>
                  <label className="block font-semibold bv-muted mb-1">Cycle Length (days)</label>
                  <input type="number" min="18" max="60" value={form.menstrualHealth.cycleLength} onChange={(e) => setForm({ ...form, menstrualHealth: { ...form.menstrualHealth, cycleLength: Number(e.target.value) } })} className="w-full px-3 py-2 rounded-xl bv-input" />
                </div>
                <div>
                  <label className="block font-semibold bv-muted mb-1">Period Duration (days)</label>
                  <input type="number" min="1" max="14" value={form.menstrualHealth.periodDuration} onChange={(e) => setForm({ ...form, menstrualHealth: { ...form.menstrualHealth, periodDuration: Number(e.target.value) } })} className="w-full px-3 py-2 rounded-xl bv-input" />
                </div>
                <div>
                  <label className="block font-semibold bv-muted mb-1">Regularity</label>
                  <select value={form.menstrualHealth.regularity} onChange={(e) => setForm({ ...form, menstrualHealth: { ...form.menstrualHealth, regularity: e.target.value } })} className="w-full px-3 py-2 rounded-xl bv-input">
                    <option value="Regular">Regular</option>
                    <option value="Somewhat Irregular">Somewhat Irregular</option>
                    <option value="Irregular">Irregular</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold bv-muted mb-1.5">Symptoms (Optional)</label>
                <div className="flex flex-wrap gap-1.5">
                  {SYMPTOM_OPTIONS.map((sy) => {
                    const active = (form.menstrualHealth.symptoms || []).includes(sy);
                    return (
                      <button
                        key={sy}
                        type="button"
                        onClick={() => {
                          const curr = form.menstrualHealth.symptoms || [];
                          setForm({ ...form, menstrualHealth: { ...form.menstrualHealth, symptoms: active ? curr.filter((x) => x !== sy) : [...curr, sy] } });
                        }}
                        className={`px-2.5 py-1 rounded-full border font-semibold ${active ? 'bg-[#A99AEF] text-[#171B35] border-[#A99AEF]' : 'bv-btn-secondary'}`}
                      >
                        {sy}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input type="text" value={form.menstrualHealth.notes} onChange={(e) => setForm({ ...form, menstrualHealth: { ...form.menstrualHealth, notes: e.target.value } })} placeholder="Optional cycle notes..." className="flex-1 px-3 py-2 rounded-xl bv-input" />
                <button type="button" onClick={handleLogMenstrualEntry} className="px-4 py-2 rounded-xl bv-btn-secondary font-bold">
                  + Save Cycle to History
                </button>
              </div>
              {form.menstrualHealth.history?.length > 0 && (
                <div className="bv-card-soft rounded-xl p-3 space-y-1">
                  <div className="font-bold bv-text">Cycle History</div>
                  {form.menstrualHealth.history.map((h) => (
                    <div key={h.id} className="bv-muted">
                      • {h.startDate} ({h.duration} days, {h.regularity}) {h.symptoms?.length ? `— ${h.symptoms.join(', ')}` : ''} {h.notes}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="submit" className="px-6 py-3 rounded-xl bv-btn-primary text-sm">
              Save All Profile Changes
            </button>
          </div>
        </form>

        {/* Simple Privacy & Backup Bar + Backend Sync */}
        <div className="bv-card rounded-3xl p-5 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-bold bv-text text-sm">Data Privacy, Backend Sync & Backup</div>
            <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 ${
              backendStatus?.connected ? 'bv-badge-teal' : 'bv-card-soft bv-muted'
            }`}>
              <span className={`w-2 h-2 rounded-full ${backendStatus?.connected ? 'bg-emerald-400' : 'bg-slate-400'}`} />
              <span>{backendStatus?.connected ? 'SQLite Backend Connected' : 'Browser LocalStorage Only'}</span>
            </span>
          </div>
          <p className="bv-muted">
            {backendStatus?.connected
              ? `Your data (${dailyLogs.length} daily logs) is synced to the Python + SQLite backend database and cached locally in this browser.`
              : `Your data (${dailyLogs.length} daily logs) is stored privately inside this browser’s LocalStorage. Run the Python backend locally or connect a deployed backend URL below to enable database sync.`}
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={apiUrlInput}
              onChange={(e) => setApiUrlInput(e.target.value)}
              placeholder="Optional Backend URL (e.g., https://your-bodyverse-api.onrender.com)"
              className="flex-1 px-3 py-2 rounded-xl bv-input"
            />
            <button
              type="button"
              onClick={async () => {
                if (!window.BodyverseAPI) return;
                window.BodyverseAPI.setSavedApiUrl(apiUrlInput);
                const health = await window.BodyverseAPI.checkHealth();
                if (health.connected) {
                  const profiles = await window.BodyverseAPI.listProfiles();
                  const localState = window.BodyverseStorage.loadState();
                  await window.BodyverseAPI.syncFullState(localState);
                  onBackendConnected && onBackendConnected({ connected: true, profiles });
                  setApiCheckMsg('Connected and synced to backend database!');
                } else {
                  onBackendConnected && onBackendConnected({ connected: false, profiles: [] });
                  setApiCheckMsg('Could not reach backend URL — staying in Browser LocalStorage mode.');
                }
              }}
              className="px-4 py-2 rounded-xl bv-btn-secondary font-bold"
            >
              Connect & Sync
            </button>
          </div>
          {apiCheckMsg && <div className="text-[11px] font-semibold text-[#0F8B79] dark:text-[#35C6B0]">{apiCheckMsg}</div>}
          <div className="flex flex-wrap gap-2.5">
            <button type="button" onClick={handleExportJSON} className="px-4 py-2 rounded-xl bv-btn-secondary font-bold flex items-center gap-1.5">
              <Icon name="download" size={14} />
              <span>Export Profile Backup (.json)</span>
            </button>
            {!confirmReset ? (
              <button type="button" onClick={() => setConfirmReset(true)} className="px-4 py-2 rounded-xl bv-badge-peach font-bold">
                Clear Profile & Data
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => { setConfirmReset(false); onResetAll(); }} className="px-3 py-2 rounded-xl bg-rose-600 text-white font-bold">
                  Confirm Clear
                </button>
                <button type="button" onClick={() => setConfirmReset(false)} className="px-3 py-2 rounded-xl bv-btn-secondary font-semibold">
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return { ProfilePage };
})();
