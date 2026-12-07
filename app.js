/**
 * BODYVERSE - Main React Application Shell
 * "Your Life. Your Body. Your Health."
 */

(function () {
  const { useState } = React;
  const { Icon } = window.BodyverseIcons;
  const { BrandLogo, LandingPage, OnboardingModal } = window.BodyverseEntry;
  const { DashboardPage, DigitalBodyPage, TrackerPage } = window.BodyverseCorePages;
  const { ImpactMapPage, ConnectionsPage, ExternalChangesPage } = window.BodyverseInnovationPages;
  const { EvolutionPage, RecommendationsPage, ProfilePage } = window.BodyverseInsightsPages;
  const Storage = window.BodyverseStorage;

  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Home', icon: 'layoutDashboard' },
    { id: 'digital-body', label: 'My Body', icon: 'eye' },
    { id: 'tracker', label: 'Daily Log', icon: 'clipboardList' },
    { id: 'impact-map', label: 'Habit Impact', icon: 'gitBranch' },
    { id: 'connections', label: 'How Systems Connect', icon: 'network' },
    { id: 'external-changes', label: 'Physical Progress', icon: 'activity' },
    { id: 'evolution', label: 'My Timeline', icon: 'trendingUp' },
    { id: 'recommendations', label: 'Tips for You', icon: 'sparkles' },
    { id: 'profile', label: 'My Profile', icon: 'user' }
  ];

  function App() {
    const [appState, setAppState] = useState(() => Storage.loadState());
    const [viewMode, setViewMode] = useState(() => (Storage.loadState().profile ? 'app' : 'landing'));
    const [activePage, setActivePage] = useState('dashboard');
    const [onboardingOpen, setOnboardingOpen] = useState(false);
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [toast, setToast] = useState(null);

    const showToast = (message, tone = 'info') => {
      const id = Date.now();
      setToast({ id, message, tone });
      setTimeout(() => {
        setToast((curr) => (curr && curr.id === id ? null : curr));
      }, 3200);
    };

    const handleLaunchDemo = (targetPage = 'dashboard') => {
      const demo = Storage.createDemoState();
      setAppState(demo);
      setOnboardingOpen(false);
      setActivePage(targetPage);
      setViewMode('app');
      showToast('Sample profile loaded with 14 days of everyday Indian meals and habits.', 'success');
    };

    const handleExploreBody = () => {
      if (!appState.profile) {
        handleLaunchDemo('digital-body');
      } else {
        setActivePage('digital-body');
        setViewMode('app');
      }
    };

    const handleSaveOnboarding = (formData) => {
      const next = Storage.saveOnboardingProfile(formData);
      setAppState(next);
      setOnboardingOpen(false);
      setActivePage('dashboard');
      setViewMode('app');
      showToast(`Welcome, ${next.profile.name}! Your profile is ready.`, 'success');
    };

    const handleUpdateProfile = (updatedFields) => {
      const next = Storage.updateProfile(appState, updatedFields);
      setAppState(next);
      showToast('Your profile and daily goals are saved.', 'success');
    };

    const handleSaveDailyLog = (logEntry) => {
      const next = Storage.upsertDailyLog(appState, logEntry);
      setAppState(next);
      showToast(`Saved ${logEntry.date} and updated My Body.`, 'success');
    };

    const handleDeleteDailyLog = (date) => {
      const next = Storage.deleteDailyLog(appState, date);
      setAppState(next);
      showToast(`Removed entry for ${date}.`, 'info');
    };

    const handleAddExternalLog = (entry) => {
      const next = Storage.addExternalLog(appState, entry);
      setAppState(next);
      showToast('Measurement / note saved.', 'success');
    };

    const handleResetAll = () => {
      const fresh = Storage.resetAllData();
      setAppState(fresh);
      setViewMode('landing');
      setActivePage('dashboard');
      showToast('All saved data cleared.', 'info');
    };

    const navigateTo = (pageId) => {
      setActivePage(pageId);
      setMobileNavOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (viewMode === 'landing' || !appState.profile) {
      return (
        <>
          <LandingPage
            hasProfile={Boolean(appState.profile)}
            profileName={appState.profile?.name}
            onGetStarted={() => setOnboardingOpen(true)}
            onExploreBody={handleExploreBody}
            onLaunchDemo={() => handleLaunchDemo('dashboard')}
            onGoDashboard={() => setViewMode('app')}
          />
          <OnboardingModal
            isOpen={onboardingOpen}
            initialProfile={appState.profile}
            onClose={() => setOnboardingOpen(false)}
            onSave={handleSaveOnboarding}
            onUseDemo={() => handleLaunchDemo('dashboard')}
          />
          {toast && <ToastBanner toast={toast} />}
        </>
      );
    }

    const { profile, dailyLogs, externalLogs, isDemoMode } = appState;
    const latestScore = dailyLogs[0]
      ? window.BodyverseEngine.scoreDayPillars(dailyLogs[0], profile).overall
      : 0;

    return (
      <div className="min-h-screen bv-mesh-bg bv-grid-overlay text-slate-100 flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-800/80 bg-slate-950/80 backdrop-blur-2xl z-30">
          <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
            <button type="button" onClick={() => setViewMode('landing')} className="text-left">
              <BrandLogo />
            </button>
          </div>

          <div className="mx-4 mt-4 p-3.5 rounded-2xl bg-slate-900/75 border border-slate-800">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-bold text-white truncate">{profile.name}</span>
              <span className="font-semibold text-cyan-300">{latestScore}/100</span>
            </div>
            <div className="text-[11px] text-slate-400 truncate">{profile.fitnessGoal}</div>
            {isDemoMode && (
              <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-violet-500/15 border border-violet-400/30 text-[10px] font-bold text-violet-200">
                Sample Profile
              </div>
            )}
          </div>

          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {NAV_ITEMS.map((item) => {
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2.5 transition-all ${
                    active
                      ? 'bg-gradient-to-r from-blue-600/30 via-cyan-500/20 to-violet-600/20 text-white border border-cyan-400/40'
                      : 'text-slate-300 hover:bg-slate-900/70 hover:text-white border border-transparent'
                  }`}
                >
                  <Icon
                    name={item.icon}
                    size={17}
                    className={active ? 'text-cyan-300' : 'text-slate-400'}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-800/80 text-xs text-slate-400 space-y-2">
            <button
              type="button"
              onClick={() => setViewMode('landing')}
              className="text-slate-400 hover:text-white underline underline-offset-4"
            >
              ← Back to Welcome Page
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
              onClick={() => setMobileNavOpen(false)}
            />
            <div className="relative w-72 max-w-[85vw] bg-slate-950 border-r border-slate-800 p-4 flex flex-col z-10">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <BrandLogo compact />
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="p-2 rounded-lg text-slate-400 hover:text-white"
                >
                  <Icon name="x" size={18} />
                </button>
              </div>
              <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
                {NAV_ITEMS.map((item) => {
                  const active = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateTo(item.id)}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2.5 ${
                        active
                          ? 'bg-cyan-500/20 text-white border border-cyan-400/40'
                          : 'text-slate-300 hover:bg-slate-900'
                      }`}
                    >
                      <Icon name={item.icon} size={16} className={active ? 'text-cyan-300' : 'text-slate-400'} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 lg:pl-72 flex flex-col min-h-screen w-full">
          <header className="sticky top-0 z-20 h-16 border-b border-slate-800/80 bg-slate-950/75 backdrop-blur-xl px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200"
                aria-label="Open menu"
              >
                <Icon name="menu" size={18} />
              </button>
              <div className="hidden sm:block text-xs text-slate-400">
                Your daily lifestyle affects your body. <span className="text-cyan-300 font-semibold">BODYVERSE</span> helps you see the connection.
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isDemoMode ? (
                <button
                  type="button"
                  onClick={() => setOnboardingOpen(true)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bv-btn-secondary text-violet-200 flex items-center gap-1.5"
                >
                  <Icon name="user" size={14} />
                  <span>Create My Profile</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleLaunchDemo(activePage)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bv-btn-secondary text-cyan-200 flex items-center gap-1.5"
                >
                  <Icon name="sparkles" size={14} />
                  <span className="hidden sm:inline">Sample Profile</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => navigateTo('tracker')}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bv-btn-primary text-white flex items-center gap-1.5"
              >
                <Icon name="plus" size={14} />
                <span>Log Day</span>
              </button>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
            {activePage === 'dashboard' && (
              <DashboardPage profile={profile} dailyLogs={dailyLogs} onNavigate={navigateTo} />
            )}
            {activePage === 'digital-body' && (
              <DigitalBodyPage profile={profile} dailyLogs={dailyLogs} onNavigate={navigateTo} />
            )}
            {activePage === 'tracker' && (
              <TrackerPage profile={profile} dailyLogs={dailyLogs} onSaveLog={handleSaveDailyLog} onNavigate={navigateTo} />
            )}
            {activePage === 'impact-map' && (
              <ImpactMapPage profile={profile} dailyLogs={dailyLogs} />
            )}
            {activePage === 'connections' && (
              <ConnectionsPage profile={profile} dailyLogs={dailyLogs} />
            )}
            {activePage === 'external-changes' && (
              <ExternalChangesPage
                profile={profile}
                dailyLogs={dailyLogs}
                externalLogs={externalLogs}
                onAddExternalLog={handleAddExternalLog}
              />
            )}
            {activePage === 'evolution' && (
              <EvolutionPage
                profile={profile}
                dailyLogs={dailyLogs}
                onDeleteLog={handleDeleteDailyLog}
                onNavigate={navigateTo}
              />
            )}
            {activePage === 'recommendations' && (
              <RecommendationsPage profile={profile} dailyLogs={dailyLogs} onNavigate={navigateTo} />
            )}
            {activePage === 'profile' && (
              <ProfilePage
                profile={profile}
                dailyLogs={dailyLogs}
                externalLogs={externalLogs}
                isDemoMode={isDemoMode}
                onUpdateProfile={handleUpdateProfile}
                onActivateDemo={() => handleLaunchDemo('profile')}
                onResetAll={handleResetAll}
              />
            )}
          </main>
        </div>

        <OnboardingModal
          isOpen={onboardingOpen}
          initialProfile={null}
          onClose={() => setOnboardingOpen(false)}
          onSave={handleSaveOnboarding}
          onUseDemo={() => handleLaunchDemo(activePage)}
        />
        {toast && <ToastBanner toast={toast} />}
      </div>
    );
  }

  function ToastBanner({ toast }) {
    return (
      <div className="fixed bottom-5 right-5 z-50 bv-toast">
        <div className="bv-glass-bright rounded-2xl px-4 py-3 border border-cyan-400/40 flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-white shadow-2xl">
          <Icon
            name={toast.tone === 'success' ? 'checkCircle' : 'info'}
            size={17}
            className={toast.tone === 'success' ? 'text-emerald-400' : 'text-cyan-400'}
          />
          <span>{toast.message}</span>
        </div>
      </div>
    );
  }

  const root = ReactDOM.createRoot(document.getElementById('root'));
  root.render(<App />);
})();
