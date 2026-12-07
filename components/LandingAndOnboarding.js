/**
 * BODYVERSE - Welcoming, Simple First Page & Personal Onboarding
 * Tagline: Your Life. Your Body. Your Health.
 * No technical jargon, no cluttered physiological scores on the landing screen.
 */

window.BodyverseEntry = (function () {
  const { useState } = React;
  const { Icon } = window.BodyverseIcons;
  const { AnatomyTwinSVG } = window.BodyverseAnatomy;
  const { SYSTEMS } = window.BodyverseData;

  function BrandLogo({ compact = false }) {
    return (
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-600 to-violet-600 p-[1.5px] shadow-[0_0_18px_rgba(34,211,238,0.32)]">
          <div className="w-full h-full rounded-[10px] bg-slate-950 flex items-center justify-center">
            <Icon name="activity" size={18} className="text-cyan-300" />
          </div>
        </div>
        <div>
          <span className="font-extrabold tracking-tight text-white text-lg leading-none block">
            BODY<span className="text-cyan-400">VERSE</span>
          </span>
          {!compact && (
            <p className="text-[11px] text-slate-400 mt-0.5">
              Your Life. Your Body. Your Health.
            </p>
          )}
        </div>
      </div>
    );
  }

  function LandingPage({ hasProfile, profileName, onGetStarted, onExploreBody, onLaunchDemo, onGoDashboard }) {
    const [previewSystem, setPreviewSystem] = useState('cardiovascular');
    const activeSys = SYSTEMS[previewSystem];

    return (
      <div className="min-h-screen bv-mesh-bg bv-grid-overlay text-slate-100 flex flex-col">
        {/* Clean Top Header */}
        <header className="sticky top-0 z-30 border-b border-slate-800/70 bg-slate-950/75 backdrop-blur-xl">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <BrandLogo />
            <div className="flex items-center gap-2.5">
              {hasProfile ? (
                <button
                  type="button"
                  onClick={onGoDashboard}
                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bv-btn-primary text-white flex items-center gap-1.5"
                >
                  <Icon name="user" size={15} />
                  <span>Open My Profile ({profileName})</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onLaunchDemo}
                  className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bv-btn-secondary text-cyan-200"
                >
                  Try Sample Profile
                </button>
              )}
              {!hasProfile && (
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bv-btn-primary text-white"
                >
                  Get Started
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Welcoming Hero Section */}
        <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left: Friendly Plain-English Intro */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/25 text-cyan-300 text-xs font-semibold">
                <span>Your Life. Your Body. Your Health.</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-white">
                Your daily lifestyle affects your body.{' '}
                <span className="bv-gradient-text">BODYVERSE helps you understand the connection.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
                Most health apps only count steps or calories. BODYVERSE shows you in plain,
                everyday language how your meals, water, sleep, movement, and stress work together
                inside your body—and gives simple tips you can actually use.
              </p>

              {/* Prominent Get Started + Existing Profile Access */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={hasProfile ? onGoDashboard : onGetStarted}
                  className="px-7 py-3.5 rounded-xl font-bold text-base bv-btn-primary text-white flex items-center gap-2"
                >
                  <span>{hasProfile ? `Continue as ${profileName}` : 'Get Started'}</span>
                  <Icon name="arrowRight" size={18} />
                </button>

                {hasProfile ? (
                  <button
                    type="button"
                    onClick={onGetStarted}
                    className="px-5 py-3.5 rounded-xl font-semibold text-sm bv-btn-secondary text-slate-200"
                  >
                    Create New Profile
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onExploreBody}
                    className="px-5 py-3.5 rounded-xl font-semibold text-sm bv-btn-secondary text-cyan-100 flex items-center gap-2"
                  >
                    <Icon name="eye" size={17} className="text-cyan-400" />
                    <span>Explore Sample Body</span>
                  </button>
                )}
              </div>

              <p className="text-xs text-slate-400">
                Free, private, and saved right in your browser — no medical knowledge needed.
              </p>
            </div>

            {/* Right: Clean Human Body Illustration (No scores or technical clutter) */}
            <div className="lg:col-span-6">
              <div className="bv-glass-bright rounded-3xl p-5 sm:p-6">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-sm sm:text-base font-bold text-white">
                    Tap any body system to see what it does
                  </h2>
                  <span className="text-xs text-cyan-300 font-medium">6 Body Systems</span>
                </div>

                <AnatomyTwinSVG
                  selectedSystem={previewSystem}
                  onSelectSystem={setPreviewSystem}
                  hideScores={true}
                  showScanline={false}
                />

                <div className="mt-4 rounded-2xl bg-slate-950/75 border border-slate-800 p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: activeSys.accentHex }}
                    />
                    <span className="text-sm font-bold text-white">
                      {activeSys.name} — {activeSys.friendlyLabel}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {activeSys.basicFunction}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* How It Works (Simple 3 Steps) */}
          <section className="space-y-5">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">How BODYVERSE Works</h2>
              <p className="text-sm text-slate-400 mt-1">
                Three simple steps to understand your body better every day.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bv-glass rounded-2xl p-6 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-400/30 text-blue-300 font-extrabold flex items-center justify-center text-sm">
                  1
                </div>
                <h3 className="text-base font-bold text-white">Tell Us About Your Day</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Simply select the everyday foods you ate (like idli, chapati, dal, rice, or fruit),
                  your water, walking, sleep, and stress. No manual calorie math needed.
                </p>
              </div>

              <div className="bv-glass rounded-2xl p-6 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 font-extrabold flex items-center justify-center text-sm">
                  2
                </div>
                <h3 className="text-base font-bold text-white">See How Your Body Responds</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Tap <strong>My Body</strong> to see in plain English how your heart, lungs,
                  stomach, muscles, bones, and brain respond to your daily routine.
                </p>
              </div>

              <div className="bv-glass rounded-2xl p-6 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-extrabold flex items-center justify-center text-sm">
                  3
                </div>
                <h3 className="text-base font-bold text-white">Get Clear, Everyday Tips</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  See practical suggestions tailored to your day—like adding a short walk,
                  drinking an extra glass of water, or winding down earlier for better sleep.
                </p>
              </div>
            </div>
          </section>

          {/* Simple Benefits */}
          <section className="bv-glass rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                Built for Everyday People, Not Medical Experts
              </h2>
              <ul className="space-y-1.5 text-sm text-slate-300 pt-1">
                <li className="flex items-center gap-2">
                  <Icon name="checkCircle" size={16} className="text-emerald-400" />
                  <span><strong>Automatic Meal Nutrition:</strong> Just pick what you ate—calories, protein, and carbs are estimated for you.</span>
                </li>
                <li className="flex items-center gap-2">
                  <Icon name="checkCircle" size={16} className="text-emerald-400" />
                  <span><strong>Simple Explanations:</strong> Understand why 5 hours of sleep or sitting all day affects your energy.</span>
                </li>
                <li className="flex items-center gap-2">
                  <Icon name="checkCircle" size={16} className="text-emerald-400" />
                  <span><strong>Your Data Stays Yours:</strong> Everything saves privately on your own device.</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={hasProfile ? onGoDashboard : onGetStarted}
              className="px-6 py-3.5 rounded-xl font-bold text-sm bv-btn-primary text-white shrink-0"
            >
              {hasProfile ? 'Go to My Home Page' : 'Start Your Profile Now'}
            </button>
          </section>
        </main>
      </div>
    );
  }

  function OnboardingModal({ isOpen, initialProfile, onClose, onSave, onUseDemo }) {
    const [form, setForm] = useState({
      name: initialProfile?.name || '',
      age: initialProfile?.age || 24,
      heightCm: initialProfile?.heightCm || 170,
      weightKg: initialProfile?.weightKg || 68,
      gender: initialProfile?.gender || '',
      fitnessGoal: initialProfile?.fitnessGoal || 'Build Energy & Stamina',
      activityLevel: initialProfile?.activityLevel || 'Moderately Active'
    });
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleSubmit = (e) => {
      e.preventDefault();
      if (!form.name.trim()) {
        setError('Please enter your name so we can personalize your profile.');
        return;
      }
      if (Number(form.age) < 10 || Number(form.age) > 100) {
        setError('Please enter an age between 10 and 100.');
        return;
      }
      if (Number(form.heightCm) < 100 || Number(form.heightCm) > 240) {
        setError('Please enter height in cm between 100 and 240.');
        return;
      }
      if (Number(form.weightKg) < 30 || Number(form.weightKg) > 250) {
        setError('Please enter weight in kg between 30 and 250.');
        return;
      }
      setError('');
      onSave(form);
    };

    const previewTargets = window.BodyverseStorage.getDefaultTargets(
      form.activityLevel,
      Number(form.weightKg)
    );

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <div className="bv-glass-bright rounded-3xl w-full max-w-lg p-6 sm:p-7 max-h-[92vh] overflow-y-auto">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                Set Up Your Personal Profile
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Tell us a few basics so BODYVERSE can suggest comfortable water, step, and sleep goals for you.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-900/80 border border-slate-700 text-slate-400 hover:text-white"
              aria-label="Close"
            >
              <Icon name="x" size={18} />
            </button>
          </div>

          {error && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-200 text-xs flex items-center gap-2">
              <Icon name="alertTriangle" size={15} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Your Name *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Priya Nair"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Age (years) *</label>
                <input
                  type="number"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Gender (optional)</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
                >
                  <option value="">Prefer not to say</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Height (cm) *</label>
                <input
                  type="number"
                  value={form.heightCm}
                  onChange={(e) => setForm({ ...form, heightCm: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Weight (kg) *</label>
                <input
                  type="number"
                  step="any"
                  value={form.weightKg}
                  onChange={(e) => setForm({ ...form, weightKg: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">What is your main goal?</label>
                <select
                  value={form.fitnessGoal}
                  onChange={(e) => setForm({ ...form, fitnessGoal: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
                >
                  <option value="Build Energy & Stamina">Build Energy & Stamina</option>
                  <option value="Get Stronger & Recover Better">Get Stronger & Recover Better</option>
                  <option value="Sleep Better & Reduce Stress">Sleep Better & Reduce Stress</option>
                  <option value="Stay Active & Maintain Weight">Stay Active & Maintain Weight</option>
                  <option value="Eat Balanced Everyday Meals">Eat Balanced Everyday Meals</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">How active are you daily?</label>
                <select
                  value={form.activityLevel}
                  onChange={(e) => setForm({ ...form, activityLevel: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-400"
                >
                  <option value="Sedentary">Mostly Sitting (Desk / Study)</option>
                  <option value="Lightly Active">Lightly Active (Short walks)</option>
                  <option value="Moderately Active">Moderately Active</option>
                  <option value="Very Active">Very Active</option>
                  <option value="Athlete">Sports / Heavy Training</option>
                </select>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-3.5">
              <p className="text-xs font-semibold text-cyan-300 mb-2">
                Suggested Daily Goals for You (Editable anytime)
              </p>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-slate-950/70 p-2">
                  <div className="text-slate-400">Water</div>
                  <div className="font-bold text-cyan-300 text-sm">{previewTargets.waterTargetLiters} L</div>
                </div>
                <div className="rounded-xl bg-slate-950/70 p-2">
                  <div className="text-slate-400">Steps</div>
                  <div className="font-bold text-blue-300 text-sm">{previewTargets.stepTarget.toLocaleString()}</div>
                </div>
                <div className="rounded-xl bg-slate-950/70 p-2">
                  <div className="text-slate-400">Sleep</div>
                  <div className="font-bold text-violet-300 text-sm">{previewTargets.sleepTargetHours} hrs</div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={onUseDemo}
                className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 underline underline-offset-4"
              >
                Or explore a 14-day Sample Profile
              </button>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold bv-btn-secondary text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bv-btn-primary text-white"
                >
                  Save & Start
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return { BrandLogo, LandingPage, OnboardingModal };
})();
