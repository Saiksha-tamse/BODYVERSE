/**
 * BODYVERSE - Theme-Aware Interactive 6-System Body Illustration (SVG)
 * Cleanly adapts to Light Mode (#F4F3FA/#FFFFFF) and Dark Mode (#171B35/#293451).
 */

window.BodyverseAnatomy = (function () {
  const { SYSTEM_ORDER, SYSTEMS } = window.BodyverseData;

  function AnatomyTwinSVG({
    selectedSystem = 'cardiovascular',
    highlightedSystems = [],
    systemScores = {},
    onSelectSystem,
    compact = false,
    showHotspots = true,
    showStatusDots = true,
    theme = 'light'
  }) {
    const isDark = theme === 'dark';
    const activeSet = new Set(
      highlightedSystems.length > 0 ? highlightedSystems : [selectedSystem]
    );

    const isHighlighted = (sysId) => activeSet.has(sysId);
    const isPrimary = (sysId) => selectedSystem === sysId;

    const getOpacity = (sysId, baseActive = 0.92, baseDim = 0.28) => {
      if (isPrimary(sysId)) return 1;
      if (isHighlighted(sysId)) return baseActive;
      return baseDim;
    };

    const getStatusDotColor = (sysId) => {
      if (!showStatusDots) return SYSTEMS[sysId].accentHex;
      const score = systemScores[sysId];
      if (score === undefined) return SYSTEMS[sysId].accentHex;
      if (score >= 76) return '#35C6B0';
      if (score >= 56) return '#A99AEF';
      return '#F2B880';
    };

    const hotspots = [
      { id: 'nervous', x: 200, y: 54, lx: 322, ly: 52, label: 'Nervous' },
      { id: 'respiratory', x: 174, y: 150, lx: 56, ly: 138, label: 'Respiratory' },
      { id: 'cardiovascular', x: 212, y: 162, lx: 325, ly: 156, label: 'Heart & Blood' },
      { id: 'muscular', x: 134, y: 168, lx: 52, ly: 214, label: 'Muscular' },
      { id: 'digestive', x: 202, y: 238, lx: 325, ly: 242, label: 'Digestive' },
      { id: 'skeletal', x: 176, y: 348, lx: 56, ly: 344, label: 'Skeletal' }
    ];

    return (
      <div className="relative flex flex-col items-center justify-center select-none w-full">
        <div
          className="relative w-full max-w-[380px] mx-auto"
          style={{ aspectRatio: '400 / 520' }}
        >
          <svg
            viewBox="0 0 400 520"
            className="w-full h-full"
            role="img"
            aria-label="Interactive human body illustration showing six body systems"
          >
            <defs>
              <radialGradient id="bvSoftHalo" cx="50%" cy="44%" r="52%">
                <stop offset="0%" stopColor="#35C6B0" stopOpacity={isDark ? '0.16' : '0.18'} />
                <stop offset="65%" stopColor="#A99AEF" stopOpacity={isDark ? '0.09' : '0.12'} />
                <stop offset="100%" stopColor={isDark ? '#171B35' : '#FFFFFF'} stopOpacity="0" />
              </radialGradient>

              <linearGradient id="bvBodyFill" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={isDark ? '#293451' : '#ECEAF6'} />
                <stop offset="100%" stopColor={isDark ? '#1F2647' : '#DDD9EE'} />
              </linearGradient>
            </defs>

            {/* Soft aura */}
            <ellipse cx="200" cy="250" rx="145" ry="225" fill="url(#bvSoftHalo)" />
            <ellipse cx="200" cy="498" rx="88" ry="11" fill={isDark ? '#1F2647' : '#DDD9EE'} opacity="0.7" />

            {/* Clean Body Contour */}
            <path
              d="M200 24 C220 24 233 39 233 61 C233 80 222 94 214 98 L215 113 L252 124 C269 129 278 144 282 168 L296 248 C298 259 292 269 283 269 C275 269 271 261 268 249 L255 182 L251 226 L244 276 L248 308 L244 388 L238 475 C237 487 229 494 221 494 C213 494 209 485 209 473 L210 385 L205 316 L200 306 L195 316 L190 385 L191 473 C191 485 187 494 179 494 C171 494 163 487 162 475 L156 388 L152 308 L156 276 L149 226 L145 182 L132 249 C129 261 125 269 117 269 C108 269 102 259 104 248 L118 168 C122 144 131 129 148 124 L185 113 L186 98 C178 94 167 80 167 61 C167 39 180 24 200 24 Z"
              fill="url(#bvBodyFill)"
              stroke={isDark ? '#64709B' : '#949AC0'}
              strokeWidth="1.6"
            />

            {/* 4. SKELETAL */}
            <g
              onClick={() => onSelectSystem && onSelectSystem('skeletal')}
              className="cursor-pointer transition-opacity duration-300"
              opacity={getOpacity('skeletal', 0.92, 0.34)}
            >
              <ellipse cx="200" cy="56" rx="22" ry="25" fill="none" stroke={isDark ? '#CBD5E1' : '#52597A'} strokeWidth="1.5" />
              <path d="M200 84 L200 284" stroke={isDark ? '#CBD5E1' : '#52597A'} strokeWidth="3.2" strokeDasharray="5 3" strokeLinecap="round" />
              <path d="M200 124 Q174 118 148 130 M200 124 Q226 118 252 130" fill="none" stroke={isDark ? '#E2E8F0' : '#475569'} strokeWidth="2.4" strokeLinecap="round" />
              {[136, 148, 160, 172, 184].map((y, idx) => {
                const w = 38 + idx * 3;
                return (
                  <g key={y}>
                    <path d={`M200 ${y} Q${200 - w * 0.65} ${y - 4} ${200 - w} ${y + 9} Q${200 - w * 0.6} ${y + 16} 197 ${y + 10}`} fill="none" stroke={isDark ? '#CBD5E1' : '#64748b'} strokeWidth="1.7" />
                    <path d={`M200 ${y} Q${200 + w * 0.65} ${y - 4} ${200 + w} ${y + 9} Q${200 + w * 0.6} ${y + 16} 203 ${y + 10}`} fill="none" stroke={isDark ? '#CBD5E1' : '#64748b'} strokeWidth="1.7" />
                  </g>
                );
              })}
              <line x1="200" y1="126" x2="200" y2="188" stroke={isDark ? '#E2E8F0' : '#475569'} strokeWidth="3" strokeLinecap="round" />
              <path d="M162 276 Q178 265 200 278 Q222 265 238 276 Q244 298 224 307 Q200 296 176 307 Q156 298 162 276 Z" fill="rgba(148,163,184,0.18)" stroke={isDark ? '#CBD5E1' : '#475569'} strokeWidth="2" />
              <path d="M148 132 L131 192 L117 254" fill="none" stroke={isDark ? '#CBD5E1' : '#64748b'} strokeWidth="2.6" strokeLinecap="round" />
              <path d="M252 132 L269 192 L283 254" fill="none" stroke={isDark ? '#CBD5E1' : '#64748b'} strokeWidth="2.6" strokeLinecap="round" />
              <path d="M174 298 L175 385 L176 476" fill="none" stroke={isDark ? '#E2E8F0' : '#475569'} strokeWidth="3.2" strokeLinecap="round" />
              <path d="M226 298 L225 385 L224 476" fill="none" stroke={isDark ? '#E2E8F0' : '#475569'} strokeWidth="3.2" strokeLinecap="round" />
              <circle cx="175" cy="385" r="4.5" fill={isDark ? '#171B35' : '#FFFFFF'} stroke={isDark ? '#E2E8F0' : '#475569'} strokeWidth="2" />
              <circle cx="225" cy="385" r="4.5" fill={isDark ? '#171B35' : '#FFFFFF'} stroke={isDark ? '#E2E8F0' : '#475569'} strokeWidth="2" />
            </g>

            {/* 3. MUSCULAR */}
            <g
              onClick={() => onSelectSystem && onSelectSystem('muscular')}
              className="cursor-pointer transition-opacity duration-300"
              opacity={getOpacity('muscular', 0.92, 0.25)}
            >
              <path d="M148 126 C132 132 126 150 133 166 C143 164 152 152 156 138 Z" fill="rgba(169,154,239,0.34)" stroke="#7B6AD8" strokeWidth="1.5" />
              <path d="M252 126 C268 132 274 150 267 166 C257 164 248 152 244 138 Z" fill="rgba(169,154,239,0.34)" stroke="#7B6AD8" strokeWidth="1.5" />
              <path d="M158 134 Q178 130 197 142 L196 174 Q173 176 156 164 Z" fill="rgba(169,154,239,0.26)" stroke="#7B6AD8" strokeWidth="1.4" />
              <path d="M242 134 Q222 130 203 142 L204 174 Q227 176 244 164 Z" fill="rgba(169,154,239,0.26)" stroke="#7B6AD8" strokeWidth="1.4" />
              <path d="M133 168 Q123 188 128 208 Q138 204 142 182 Z" fill="rgba(169,154,239,0.34)" stroke="#7B6AD8" strokeWidth="1.3" />
              <path d="M267 168 Q277 188 272 208 Q262 204 258 182 Z" fill="rgba(169,154,239,0.34)" stroke="#7B6AD8" strokeWidth="1.3" />
              {[186, 206, 226].map((y) => (
                <g key={y}>
                  <rect x="180" y={y} width="17" height="15" rx="4" fill="rgba(169,154,239,0.24)" stroke="#A99AEF" strokeWidth="1.2" />
                  <rect x="203" y={y} width="17" height="15" rx="4" fill="rgba(169,154,239,0.24)" stroke="#A99AEF" strokeWidth="1.2" />
                </g>
              ))}
              <path d="M161 308 Q174 302 186 318 L184 378 Q172 382 162 374 Z" fill="rgba(169,154,239,0.34)" stroke="#7B6AD8" strokeWidth="1.5" />
              <path d="M239 308 Q226 302 214 318 L216 378 Q228 382 238 374 Z" fill="rgba(169,154,239,0.34)" stroke="#7B6AD8" strokeWidth="1.5" />
              <path d="M166 398 Q176 394 184 414 L181 458 Q172 458 166 442 Z" fill="rgba(169,154,239,0.3)" stroke="#7B6AD8" strokeWidth="1.3" />
              <path d="M234 398 Q224 394 216 414 L219 458 Q228 458 234 442 Z" fill="rgba(169,154,239,0.3)" stroke="#7B6AD8" strokeWidth="1.3" />
            </g>

            {/* 2. RESPIRATORY */}
            <g
              onClick={() => onSelectSystem && onSelectSystem('respiratory')}
              className={`cursor-pointer transition-opacity duration-300 ${isHighlighted('respiratory') ? 'animate-breathe' : ''}`}
              opacity={getOpacity('respiratory', 0.94, 0.28)}
            >
              <path d="M200 100 L200 138" stroke="#35C6B0" strokeWidth="3.6" strokeLinecap="round" />
              <path d="M200 136 L180 150 M200 136 L220 150" stroke="#35C6B0" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M193 132 C175 130 158 148 158 174 C158 189 170 194 188 190 C193 188 195 176 195 160 Z" fill="rgba(53, 198, 176, 0.34)" stroke="#35C6B0" strokeWidth="2" />
              <path d="M207 132 C225 130 242 148 242 174 C242 189 230 194 212 190 C207 188 205 176 205 160 Z" fill="rgba(53, 198, 176, 0.34)" stroke="#35C6B0" strokeWidth="2" />
              <path d="M180 150 L169 165 M180 150 L186 172 M220 150 L231 165 M220 150 L214 172" stroke="#1E9E8B" strokeWidth="1.4" strokeLinecap="round" />
            </g>

            {/* 5. DIGESTIVE */}
            <g
              onClick={() => onSelectSystem && onSelectSystem('digestive')}
              className="cursor-pointer transition-opacity duration-300"
              opacity={getOpacity('digestive', 0.94, 0.28)}
            >
              <path d="M200 108 L200 196" stroke="#22A88B" strokeWidth="2.2" strokeDasharray="3 2" />
              <path d="M168 198 C184 194 202 196 206 205 C197 215 178 218 166 212 Z" fill="rgba(53, 198, 176, 0.3)" stroke="#1E9E8B" strokeWidth="1.5" />
              <path d="M202 198 C222 196 232 212 222 226 C213 234 196 229 196 216 Z" fill="rgba(53, 198, 176, 0.4)" stroke="#1E9E8B" strokeWidth="1.8" />
              <path d="M174 234 C174 226 226 226 226 236 C226 244 176 242 176 252 C176 260 224 258 224 268 C224 278 178 274 182 284 C192 289 208 289 216 284" fill="none" stroke="#1E9E8B" strokeWidth="4.2" strokeLinecap="round" />
            </g>

            {/* 1. CARDIOVASCULAR */}
            <g
              onClick={() => onSelectSystem && onSelectSystem('cardiovascular')}
              className="cursor-pointer transition-opacity duration-300"
              opacity={getOpacity('cardiovascular', 0.96, 0.28)}
            >
              <path d="M204 146 L204 72" stroke="#E06D7A" strokeWidth="1.8" />
              <path d="M204 156 L204 282" stroke="#E06D7A" strokeWidth="2.2" />
              <path d="M204 142 L152 146 L124 246" fill="none" stroke="#E06D7A" strokeWidth="1.6" />
              <path d="M204 142 L248 146 L276 246" fill="none" stroke="#E06D7A" strokeWidth="1.6" />
              <path d="M204 282 L176 312 L175 462" fill="none" stroke="#E06D7A" strokeWidth="1.7" />
              <path d="M204 282 L224 312 L225 462" fill="none" stroke="#E06D7A" strokeWidth="1.7" />
              <path
                className={isHighlighted('cardiovascular') ? 'animate-heartbeat' : ''}
                d="M210 149 C205 143 196 146 196 154 C196 162 206 168 210 173 C214 168 224 162 224 154 C224 146 215 143 210 149 Z"
                fill="rgba(224, 109, 122, 0.85)"
                stroke="#C94E5D"
                strokeWidth="1.6"
              />
            </g>

            {/* 6. NERVOUS */}
            <g
              onClick={() => onSelectSystem && onSelectSystem('nervous')}
              className="cursor-pointer transition-opacity duration-300"
              opacity={getOpacity('nervous', 0.96, 0.28)}
            >
              <path d="M200 35 C185 35 178 46 180 58 C181 67 190 71 200 71 C210 71 219 67 220 58 C222 46 215 35 200 35 Z" fill="rgba(169, 154, 239, 0.42)" stroke="#8875E0" strokeWidth="1.8" />
              <path d="M200 37 L200 70 M186 48 Q193 52 199 48 M201 48 Q207 52 214 48 M185 58 Q193 62 199 58 M201 58 Q207 62 215 58" fill="none" stroke="#6E5BD4" strokeWidth="1.2" />
              <path d="M200 71 L200 282" stroke="#8875E0" strokeWidth="2.2" />
              <path d="M200 128 Q166 138 142 154 L120 245" fill="none" stroke="#A99AEF" strokeWidth="1.3" strokeDasharray="4 4" />
              <path d="M200 128 Q234 138 258 154 L280 245" fill="none" stroke="#A99AEF" strokeWidth="1.3" strokeDasharray="4 4" />
              <path d="M200 264 Q182 288 176 378 L175 452" fill="none" stroke="#A99AEF" strokeWidth="1.3" strokeDasharray="4 4" />
              <path d="M200 264 Q218 288 224 378 L225 452" fill="none" stroke="#A99AEF" strokeWidth="1.3" strokeDasharray="4 4" />
              {[128, 172, 224, 264].map((ny) => (
                <circle key={ny} cx="200" cy={ny} r="2.6" fill="#8875E0" />
              ))}
            </g>

            {/* CLICKABLE LABELS */}
            {showHotspots &&
              hotspots.map((spot) => {
                const active = isPrimary(spot.id);
                const lit = isHighlighted(spot.id);
                const sys = SYSTEMS[spot.id];
                const dotColor = getStatusDotColor(spot.id);
                return (
                  <g
                    key={spot.id}
                    onClick={() => onSelectSystem && onSelectSystem(spot.id)}
                    className="cursor-pointer"
                  >
                    <line
                      x1={spot.x}
                      y1={spot.y}
                      x2={spot.lx}
                      y2={spot.ly}
                      stroke={active ? sys.accentHex : lit ? '#8B92B8' : '#C5C8E0'}
                      strokeWidth={active ? '1.8' : '1.1'}
                      strokeDasharray={active ? undefined : '3 3'}
                    />
                    <circle
                      cx={spot.x}
                      cy={spot.y}
                      r={active ? 8 : 5}
                      fill={isDark ? '#171B35' : '#FFFFFF'}
                      stroke={active ? sys.accentHex : '#8B92B8'}
                      strokeWidth={active ? '2' : '1.4'}
                    />
                    <circle cx={spot.x} cy={spot.y} r="2.8" fill={dotColor} />

                    <g transform={`translate(${spot.lx - 44}, ${spot.ly - 12})`}>
                      <rect
                        width="88"
                        height="23"
                        rx="11.5"
                        fill={active ? '#35C6B0' : isDark ? '#293451' : '#FFFFFF'}
                        stroke={active ? '#35C6B0' : isDark ? 'rgba(169,154,239,0.35)' : '#DDD9EE'}
                        strokeWidth={active ? '1.5' : '1'}
                      />
                      <circle cx="11" cy="11.5" r="3.2" fill={active ? '#171B35' : dotColor} />
                      <text
                        x="18.5"
                        y="15"
                        fontSize="9.5"
                        fontWeight="700"
                        fill={active ? '#171B35' : isDark ? '#F4F3FA' : '#171B35'}
                        fontFamily="Plus Jakarta Sans, sans-serif"
                      >
                        {spot.label}
                      </text>
                    </g>
                  </g>
                );
              })}
          </svg>
        </div>

        {/* Bottom quick-select pill bar */}
        {!compact && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2">
            {SYSTEM_ORDER.map((id) => {
              const sys = SYSTEMS[id];
              const active = isPrimary(id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectSystem && onSelectSystem(id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#35C6B0] text-[#171B35] border-[#35C6B0] shadow-sm'
                      : 'bv-btn-secondary'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: active ? '#171B35' : sys.accentHex }}
                  />
                  <span>{sys.labelShort}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return { AnatomyTwinSVG };
})();
