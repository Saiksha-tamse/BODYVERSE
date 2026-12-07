/**
 * BODYVERSE - AI Health Companion & Optional My Daily Routine Pages
 */

window.BodyverseExtraPages = (function () {
  const { useState, useEffect, useRef } = React;
  const { Icon } = window.BodyverseIcons;
  const AI = window.BodyverseAI;

  /* ========================================================================
     1. BODYVERSE AI COMPANION (3 CLEAR ENTRY OPTIONS + CHAT)
     ======================================================================== */
  function CompanionPage({ profile, dailyLogs, chatHistory, onSaveChat }) {
    const [mode, setMode] = useState('companion'); // 'alternatives' | 'companion' | 'trends'
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState(() =>
      chatHistory && chatHistory.length > 0
        ? chatHistory
        : [
            {
              id: 'welcome',
              sender: 'bot',
              text: `Hi ${profile?.name || 'there'}! I’m **BODYVERSE AI Companion**. Pick one of the 3 helpers above or ask me any question about your meals, water, sleep, medical restrictions, or future habits.`
            }
          ]
    );
    const endRef = useRef(null);

    useEffect(() => {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendQuestion = (questionText, forcedMode = mode) => {
      const clean = (questionText || '').trim();
      if (!clean) return;
      const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: clean };
      const replyText = AI.buildReply(clean, forcedMode, { profile, dailyLogs });
      const botMsg = { id: `b-${Date.now() + 1}`, sender: 'bot', text: replyText };
      const updated = [...messages, userMsg, botMsg];
      setMessages(updated);
      setInput('');
      onSaveChat && onSaveChat(updated);
    };

    const ENTRY_MODES = [
      {
        id: 'alternatives',
        title: 'Food Alternative Finder',
        desc: 'Healthy swaps avoiding your allergies & respecting medical needs',
        icon: 'utensils',
        prompts: [
          'Suggest alternatives to high-sugar snacks',
          'Lower-fat alternatives to fried food',
          'Quick protein-rich vegetarian options',
          'What foods should I avoid for my medical condition?'
        ]
      },
      {
        id: 'companion',
        title: 'AI Health Companion',
        desc: 'Ask about your energy, water, sleep, food & daily habits',
        icon: 'bot',
        prompts: [
          'Why am I feeling tired?',
          'Did I drink enough water today?',
          'Am I getting enough protein?',
          'What should I eat for breakfast?',
          'Which habit should I improve?',
          'What exercise would be suitable for me?'
        ]
      },
      {
        id: 'trends',
        title: 'Future Health Trend Prediction',
        desc: 'See where your habits lead over the next 7–90 days',
        icon: 'trendingUp',
        prompts: [
          'What will happen if I continue my current habits?',
          'How can I improve my sleep?',
          'What if I exercise regularly?',
          'Which habits should I change over the next 30 days?'
        ]
      }
    ];

    const activeModeMeta = ENTRY_MODES.find((m) => m.id === mode) || ENTRY_MODES[1];

    const renderFormattedText = (text) => {
      return text.split('\n').map((line, i) => {
        const parts = line.split(/(\*\*[^*]+\*\*|_[^_]+_)/g).map((seg, j) => {
          if (seg.startsWith('**') && seg.endsWith('**')) {
            return <strong key={j}>{seg.slice(2, -2)}</strong>;
          }
          if (seg.startsWith('_') && seg.endsWith('_')) {
            return <em key={j} className="bv-muted text-[11px]">{seg.slice(1, -1)}</em>;
          }
          return seg;
        });
        return (
          <p key={i} className={i > 0 ? 'mt-1.5' : ''}>
            {parts}
          </p>
        );
      });
    };

    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold bv-text">BODYVERSE AI Companion</h1>
          <p className="text-xs sm:text-sm bv-muted mt-1">
            Personal wellness answers based on your saved profile, meals, water, sleep, and medical preferences.
          </p>
        </div>

        {/* 3 Clearly Visible Entry Options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {ENTRY_MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`text-left rounded-2xl p-4 border transition-all ${
                  active ? 'bv-card-accent' : 'bv-card hover:border-[#35C6B0]'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${active ? 'bg-[#35C6B0] text-[#171B35]' : 'bv-card-soft bv-text'}`}>
                    <Icon name={m.icon} size={15} />
                  </span>
                  <span className="text-sm font-bold bv-text">{m.title}</span>
                </div>
                <p className="text-xs bv-muted">{m.desc}</p>
              </button>
            );
          })}
        </div>

        {/* Chat Container */}
        <div className="bv-card rounded-3xl overflow-hidden flex flex-col">
          {/* Quick Prompts for Active Mode */}
          <div className="p-3.5 border-b border-[var(--bv-border)] bv-card-soft">
            <div className="text-[11px] font-bold bv-muted mb-2">
              Quick questions for {activeModeMeta.title}:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activeModeMeta.prompts.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => sendQuestion(p, mode)}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold bv-btn-secondary"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div className="p-4 sm:p-5 space-y-3 max-h-[420px] overflow-y-auto">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[#35C6B0] text-[#171B35] font-semibold'
                      : 'bv-card-soft bv-text'
                  }`}
                >
                  {renderFormattedText(m.text)}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {/* Chat Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input, mode);
            }}
            className="p-3.5 border-t border-[var(--bv-border)] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask ${activeModeMeta.title} anything...`}
              className="flex-1 px-4 py-2.5 rounded-xl bv-input text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bv-btn-primary text-xs sm:text-sm flex items-center gap-1.5"
            >
              <span>Send</span>
              <Icon name="send" size={15} />
            </button>
          </form>
        </div>

        <p className="text-[11px] bv-muted flex items-center gap-1.5">
          <Icon name="shieldCheck" size={14} className="text-[#35C6B0]" />
          <span>
            BODYVERSE is a lifestyle guide — it does not diagnose medical conditions, prescribe medicines, or replace your doctor.
          </span>
        </p>
      </div>
    );
  }

  /* ========================================================================
     2. OPTIONAL MY DAILY ROUTINE PAGE
     ======================================================================== */
  function RoutinePage({ profile, routine, onUpdateRoutine }) {
    const todayStr = window.BodyverseData.daysAgoISO(0);
    const currentRoutine = routine || window.BodyverseStorage.createSuggestedRoutine(profile);
    const todayStatus = currentRoutine.statusByDate?.[todayStr] || {};

    const [newPeriod, setNewPeriod] = useState('morning');
    const [newTime, setNewTime] = useState('08:00');
    const [newTitle, setNewTitle] = useState('');
    const [newCategory, setNewCategory] = useState('Habit');
    const [editingId, setEditingId] = useState(null);
    const [editTitle, setEditTitle] = useState('');
    const [editTime, setEditTime] = useState('');
    const [reminderNote, setReminderNote] = useState('');

    const PERIODS = [
      { id: 'morning', label: 'Morning', hint: 'Start your day gently' },
      { id: 'afternoon', label: 'Afternoon', hint: 'Midday fuel & breaks' },
      { id: 'evening', label: 'Evening', hint: 'Movement & dinner' },
      { id: 'bedtime', label: 'Bedtime', hint: 'Wind down & sleep' }
    ];

    const items = currentRoutine.items || [];
    const completedCount = items.filter((it) => todayStatus[it.id] === 'completed').length;
    const progressPct = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

    const handleToggleStatus = (itemId, status) => {
      const prev = todayStatus[itemId];
      const nextStatus = prev === status ? null : status;
      const nextMap = { ...todayStatus };
      if (nextStatus) nextMap[itemId] = nextStatus;
      else delete nextMap[itemId];

      onUpdateRoutine({
        ...currentRoutine,
        enabled: true,
        statusByDate: { ...(currentRoutine.statusByDate || {}), [todayStr]: nextMap }
      });
    };

    const handleAddItem = (e) => {
      e.preventDefault();
      if (!newTitle.trim()) return;
      const nextItem = {
        id: `rt-${Date.now()}`,
        period: newPeriod,
        time: newTime || '09:00',
        title: newTitle.trim(),
        category: newCategory
      };
      onUpdateRoutine({
        ...currentRoutine,
        enabled: true,
        items: [...items, nextItem].sort((a, b) => a.time.localeCompare(b.time))
      });
      setNewTitle('');
    };

    const handleDeleteItem = (itemId) => {
      onUpdateRoutine({
        ...currentRoutine,
        items: items.filter((i) => i.id !== itemId)
      });
    };

    const handleSaveEdit = (itemId) => {
      onUpdateRoutine({
        ...currentRoutine,
        items: items.map((i) => (i.id === itemId ? { ...i, title: editTitle.trim() || i.title, time: editTime || i.time } : i))
      });
      setEditingId(null);
    };

    const handleLoadSuggested = () => {
      const suggested = window.BodyverseStorage.createSuggestedRoutine(profile);
      onUpdateRoutine({
        ...suggested,
        enabled: true,
        remindersEnabled: currentRoutine.remindersEnabled
      });
    };

    const handleToggleReminders = async () => {
      if (!currentRoutine.remindersEnabled && 'Notification' in window) {
        try {
          const perm = await Notification.requestPermission();
          if (perm === 'granted') {
            new Notification('BODYVERSE Reminders Enabled', {
              body: 'Your browser can show gentle daily routine reminders while open.'
            });
            setReminderNote('Browser notifications enabled for this session.');
          } else {
            setReminderNote('Browser notifications were declined — in-page schedule cues remain active.');
          }
        } catch (err) {
          setReminderNote('In-page reminders active.');
        }
      }
      onUpdateRoutine({
        ...currentRoutine,
        remindersEnabled: !currentRoutine.remindersEnabled
      });
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold bv-text">My Daily Routine</h1>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bv-badge-lavender">Optional</span>
            </div>
            <p className="text-xs sm:text-sm bv-muted mt-1">
              Build a flexible schedule for Morning, Afternoon, Evening, and Bedtime — completely optional and easy to adjust.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleLoadSuggested}
              className="px-3.5 py-2 rounded-xl bv-btn-secondary text-xs font-bold flex items-center gap-1.5"
            >
              <Icon name="sparkles" size={14} className="text-[#35C6B0]" />
              <span>Suggest Routine for My Goal</span>
            </button>
            <button
              type="button"
              onClick={handleToggleReminders}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
                currentRoutine.remindersEnabled ? 'bv-badge-teal' : 'bv-btn-secondary'
              }`}
            >
              <Icon name="bell" size={14} />
              <span>{currentRoutine.remindersEnabled ? 'Reminders: ON' : 'Enable Reminders'}</span>
            </button>
          </div>
        </div>

        {reminderNote && (
          <div className="rounded-xl px-4 py-2.5 text-xs bv-badge-teal">{reminderNote}</div>
        )}

        {/* Daily Progress Bar */}
        <div className="bv-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-bold bv-text">Today’s Routine Progress ({todayStr})</div>
            <div className="text-xs bv-muted">
              {completedCount} of {items.length} activities completed ({progressPct}%)
            </div>
          </div>
          <div className="w-full sm:w-64 h-2.5 rounded-full bg-[var(--bv-border)] overflow-hidden">
            <div className="h-full rounded-full bg-[#35C6B0] transition-all" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        {/* Add Custom Activity */}
        <form onSubmit={handleAddItem} className="bv-card rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="text-xs font-bold bv-text">Add an Activity to Your Schedule</div>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 text-xs">
            <select
              value={newPeriod}
              onChange={(e) => setNewPeriod(e.target.value)}
              className="sm:col-span-2 px-3 py-2 rounded-xl bv-input"
            >
              {PERIODS.map((p) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
            <input
              type="time"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              className="sm:col-span-2 px-3 py-2 rounded-xl bv-input"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="sm:col-span-2 px-3 py-2 rounded-xl bv-input"
            >
              {['Wake-up', 'Water', 'Meal', 'Walking', 'Exercise', 'Medicine', 'Relaxation', 'Sleep', 'Custom'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Drink 1 glass water, Evening walk, Take vitamin..."
              className="sm:col-span-4 px-3 py-2 rounded-xl bv-input"
            />
            <button type="submit" className="sm:col-span-2 px-4 py-2 rounded-xl bv-btn-primary font-bold">
              + Add
            </button>
          </div>
        </form>

        {/* 4 Time Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {PERIODS.map((period) => {
            const pItems = items.filter((i) => i.period === period.id);
            return (
              <div key={period.id} className="bv-card rounded-3xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold bv-text">{period.label}</h2>
                    <p className="text-xs bv-muted">{period.hint}</p>
                  </div>
                  <span className="text-xs font-semibold bv-muted">{pItems.length} items</span>
                </div>

                {pItems.length === 0 ? (
                  <p className="text-xs bv-muted py-3">No activities added for {period.label.toLowerCase()} yet.</p>
                ) : (
                  <div className="space-y-2">
                    {pItems.map((item) => {
                      const st = todayStatus[item.id];
                      const isEditing = editingId === item.id;
                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl p-3 border transition-all ${
                            st === 'completed'
                              ? 'bv-badge-teal'
                              : st === 'skipped'
                              ? 'bv-card-soft opacity-70'
                              : 'bv-card-soft'
                          }`}
                        >
                          {isEditing ? (
                            <div className="flex flex-wrap gap-2 items-center text-xs">
                              <input
                                type="time"
                                value={editTime}
                                onChange={(e) => setEditTime(e.target.value)}
                                className="px-2 py-1 rounded-lg bv-input"
                              />
                              <input
                                type="text"
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                className="flex-1 px-2 py-1 rounded-lg bv-input"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveEdit(item.id)}
                                className="px-2.5 py-1 rounded-lg bv-btn-primary font-bold"
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 text-xs font-bold">
                                  <span className="font-mono text-[#35C6B0]">{item.time}</span>
                                  <span className={st === 'completed' ? 'line-through' : ''}>{item.title}</span>
                                </div>
                                <span className="text-[10px] bv-muted">{item.category}</span>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(item.id, 'completed')}
                                  className={`p-1.5 rounded-lg border text-xs ${
                                    st === 'completed' ? 'bg-[#35C6B0] text-[#171B35] border-[#35C6B0]' : 'bv-btn-secondary'
                                  }`}
                                  title="Mark completed"
                                >
                                  <Icon name="check" size={13} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(item.id, 'skipped')}
                                  className={`px-2 py-1 rounded-lg border text-[10px] font-semibold ${
                                    st === 'skipped' ? 'bv-badge-peach' : 'bv-btn-secondary'
                                  }`}
                                  title="Skip today"
                                >
                                  Skip
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingId(item.id);
                                    setEditTitle(item.title);
                                    setEditTime(item.time);
                                  }}
                                  className="p-1.5 rounded-lg bv-muted hover:text-[#35C6B0]"
                                  title="Edit"
                                >
                                  <Icon name="edit" size={13} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteItem(item.id)}
                                  className="p-1.5 rounded-lg bv-muted hover:text-rose-500"
                                  title="Delete"
                                >
                                  <Icon name="trash2" size={13} />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return { CompanionPage, RoutinePage };
})();
