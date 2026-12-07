/**
 * BODYVERSE - Welcoming Landing Page, Guided Multi-Step Onboarding
 * (Basic Profile -> Medical History & Reports -> Female Menstrual Health -> Ready)
 */

window.BodyverseEntry = (function () {
  const { useState, useEffect } = React;
  const { Icon } = window.BodyverseIcons;
  const { AnatomyTwinSVG } = window.BodyverseAnatomy;
  const { SYSTEMS } = window.BodyverseData;

  const CONDITION_OPTIONS = [
    'Diabetes', 'Hypertension (High BP)', 'Thyroid Disorder', 'PCOS',
    'High Cholesterol', 'Asthma', 'Anemia', 'Acid Reflux / GERD', 'Joint / Knee Pain'
  ];

  const ALLERGY_OPTIONS = ['Nuts', 'Peanuts', 'Dairy / Lactose', 'Gluten / Wheat', 'Eggs', 'Fish / Seafood', 'Soy'];

  function BrandLogo({ compact = false }) {
    return (
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-[#35C6B0] flex items-center justify-center text-[#171B35] shadow-sm">
          <Icon name="activity" size={18} />
        </div>
        <div>
          <div className="font-extrabold tracking-tight bv-text text-lg leading-none">
            BODY<span className="text-[#35C6B0]">VERSE</span>
          </div>
          {!compact && (
            <p className="text-[11px] bv-muted mt-0.5">
              Your Life. Your Body. Your Health.
            </p>
          )}
        </div>
      </div>
    );
  }

  function LandingPage({
    hasProfile,
    profileName,
    theme,
    onToggleTheme,
    onGetStarted,
    onGoDashboard,
    onLaunchDemo,
    onImportProfile,
    backendStatus,
    onSelectServerProfile,
    onLogin
  }) {
    const [previewSystem, setPreviewSystem] = useState('cardiovascular');
    const [loginModalOpen, setLoginModalOpen] = useState(false);
    const [loginIdentifier, setLoginIdentifier] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [loginError, setLoginError] = useState('');
    const [loginBusy, setLoginBusy] = useState(false);
    const [importError, setImportError] = useState('');
    const activeSys = SYSTEMS[previewSystem];

    const handleLoginSubmit = async (e) => {
      e.preventDefault();
      if (!loginIdentifier.trim()) {
        setLoginError('Please enter your email or name.');
        return;
      }
      setLoginError('');
      setLoginBusy(true);
      const res = onLogin ? await onLogin({ identifier: loginIdentifier.trim(), password: loginPassword }) : { ok: false, error: 'Login unavailable.' };
      setLoginBusy(false);
      if (res && res.ok) {
        setLoginModalOpen(false);
        setLoginPassword('');
      } else {
        setLoginError((res && res.error) || 'Could not find that account. Check your details or sign up as a New User.');
      }
    };

    const handleFileRestore = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          if (!parsed.profile || !parsed.profile.name) {
            setImportError('This file does not look like a BODYVERSE profile backup.');
            return;
          }
          setImportError('');
          setLoginModalOpen(false);
          onImportProfile(parsed);
        } catch (err) {
          setImportError('Could not read this file. Please choose a valid JSON backup.');
        }
      };
      reader.readAsText(file);
    };

    return (
      <div className="min-h-screen bv-page-bg flex flex-col">
        {/* Clean Header */}
        <header className="sticky top-0 z-30 border-b border-[var(--bv-border)] bg-[var(--bv-surface)]/95 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <BrandLogo />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleTheme}
                className="p-2 rounded-xl bv-btn-secondary"
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label="Toggle theme"
              >
                <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
              </button>
              <button
                type="button"
                onClick={() => setLoginModalOpen(true)}
                className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bv-btn-secondary flex items-center gap-1.5"
              >
                <Icon name="user" size={15} className="text-[#35C6B0]" />
                <span>{hasProfile ? 'Switch / Login' : 'Login'}</span>
              </button>
              <button
                type="button"
                onClick={hasProfile ? onGoDashboard : onGetStarted}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm bv-btn-primary flex items-center gap-1.5"
              >
                <span>{hasProfile ? `Open App (${profileName})` : 'New User'}</span>
                <Icon name="arrowRight" size={15} />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-14">
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bv-badge-teal text-xs font-semibold">
                <Icon name="heart" size={14} />
                <span>Your Everyday Health & Lifestyle Companion</span>
              </div>

              <div className="space-y-3">
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] bv-text">
                  Your daily lifestyle affects your body.{' '}
                  <span className="text-[#35C6B0]">BODYVERSE helps you understand the connection.</span>
                </h1>
              </div>

              <p className="text-base sm:text-lg bv-muted leading-relaxed max-w-xl">
                Track your meals in plain words or voice, log water, sleep, and daily movement, explore simple body insights, and ask our AI Companion anytime — all designed for everyday people.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={hasProfile ? onGoDashboard : onGetStarted}
                  className="px-7 py-3.5 rounded-2xl text-sm sm:text-base bv-btn-primary flex items-center gap-2"
                >
                  <span>{hasProfile ? `Continue as ${profileName}` : 'New User'}</span>
                  <Icon name="arrowRight" size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => setLoginModalOpen(true)}
                  className="px-6 py-3.5 rounded-2xl font-semibold text-sm sm:text-base bv-btn-secondary flex items-center gap-2"
                >
                  <Icon name="user" size={16} className="text-[#35C6B0]" />
                  <span>Login</span>
                </button>
                {hasProfile && (
                  <button
                    type="button"
                    onClick={onGetStarted}
                    className="px-4 py-3.5 rounded-2xl font-semibold text-sm bv-btn-secondary"
                  >
                    + New User
                  </button>
                )}
              </div>
            </div>

            {/* Interactive Body Illustration */}
            <div className="lg:col-span-6">
              <div className="bv-card rounded-3xl p-5 sm:p-6">
                <div className="mb-3">
                  <h2 className="text-base font-bold bv-text">Explore Your Body</h2>
                  <p className="text-xs bv-muted">Tap any system to learn what it does in simple words</p>
                </div>

                <AnatomyTwinSVG
                  selectedSystem={previewSystem}
                  onSelectSystem={setPreviewSystem}
                  showStatusDots={false}
                  theme={theme}
                />

                <div className="mt-4 rounded-2xl bv-card-soft p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: activeSys.accentHex }} />
                    <span className="text-sm font-bold bv-text">{activeSys.name}</span>
                  </div>
                  <p className="text-xs sm:text-sm bv-muted leading-relaxed">{activeSys.basicFunction}</p>
                </div>
              </div>
            </div>
          </section>

          {/* How It Works */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { n: '1', title: 'Create Your Personal Profile', desc: 'Share your basic goals plus optional medical conditions, medicines, and allergies.' },
              { n: '2', title: 'Speak or Type Your Meals & Habits', desc: 'Describe meals naturally (e.g. "1 bowl rice, 1 fish fry") and get automatic nutrition insights.' },
              { n: '3', title: 'See Trends & Ask AI Companion', desc: 'Track your history with charts, view 7–90 day trends, and get tailored food swaps.' }
            ].map((step) => (
              <div key={step.n} className="bv-card rounded-2xl p-6 space-y-2">
                <div className="w-8 h-8 rounded-xl bv-badge-teal font-extrabold text-sm flex items-center justify-center">
                  {step.n}
                </div>
                <h3 className="text-base font-bold bv-text">{step.title}</h3>
                <p className="text-sm bv-muted leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </section>
        </main>

        {/* Login Modal */}
        {loginModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
            <div className="bv-card rounded-3xl w-full max-w-md p-6 space-y-4 max-h-[92vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold bv-text">Login to BODYVERSE</h2>
                  <p className="text-xs bv-muted mt-0.5">Sign in with your account, restore a backup, or try a sample profile.</p>
                </div>
                <button type="button" onClick={() => setLoginModalOpen(false)} className="p-1.5 bv-muted">
                  <Icon name="x" size={18} />
                </button>
              </div>

              {(loginError || importError) && (
                <div className="rounded-xl bv-badge-peach p-3 text-xs">{loginError || importError}</div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold bv-text mb-1">Email or Name</label>
                  <input
                    type="text"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="e.g., priya@email.com or Priya"
                    className="w-full px-3.5 py-2.5 rounded-xl bv-input text-sm"
                  />
                </div>
                <div>
                  <label className="block font-bold bv-text mb-1">Password</label>
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-3.5 py-2.5 rounded-xl bv-input text-sm"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginModalOpen(false);
                      onGetStarted();
                    }}
                    className="text-xs font-bold text-[#0F8B79] dark:text-[#35C6B0] hover:underline"
                  >
                    New User? Create Account →
                  </button>
                  <button
                    type="submit"
                    disabled={loginBusy}
                    className="px-5 py-2.5 rounded-xl bv-btn-primary text-xs font-bold"
                  >
                    {loginBusy ? 'Logging in...' : 'Login'}
                  </button>
                </div>
              </form>

              <div className="space-y-2.5 pt-2 border-t border-[var(--bv-border)] text-xs">
                {backendStatus?.connected && backendStatus.profiles?.length > 0 && (
                  <div className="rounded-2xl bv-card-soft p-3.5 space-y-2">
                    <div className="font-bold bv-text flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span>Quick Select Saved Profile</span>
                    </div>
                    <div className="space-y-1.5 max-h-32 overflow-y-auto">
                      {backendStatus.profiles.filter((p) => !p.hasPassword).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setLoginModalOpen(false);
                            onSelectServerProfile && onSelectServerProfile(p.id);
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl bv-btn-secondary flex items-center justify-between"
                        >
                          <span>
                            <strong className="bv-text">{p.name}</strong>
                            <span className="bv-muted ml-2">({p.dailyLogsCount} days)</span>
                          </span>
                          <span className="text-[#35C6B0] font-bold">Open →</span>
                        </button>
                      ))}
                      {backendStatus.profiles.every((p) => p.hasPassword) && (
                        <div className="bv-muted text-[11px]">Password-protected accounts require login above.</div>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bv-btn-secondary font-semibold cursor-pointer">
                    <Icon name="upload" size={13} className="text-[#35C6B0]" />
                    <span>Restore Backup (.json)</span>
                    <input type="file" accept=".json,application/json" onChange={handleFileRestore} className="hidden" />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginModalOpen(false);
                      onLaunchDemo();
                    }}
                    className="px-3 py-2 rounded-xl bv-btn-secondary font-semibold text-[#0F8B79] dark:text-[#35C6B0]"
                  >
                    Try Sample Profile
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ========================================================================
     GUIDED MULTI-STEP ONBOARDING MODAL
     ======================================================================== */
  function OnboardingModal({ isOpen, initialProfile, onClose, onSave, onUseDemo }) {
    const [step, setStep] = useState(1); // 1: Basic, 2: Medical & Meds, 3: Menstrual (if Female), 4: Targets
    const [error, setError] = useState('');

    const [form, setForm] = useState({
      name: initialProfile?.name || '',
      email: initialProfile?.email || '',
      password: '',
      age: initialProfile?.age || 24,
      heightCm: initialProfile?.heightCm || 168,
      weightKg: initialProfile?.weightKg || 65,
      gender: initialProfile?.gender || '',
      fitnessGoal: initialProfile?.fitnessGoal || 'Build Endurance & Recovery',
      activityLevel: initialProfile?.activityLevel || 'Moderately Active',
      dietPreference: initialProfile?.dietPreference || 'All',
      allergies: initialProfile?.allergies || [],
      hasMedicalConditions: initialProfile?.hasMedicalConditions || false,
      medicalConditions: initialProfile?.medicalConditions || [],
      medicines: initialProfile?.medicines || [],
      uploadedReports: initialProfile?.uploadedReports || [],
      menstrualHealth: initialProfile?.menstrualHealth || {
        lastPeriodDate: '',
        cycleLength: 28,
        periodDuration: 5,
        regularity: 'Regular',
        symptoms: [],
        notes: '',
        history: []
      }
    });

    const [customCondition, setCustomCondition] = useState('');
    const [medName, setMedName] = useState('');
    const [medDose, setMedDose] = useState('');
    const [medFreq, setMedFreq] = useState('Once daily');
    const [reportConsent, setReportConsent] = useState(false);
    const [pendingReport, setPendingReport] = useState(null);
    const [manualReportSummary, setManualReportSummary] = useState('');

    useEffect(() => {
      if (isOpen) {
        setStep(1);
        setError('');
      }
    }, [isOpen]);

    if (!isOpen) return null;

    const isFemale = form.gender === 'Female';
    const totalSteps = isFemale ? 4 : 3;
    const displayStep = !isFemale && step === 4 ? 3 : step;

    const validateStep1 = () => {
      if (!form.name.trim()) return 'Please enter your name.';
      if (Number(form.age) < 10 || Number(form.age) > 100) return 'Please enter a valid age (10–100).';
      if (Number(form.heightCm) < 100 || Number(form.heightCm) > 240) return 'Please enter height in cm (100–240).';
      if (Number(form.weightKg) < 30 || Number(form.weightKg) > 250) return 'Please enter weight in kg (30–250).';
      return '';
    };

    const handleNext = () => {
      if (step === 1) {
        const err = validateStep1();
        if (err) {
          setError(err);
          return;
        }
        setError('');
        setStep(2);
      } else if (step === 2) {
        setError('');
        setStep(isFemale ? 3 : 4);
      } else if (step === 3) {
        setError('');
        setStep(4);
      }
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
      const confirmedRec = {
        id: `rep-${Date.now()}`,
        fileName: pendingReport.fileName,
        uploadedAt: window.BodyverseData.daysAgoISO(0),
        extractedFindings: pendingReport.extractedFindings || [],
        manualSummary: manualReportSummary.trim(),
        confirmed: true
      };
      setForm({
        ...form,
        hasMedicalConditions: form.hasMedicalConditions || newConds.length > 0,
        medicalConditions: newConds,
        uploadedReports: [...form.uploadedReports, confirmedRec]
      });
      setPendingReport(null);
      setManualReportSummary('');
    };

    const handleAddMedicine = () => {
      if (!medName.trim()) return;
      setForm({
        ...form,
        medicines: [
          ...form.medicines,
          { id: `med-${Date.now()}`, name: medName.trim(), dosage: medDose.trim(), frequency: medFreq, notes: '' }
        ]
      });
      setMedName('');
      setMedDose('');
    };

    const previewTargets = window.BodyverseStorage.getDefaultTargets(form.activityLevel, Number(form.weightKg));

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
        <div className="bv-card rounded-3xl w-full max-w-2xl p-6 sm:p-7 max-h-[92vh] overflow-y-auto space-y-5">
          {/* Header & Progress Bar */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#35C6B0]">
                Step {displayStep} of {totalSteps}
              </span>
              <h2 className="text-xl font-extrabold bv-text mt-0.5">
                {step === 1 && 'New User — Create Your Profile'}
                {step === 2 && 'Medical History & Medicines (Optional)'}
                {step === 3 && 'Menstrual Health (Optional)'}
                {step === 4 && 'Your Personal Daily Guides'}
              </h2>
            </div>
            <button type="button" onClick={onClose} className="p-2 rounded-xl bv-btn-secondary">
              <Icon name="x" size={16} />
            </button>
          </div>

          <div className="w-full h-1.5 rounded-full bg-[var(--bv-border)] overflow-hidden">
            <div
              className="h-full bg-[#35C6B0] transition-all"
              style={{ width: `${Math.round((displayStep / totalSteps) * 100)}%` }}
            />
          </div>

          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bv-badge-peach text-xs flex items-center gap-2">
              <Icon name="alertTriangle" size={15} />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: BASIC PROFILE */}
          {step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-bold bv-text mb-1">Your Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Priya, Aarav"
                  className={`w-full px-3.5 py-2.5 rounded-xl bv-input text-sm ${error && !form.name.trim() ? 'border-rose-500' : ''}`}
                />
              </div>
              <div>
                <label className="block font-bold bv-text mb-1">Email (for Login)</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="e.g., priya@email.com"
                  className="w-full px-3.5 py-2 rounded-xl bv-input text-sm"
                />
              </div>
              <div>
                <label className="block font-bold bv-text mb-1">Password (for Login)</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Create a password"
                  className="w-full px-3.5 py-2 rounded-xl bv-input text-sm"
                />
              </div>
              <div>
                <label className="block font-bold bv-text mb-1">Age (years) *</label>
                <input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bv-input text-sm" />
              </div>
              <div>
                <label className="block font-bold bv-text mb-1">Gender</label>
                <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bv-input text-sm">
                  <option value="">Prefer not to say</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary</option>
                </select>
              </div>
              <div>
                <label className="block font-bold bv-text mb-1">Height (cm) *</label>
                <input type="number" value={form.heightCm} onChange={(e) => setForm({ ...form, heightCm: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bv-input text-sm" />
              </div>
              <div>
                <label className="block font-bold bv-text mb-1">Weight (kg) *</label>
                <input type="number" step="any" value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bv-input text-sm" />
              </div>
              <div>
                <label className="block font-bold bv-text mb-1">Main Goal</label>
                <select value={form.fitnessGoal} onChange={(e) => setForm({ ...form, fitnessGoal: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bv-input text-sm">
                  <option value="Build Endurance & Recovery">Build Stamina & Fitness</option>
                  <option value="Strength & Muscle Support">Get Stronger</option>
                  <option value="Energy & Sleep Consistency">Improve Sleep & Energy</option>
                  <option value="Balanced Weight & Mobility">Healthy Weight & Mobility</option>
                  <option value="Stress & Cognitive Wellness">Lower Stress & Feel Calmer</option>
                </select>
              </div>
              <div>
                <label className="block font-bold bv-text mb-1">Food Preference</label>
                <select value={form.dietPreference} onChange={(e) => setForm({ ...form, dietPreference: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bv-input text-sm">
                  <option value="All">No restriction (All foods)</option>
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Eggetarian">Eggetarian</option>
                  <option value="Vegan">Vegan</option>
                  <option value="Non-Vegetarian">Non-Vegetarian</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold bv-text mb-1.5">Any Food Allergies? (Optional)</label>
                <div className="flex flex-wrap gap-1.5">
                  {ALLERGY_OPTIONS.map((al) => {
                    const active = form.allergies.includes(al);
                    return (
                      <button
                        key={al}
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            allergies: active ? form.allergies.filter((x) => x !== al) : [...form.allergies, al]
                          })
                        }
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
          )}

          {/* STEP 2: MEDICAL HISTORY & REPORT UPLOAD */}
          {step === 2 && (
            <div className="space-y-4 text-xs">
              <div className="bv-card-soft rounded-2xl p-4 space-y-3">
                <div className="font-bold bv-text text-sm">Do you have any existing medical conditions?</div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, hasMedicalConditions: false, medicalConditions: [] })}
                    className={`px-4 py-2 rounded-xl font-bold border ${
                      !form.hasMedicalConditions ? 'bg-[#35C6B0] text-[#171B35] border-[#35C6B0]' : 'bv-btn-secondary'
                    }`}
                  >
                    No
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, hasMedicalConditions: true })}
                    className={`px-4 py-2 rounded-xl font-bold border ${
                      form.hasMedicalConditions ? 'bg-[#35C6B0] text-[#171B35] border-[#35C6B0]' : 'bv-btn-secondary'
                    }`}
                  >
                    Yes
                  </button>
                </div>

                {form.hasMedicalConditions && (
                  <div className="space-y-3 pt-2 border-t border-[var(--bv-border)]">
                    <div className="flex flex-wrap gap-1.5">
                      {CONDITION_OPTIONS.map((cond) => {
                        const active = form.medicalConditions.includes(cond);
                        return (
                          <button
                            key={cond}
                            type="button"
                            onClick={() =>
                              setForm({
                                ...form,
                                medicalConditions: active
                                  ? form.medicalConditions.filter((c) => c !== cond)
                                  : [...form.medicalConditions, cond]
                              })
                            }
                            className={`px-2.5 py-1 rounded-full font-semibold border ${
                              active ? 'bg-[#A99AEF] text-[#171B35] border-[#A99AEF]' : 'bv-btn-secondary'
                            }`}
                          >
                            {active ? '✓ ' : '+ '}{cond}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={customCondition}
                        onChange={(e) => setCustomCondition(e.target.value)}
                        placeholder="Add another condition (optional)"
                        className="flex-1 px-3 py-2 rounded-xl bv-input"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!customCondition.trim()) return;
                          setForm({ ...form, medicalConditions: [...new Set([...form.medicalConditions, customCondition.trim()])] });
                          setCustomCondition('');
                        }}
                        className="px-3 py-2 rounded-xl bv-btn-secondary font-bold"
                      >
                        Add
                      </button>
                    </div>

                    {/* Medical Report Upload with Consent */}
                    <div className="bv-card rounded-xl p-3 space-y-2">
                      <div className="font-bold bv-text">Upload Medical Report (PDF or Image, Optional)</div>
                      <label className="flex items-start gap-2 bv-muted cursor-pointer">
                        <input
                          type="checkbox"
                          checked={reportConsent}
                          onChange={(e) => setReportConsent(e.target.checked)}
                          className="mt-0.5"
                        />
                        <span>
                          I consent to BODYVERSE processing this file privately inside my browser to extract health summary notes. Nothing is uploaded to external servers.
                        </span>
                      </label>
                      {reportConsent && (
                        <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bv-btn-secondary font-semibold cursor-pointer">
                          <Icon name="upload" size={14} className="text-[#35C6B0]" />
                          <span>Choose PDF or Image</span>
                          <input type="file" accept=".pdf,image/*" onChange={handleReportUpload} className="hidden" />
                        </label>
                      )}
                      {pendingReport && (
                        <div className="bv-card-soft rounded-xl p-3 space-y-2">
                          <div className="font-bold bv-text">{pendingReport.fileName}</div>
                          <p className="bv-muted">{pendingReport.note}</p>
                          {pendingReport.extractedFindings.length > 0 && (
                            <div className="bv-badge-teal rounded-lg p-2">
                              Detected: {pendingReport.extractedFindings.join(', ')}
                            </div>
                          )}
                          <input
                            type="text"
                            value={manualReportSummary}
                            onChange={(e) => setManualReportSummary(e.target.value)}
                            placeholder="Review or add key report notes (e.g., HbA1c 6.4%, Low Vitamin D)"
                            className="w-full px-3 py-2 rounded-lg bv-input"
                          />
                          <button type="button" onClick={handleConfirmReport} className="px-3 py-1.5 rounded-lg bv-btn-primary">
                            Confirm Extracted Details
                          </button>
                        </div>
                      )}
                      {form.uploadedReports.length > 0 && (
                        <div className="text-[11px] text-[#0F8B79] dark:text-[#35C6B0] font-semibold">
                          ✓ {form.uploadedReports.length} report(s) confirmed
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Current Medicines */}
              <div className="bv-card-soft rounded-2xl p-4 space-y-2.5">
                <div className="font-bold bv-text">Current Medicines or Tablets (Optional)</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input type="text" value={medName} onChange={(e) => setMedName(e.target.value)} placeholder="Medicine name" className="px-3 py-2 rounded-xl bv-input" />
                  <input type="text" value={medDose} onChange={(e) => setMedDose(e.target.value)} placeholder="Dosage (optional)" className="px-3 py-2 rounded-xl bv-input" />
                  <div className="flex gap-1.5">
                    <select value={medFreq} onChange={(e) => setMedFreq(e.target.value)} className="flex-1 px-2 py-2 rounded-xl bv-input">
                      <option value="Once daily">Once daily</option>
                      <option value="Twice daily">Twice daily</option>
                      <option value="After meals">After meals</option>
                      <option value="As needed">As needed</option>
                    </select>
                    <button type="button" onClick={handleAddMedicine} className="px-3 py-2 rounded-xl bv-btn-secondary font-bold">Add</button>
                  </div>
                </div>
                {form.medicines.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {form.medicines.map((m) => (
                      <span key={m.id} className="bv-badge-lavender px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5">
                        {m.name} {m.dosage && `(${m.dosage})`} • {m.frequency}
                        <button type="button" onClick={() => setForm({ ...form, medicines: form.medicines.filter((x) => x.id !== m.id) })}>×</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: FEMALE-ONLY MENSTRUAL HEALTH */}
          {step === 3 && isFemale && (
            <div className="bv-card-soft rounded-2xl p-4 space-y-3 text-xs">
              <p className="bv-muted">
                Private to your profile — helps tailor gentle energy, hydration, and nutrition tips when relevant.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold bv-text mb-1">Last Period Start Date</label>
                  <input
                    type="date"
                    value={form.menstrualHealth.lastPeriodDate}
                    onChange={(e) => setForm({ ...form, menstrualHealth: { ...form.menstrualHealth, lastPeriodDate: e.target.value } })}
                    className="w-full px-3 py-2 rounded-xl bv-input"
                  />
                </div>
                <div>
                  <label className="block font-bold bv-text mb-1">Cycle Regularity</label>
                  <select
                    value={form.menstrualHealth.regularity}
                    onChange={(e) => setForm({ ...form, menstrualHealth: { ...form.menstrualHealth, regularity: e.target.value } })}
                    className="w-full px-3 py-2 rounded-xl bv-input"
                  >
                    <option value="Regular">Regular</option>
                    <option value="Somewhat Irregular">Somewhat Irregular</option>
                    <option value="Irregular">Irregular</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold bv-text mb-1">Average Cycle Length (days)</label>
                  <input
                    type="number" min="18" max="60"
                    value={form.menstrualHealth.cycleLength}
                    onChange={(e) => setForm({ ...form, menstrualHealth: { ...form.menstrualHealth, cycleLength: Number(e.target.value) } })}
                    className="w-full px-3 py-2 rounded-xl bv-input"
                  />
                </div>
                <div>
                  <label className="block font-bold bv-text mb-1">Period Duration (days)</label>
                  <input
                    type="number" min="1" max="14"
                    value={form.menstrualHealth.periodDuration}
                    onChange={(e) => setForm({ ...form, menstrualHealth: { ...form.menstrualHealth, periodDuration: Number(e.target.value) } })}
                    className="w-full px-3 py-2 rounded-xl bv-input"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold bv-text mb-1">Optional Symptoms or Notes</label>
                <input
                  type="text"
                  value={form.menstrualHealth.notes}
                  onChange={(e) => setForm({ ...form, menstrualHealth: { ...form.menstrualHealth, notes: e.target.value } })}
                  placeholder="e.g., Mild cramps, low energy on day 1–2"
                  className="w-full px-3 py-2 rounded-xl bv-input"
                />
              </div>
            </div>
          )}

          {/* STEP 4: SUMMARY & TARGETS */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="bv-card-soft rounded-2xl p-4 space-y-2 text-xs">
                <div className="font-bold text-sm bv-text">Everything is ready, {form.name}!</div>
                <p className="bv-muted">
                  Here are your suggested daily guides (you can customize them anytime in My Profile):
                </p>
                <div className="grid grid-cols-3 gap-2 text-center pt-1">
                  <div className="bv-card rounded-xl p-2.5">
                    <div className="bv-muted">Water</div>
                    <div className="font-extrabold text-sm text-[#35C6B0]">{previewTargets.waterTargetLiters} L</div>
                  </div>
                  <div className="bv-card rounded-xl p-2.5">
                    <div className="bv-muted">Steps</div>
                    <div className="font-extrabold text-sm text-[#A99AEF]">{previewTargets.stepTarget.toLocaleString()}</div>
                  </div>
                  <div className="bv-card rounded-xl p-2.5">
                    <div className="bv-muted">Sleep</div>
                    <div className="font-extrabold text-sm text-[#F2B880]">{previewTargets.sleepTargetHours} hrs</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--bv-border)]">
            {step === 1 ? (
              <button type="button" onClick={onUseDemo} className="text-xs font-semibold text-[#0F8B79] dark:text-[#35C6B0] hover:underline">
                Or try Sample Profile
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStep(step === 4 && !isFemale ? 2 : step - 1)}
                className="px-4 py-2 rounded-xl bv-btn-secondary text-xs font-semibold flex items-center gap-1"
              >
                <Icon name="arrowLeft" size={14} />
                <span>Back</span>
              </button>
            )}

            <div className="flex items-center gap-2">
              {(step === 2 || step === 3) && (
                <button type="button" onClick={handleNext} className="px-4 py-2 rounded-xl bv-btn-secondary text-xs font-semibold">
                  Skip →
                </button>
              )}
              {step < 4 ? (
                <button type="button" onClick={handleNext} className="px-5 py-2.5 rounded-xl bv-btn-primary text-xs flex items-center gap-1.5">
                  <span>Save & Continue</span>
                  <Icon name="arrowRight" size={14} />
                </button>
              ) : (
                <button type="button" onClick={() => onSave(form)} className="px-6 py-2.5 rounded-xl bv-btn-primary text-xs sm:text-sm">
                  Start Using BODYVERSE
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return { BrandLogo, LandingPage, OnboardingModal };
})();
