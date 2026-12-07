/**
 * BODYVERSE - My Body Insights Sub-Views (Habit Impact & System Connections)
 * Cleanly themed for Light & Dark Mode.
 */

window.BodyverseInnovationPages = (function () {
  const { useState } = React;
  const { Icon } = window.BodyverseIcons;
  const { AnatomyTwinSVG } = window.BodyverseAnatomy;
  const { SYSTEMS, SYSTEM_ORDER, IMPACT_SCENARIOS, SYSTEM_PATHWAYS } = window.BodyverseData;
  const Engine = window.BodyverseEngine;

  function ImpactMapSection({ profile, dailyLogs, theme }) {
    const latestLog = dailyLogs[0] || window.BodyverseStorage.createEmptyDailyLog(null, profile);
    const [mode, setMode] = useState('scenarios');
    const [selectedScenarioId, setSelectedScenarioId] = useState(IMPACT_SCENARIOS[0].id);

    const activeData =
      mode === 'scenarios'
        ? IMPACT_SCENARIOS.find((s) => s.id === selectedScenarioId) || IMPACT_SCENARIOS[0]
        : {
            title: 'Your Latest Logged Day',
            severity: Engine.scoreDayPillars(latestLog, profile).overall >= 70 ? 'positive' : 'caution',
            lifestyleActivity: `${latestLog.activity?.steps || 0} steps, ${latestLog.hydration?.waterLiters || 0} L water, ${latestLog.sleep?.hours || 0} hrs sleep, ${latestLog.mental?.screenTimeHours || 0} hrs screens.`,
            affectedSystems: ['cardiovascular', 'digestive', 'nervous', 'muscular'],
            internalResponse: Engine.generateFiveCategoryRecommendations(latestLog, profile).map((r) => `${r.category}: ${r.status}`).join(' • '),
            externalEffects: Engine.generateFiveCategoryRecommendations(latestLog, profile).slice(0, 3).map((r) => r.explanation),
            recommendation: Engine.generateFiveCategoryRecommendations(latestLog, profile)[0]?.suggestion || 'Keep logging daily.'
          };

    const primaryHighlighted = activeData.affectedSystems[0] || 'nervous';
    const isPositive = activeData.severity === 'positive';

    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold bv-text">See How Daily Habits Affect Your Body</h2>
            <p className="text-xs bv-muted">Choose a common habit or check your own latest day</p>
          </div>
          <div className="flex gap-1.5 bv-card p-1 rounded-xl">
            <button type="button" onClick={() => setMode('scenarios')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${mode === 'scenarios' ? 'bg-[#35C6B0] text-[#171B35]' : 'bv-muted'}`}>
              Common Habits
            </button>
            <button type="button" onClick={() => setMode('my-day')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${mode === 'my-day' ? 'bg-[#35C6B0] text-[#171B35]' : 'bv-muted'}`}>
              My Logged Day
            </button>
          </div>
        </div>

        {mode === 'scenarios' && (
          <div className="flex flex-wrap gap-2">
            {IMPACT_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSelectedScenarioId(sc.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${
                  sc.id === selectedScenarioId ? 'bg-[#35C6B0] text-[#171B35] border-[#35C6B0]' : 'bv-btn-secondary'
                }`}
              >
                {sc.title}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            <div className="bv-card rounded-2xl p-4 border-l-4 border-l-[#A99AEF]">
              <div className="text-[11px] font-bold uppercase text-[#A99AEF] mb-1">1. The Habit</div>
              <div className="text-sm font-bold bv-text mb-0.5">{activeData.title}</div>
              <p className="text-xs sm:text-sm bv-muted">{activeData.lifestyleActivity}</p>
            </div>

            <div className="bv-card rounded-2xl p-4 border-l-4 border-l-[#35C6B0]">
              <div className="text-[11px] font-bold uppercase text-[#35C6B0] mb-1.5">2. Body Systems Involved</div>
              <div className="flex flex-wrap gap-2 mb-2">
                {activeData.affectedSystems.map((sysId) => (
                  <span key={sysId} className={`px-2.5 py-1 rounded-full text-xs font-semibold ${SYSTEMS[sysId].badgeClass}`}>
                    {SYSTEMS[sysId].shortName}
                  </span>
                ))}
              </div>
              <p className="text-xs sm:text-sm bv-text">{activeData.internalResponse}</p>
            </div>

            <div className={`bv-card rounded-2xl p-4 border-l-4 ${isPositive ? 'border-l-[#35C6B0]' : 'border-l-[#F2B880]'}`}>
              <div className="text-[11px] font-bold uppercase bv-muted mb-1.5">3. How You Might Feel</div>
              <ul className="space-y-1 text-xs sm:text-sm bv-text">
                {activeData.externalEffects.map((ef, i) => <li key={i}>• {ef}</li>)}
              </ul>
            </div>

            <div className="bv-badge-teal rounded-2xl p-4 flex items-start gap-2.5 text-xs sm:text-sm">
              <Icon name="checkCircle" size={18} className="mt-0.5" />
              <div><strong>What helps: </strong>{activeData.recommendation}</div>
            </div>
          </div>

          <div className="lg:col-span-5 bv-card rounded-3xl p-5">
            <h3 className="text-sm font-bold bv-text mb-2">{activeData.affectedSystems.length} Systems Highlighted</h3>
            <AnatomyTwinSVG
              selectedSystem={primaryHighlighted}
              highlightedSystems={activeData.affectedSystems}
              compact={true}
              showHotspots={true}
              showStatusDots={false}
              theme={theme}
            />
          </div>
        </div>
      </div>
    );
  }

  function ConnectionsSection({ profile, dailyLogs }) {
    const latestLog = dailyLogs[0] || window.BodyverseStorage.createEmptyDailyLog(null, profile);
    const analysis = Engine.analyzeBodySystems(latestLog, profile);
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
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {SYSTEM_PATHWAYS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSelectedPathwayId(p.id);
                setSelectedSystem(p.systems[0]);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${
                selectedPathwayId === p.id ? 'bg-[#35C6B0] text-[#171B35] border-[#35C6B0]' : 'bv-btn-secondary'
              }`}
            >
              {p.title}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bv-card rounded-3xl p-5">
            <h3 className="text-sm font-bold bv-text mb-2">Tap Any System</h3>
            <svg viewBox="0 0 440 364" className="w-full h-auto">
              <circle cx="220" cy="182" r="128" fill="none" stroke="var(--bv-border)" strokeDasharray="4 6" />
              {edges.map((e) => {
                const p1 = nodes[e.from];
                const p2 = nodes[e.to];
                const inPathway = pathwaySet.has(e.from) && pathwaySet.has(e.to);
                const touchesSelected = e.from === selectedSystem || e.to === selectedSystem;
                return (
                  <line
                    key={`${e.from}-${e.to}`}
                    x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
                    stroke={inPathway ? '#35C6B0' : touchesSelected ? '#A99AEF' : 'var(--bv-border)'}
                    strokeWidth={inPathway ? '2.6' : touchesSelected ? '1.8' : '1.1'}
                  />
                );
              })}

              <circle cx="220" cy="182" r="36" fill="var(--bv-surface-soft)" stroke="#35C6B0" strokeWidth="1.5" />
              <text x="220" y="179" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#35C6B0">BODY</text>
              <text x="220" y="192" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--bv-text)">TEAMWORK</text>

              {SYSTEM_ORDER.map((sysId) => {
                const pos = nodes[sysId];
                const sys = SYSTEMS[sysId];
                const isSelected = sysId === selectedSystem;
                const inPathway = pathwaySet.has(sysId);
                return (
                  <g key={sysId} onClick={() => setSelectedSystem(sysId)} className="cursor-pointer">
                    <circle
                      cx={pos.x} cy={pos.y} r={isSelected ? 33 : 27}
                      fill={isSelected ? '#35C6B0' : 'var(--bv-surface)'}
                      stroke={isSelected ? '#35C6B0' : inPathway ? '#A99AEF' : 'var(--bv-border)'}
                      strokeWidth={isSelected ? '2.5' : '1.8'}
                    />
                    <text
                      x={pos.x} y={pos.y + 3} textAnchor="middle" fontSize="9.5" fontWeight="700"
                      fill={isSelected ? '#171B35' : 'var(--bv-text)'}
                    >
                      {sys.labelShort}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="mt-3 bv-card-soft rounded-2xl p-4 space-y-1 text-xs">
              <div className="font-bold text-[#0F8B79] dark:text-[#35C6B0]">{activePathway.title}</div>
              <p className="bv-muted">{activePathway.summary}</p>
              <p className="font-semibold bv-text">{activePathway.whyTogether}</p>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="bv-card rounded-3xl p-5 space-y-2.5">
              <h3 className="text-base font-bold bv-text">How They Team Up</h3>
              {activePathway.steps.map((st, idx) => {
                const s = SYSTEMS[st.system];
                return (
                  <div
                    key={st.system}
                    onClick={() => setSelectedSystem(st.system)}
                    className="cursor-pointer bv-card-soft rounded-xl p-3 flex items-start gap-3 hover:border-[#35C6B0]"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#35C6B0] text-[#171B35] flex items-center justify-center text-xs font-extrabold shrink-0">
                      {idx + 1}
                    </div>
                    <div className="text-xs">
                      <div className="font-bold bv-text">{s.name}</div>
                      <p className="bv-muted mt-0.5">{st.role}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bv-card rounded-3xl p-5 space-y-2">
              <h3 className="text-sm font-bold bv-text">Direct Connections for {activeSys.name}</h3>
              {activeSys.connectedSystems.map((c) => {
                const target = SYSTEMS[c.id];
                const st = Engine.classifyState(analysis.systemScores[c.id]);
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedSystem(c.id)}
                    className="cursor-pointer bv-card-soft rounded-xl p-3 text-xs hover:border-[#35C6B0]"
                  >
                    <div className="flex justify-between font-bold bv-text mb-0.5">
                      <span>{target.name}</span>
                      <span className="bv-muted">{st.shortLabel}</span>
                    </div>
                    <p className="bv-muted">{c.reason}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return { ImpactMapSection, ConnectionsSection };
})();
