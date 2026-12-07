/**
 * BODYVERSE - Main Application Shell
 * Features unified Light/Dark theme persistence, clean responsive sidebar + mobile drawer,
 * and interconnected navigation across Home, My Body Insights, Daily Log, My Progress,
 * Future Health Trends, AI Companion, Optional Daily Routine, and My Profile.
 */

(function () {
  const { useState, useEffect } = React;
  const { Icon } = window.BodyverseIcons;
  const { BrandLogo, LandingPage, OnboardingModal } = window.BodyverseEntry;
  const { DashboardPage, DigitalBodyPage, TrackerPage } = window.BodyverseCorePages;
  const { ProgressPage, FutureTrendsPage } = window.BodyverseProgressPages;
  const { CompanionPage, RoutinePage } = window.BodyverseExtraPages;
  const { ProfilePage } = window.BodyverseInsightsPages;
  const Storage = window.BodyverseStorage;

  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Home', icon: 'home' },
    { id: 'digital-body', label: 'My Body Insights', icon: 'eye' },
    { id: 'tracker', label: 'Daily Log', icon: 'utensils' },
    { id: 'progress', label: 'My Progress', icon: 'trendingUp' },
    { id: 'future-trends', label: 'Future Health Trends', icon: 'sparkles' },
    { id: 'companion', label: 'AI Companion', icon: 'bot' },
    { id: 'routine', label: 'My Daily Routine', icon: 'clock', badge: 'Optional' },
    { id: 'profile', label: 'My Profile', icon: 'user' }
  ];

  function App() {
    const [appState, setAppState] = useState(() => Storage.loadState());
    const [theme, setTheme] = useState(() => Storage.loadTheme());
    const [viewMode, setViewMode] = useState('landing');
    const [activePage, setActivePage] = useState('dashboard');
    const [trackerInitialDate, setTrackerInitialDate] = useState(null);
    const [onboardingOpen, setOnboardingOpen] = useState(false);
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [toast, setToast] = useState(null);

    useEffect(() => {
      document.documentElement.classList.toggle('dark', theme === 'dark');
      Storage.saveTheme(theme);
    }, [theme]);

    const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

    const showToast = (message, tone = 'info') => {
      const id = Date.now();
      setToast({ id, message, tone });
      setTimeout(() => {
        setToast((curr) => (curr && curr.id === id ? null : curr));
      }, 3000);
    };

    const handleLaunchDemo = (targetPage = 'dashboard') => {
      const demo = Storage.createDemoState();
      setAppState(demo);
      setOnboardingOpen(false);
      setActivePage(targetPage);
      setViewMode('app');
      showToast('Sample profile loaded.', 'success');
    };

    const handleSaveOnboarding = (formData) => {
      const next = Storage.saveOnboardingProfile(formData);
      setAppState(next);
      setOnboardingOpen(false);
      setActivePage('dashboard');
      setViewMode('app');
      showToast(`Profile created for ${next.profile.name}!`, 'success');
    };

    const handleImportProfile = (backupPayload) => {
      const profile = backupPayload.profile;
      const dailyLogs = Array.isArray(backupPayload.dailyLogs)
        ? backupPayload.dailyLogs.map((l) => Storage.syncNutritionFromMeals(l, profile))
        : [];
      const externalLogs = Array.isArray(backupPayload.externalLogs) ? backupPayload.externalLogs : [];
      const routine = backupPayload.routine || Storage.createSuggestedRoutine(profile);
      const next = { profile, dailyLogs, externalLogs, routine, chatHistory: [], isDemoMode: false };
      Storage.saveState(next);
      setAppState(next);
      setActivePage('dashboard');
      setViewMode('app');
      showToast(`Welcome back, ${profile.name}!`, 'success');
    };

    const handleUpdateProfile = (updatedFields) => {
      const next = Storage.updateProfile(appState, updatedFields);
      setAppState(next);
      showToast('Profile saved.', 'success');
    };

    const handleSaveDailyLog = (logEntry) => {
      const next = Storage.upsertDailyLog(appState, logEntry);
      setAppState(next);
      showToast(`Saved record for ${logEntry.date}.`, 'success');
    };

    const handleDeleteDailyLog = (date) => {
      const next = Storage.deleteDailyLog(appState, date);
      setAppState(next);
      showToast(`Deleted record for ${date}.`, 'info');
    };

    const handleAddExternalLog = (entry) => {
      const next = Storage.addExternalLog(appState, entry);
      setAppState(next);
      showToast('Measurement saved.', 'success');
    };

    const handleUpdateRoutine = (nextRoutine) => {
      const next = Storage.updateRoutine(appState, nextRoutine);
      setAppState(next);
    };

    const handleSaveChat = (messages) => {
      const next = Storage.saveChatHistory(appState, messages);
      setAppState(next);
    };

    const handleResetAll = () => {
      const fresh = Storage.resetAllData();
      setAppState(fresh);
      setViewMode('landing');
      setActivePage('dashboard');
      showToast('Profile data cleared.', 'info');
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
            profileName={appState.profile?.name || ''}
            theme={theme}
            onToggleTheme={toggleTheme}
            onGetStarted={() => setOnboardingOpen(true)}
            onGoDashboard={() => setViewMode('app')}
            onLaunchDemo={() => handleLaunchDemo('dashboard')}
            onImportProfile={handleImportProfile}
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

    const { profile, dailyLogs, externalLogs, routine, chatHistory, isDemoMode } = appState;

    return (
      <div className="min-h-screen bv-page-bg flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[var(--bv-border)] bg-[var(--bv-surface)] z-30">
          <div className="p-5 border-b border-[var(--bv-border)]">
            <button type="button" onClick={() => setViewMode('landing')} className="text-left">
              <BrandLogo />
            </button>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {NAV_ITEMS.map((item) => {
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all ${
                    active ? 'bg-[#35C6B0] text-[#171B35]' : 'bv-muted hover:bv-text hover:bg-[var(--bv-surface-soft)]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon name={item.icon} size={16} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${active ? 'bg-[#171B35]/15 text-[#171B35]' : 'bv-badge-lavender'}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-[var(--bv-border)] text-[11px] bv-muted space-y-2">
            <div>Logged in as <strong className="bv-text">{profile.name}</strong></div>
            {isDemoMode && (
              <button type="button" onClick={() => setOnboardingOpen(true)} className="text-[#0F8B79] dark:text-[#35C6B0] font-bold hover:underline block">
                Create Your Own Profile →
              </button>
            )}
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileNavOpen(false)} />
            <div className="relative w-72 max-w-[85vw] bg-[var(--bv-surface)] border-r border-[var(--bv-border)] p-4 flex flex-col z-10">
              <div className="flex items-center justify-between pb-4 border-b border-[var(--bv-border)]">
                <BrandLogo compact />
                <button type="button" onClick={() => setMobileNavOpen(false)} className="p-2 bv-muted">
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
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2.5 ${
                        active ? 'bg-[#35C6B0] text-[#171B35]' : 'bv-text'
                      }`}
                    >
                      <Icon name={item.icon} size={16} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Main Wrapper */}
        <div className="flex-1 lg:pl-64 flex flex-col min-h-screen w-full">
          <header className="sticky top-0 z-20 h-16 border-b border-[var(--bv-border)] bg-[var(--bv-surface)]/95 backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="lg:hidden p-2 rounded-xl bv-btn-secondary"
                aria-label="Open menu"
              >
                <Icon name="menu" size={18} />
              </button>
              <span className="hidden sm:inline text-xs bv-muted">
                Your daily life shapes your body. Understand the connection.
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="px-3 py-2 rounded-xl bv-btn-secondary text-xs font-semibold flex items-center gap-1.5"
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={15} className="text-[#F2B880]" />
                <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTrackerInitialDate(window.BodyverseData.daysAgoISO(0));
                  navigateTo('tracker');
                }}
                className="px-3.5 py-2 rounded-xl text-xs bv-btn-primary flex items-center gap-1.5"
              >
                <Icon name="plus" size={14} />
                <span>Log Day</span>
              </button>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
            {activePage === 'dashboard' && (
              <DashboardPage
                profile={profile}
                dailyLogs={dailyLogs}
                routine={routine}
                theme={theme}
                onNavigate={navigateTo}
              />
            )}
            {activePage === 'digital-body' && (
              <DigitalBodyPage
                profile={profile}
                dailyLogs={dailyLogs}
                theme={theme}
                onNavigate={navigateTo}
              />
            )}
            {activePage === 'tracker' && (
              <TrackerPage
                profile={profile}
                dailyLogs={dailyLogs}
                initialDate={trackerInitialDate}
                onSaveLog={handleSaveDailyLog}
                onNotify={(msg) => showToast(msg, 'success')}
                onNavigate={navigateTo}
              />
            )}
            {activePage === 'progress' && (
              <ProgressPage
                profile={profile}
                dailyLogs={dailyLogs}
                externalLogs={externalLogs}
                isDemoMode={isDemoMode}
                theme={theme}
                onAddExternalLog={handleAddExternalLog}
                onEditLogDate={(dateStr) => {
                  setTrackerInitialDate(dateStr);
                  navigateTo('tracker');
                }}
                onDeleteLog={handleDeleteDailyLog}
                onNavigate={navigateTo}
              />
            )}
            {activePage === 'future-trends' && (
              <FutureTrendsPage
                profile={profile}
                dailyLogs={dailyLogs}
                theme={theme}
                onNavigate={navigateTo}
              />
            )}
            {activePage === 'companion' && (
              <CompanionPage
                profile={profile}
                dailyLogs={dailyLogs}
                chatHistory={chatHistory}
                onSaveChat={handleSaveChat}
              />
            )}
            {activePage === 'routine' && (
              <RoutinePage
                profile={profile}
                routine={routine}
                onUpdateRoutine={handleUpdateRoutine}
              />
            )}
            {activePage === 'profile' && (
              <ProfilePage
                profile={profile}
                dailyLogs={dailyLogs}
                isDemoMode={isDemoMode}
                onUpdateProfile={handleUpdateProfile}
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
        <div className="bv-card rounded-2xl px-4 py-3 border-[#35C6B0] flex items-center gap-2.5 text-xs sm:text-sm font-semibold bv-text shadow-lg">
          <Icon
            name={toast.tone === 'success' ? 'checkCircle' : 'info'}
            size={17}
            className="text-[#35C6B0]"
          />
          <span>{toast.message}</span>
        </div>
      </div>
    );
  }

  const root = ReactDOM.createRoot(document.getElementById('root'));
  root.render(<App />);
})();
