/**
 * BODYVERSE - Interactive Futuristic Anatomical Human Digital Twin SVG
 * Renders 6 individually selectable, dynamically responsive physiological layers:
 * 1. Cardiovascular  2. Respiratory  3. Muscular  4. Skeletal  5. Digestive  6. Nervous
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
    hideScores = false,
    showScanline = false
  }) {
    const activeSet = new Set(
      highlightedSystems.length > 0 ? highlightedSystems : [selectedSystem]
    );

    const isHighlighted = (sysId) => activeSet.has(sysId);
    const isPrimary = (sysId) => selectedSystem === sysId;

    const getOpacity = (sysId, baseActive = 0.96, baseDim = 0.22) => {
      if (isPrimary(sysId)) return 1;
      if (isHighlighted(sysId)) return baseActive;
      return baseDim;
    };

    const getStatusDotColor = (sysId) => {
      const score = systemScores[sysId];
      if (score === undefined) return SYSTEMS[sysId].accentHex;
      if (score >= 78) return '#10b981';
      if (score >= 58) return '#22d3ee';
      return '#f59e0b';
    };

    const hotspots = [
      { id: 'nervous', x: 200, y: 54, lx: 318, ly: 52, label: 'Nervous' },
      { id: 'respiratory', x: 170, y: 150, lx: 52, ly: 138, label: 'Respiratory' },
      { id: 'cardiovascular', x: 214, y: 162, lx: 325, ly: 158, label: 'Cardiovascular' },
      { id: 'muscular', x: 134, y: 168, lx: 48, ly: 214, label: 'Muscular' },
      { id: 'digestive', x: 202, y: 238, lx: 325, ly: 242, label: 'Digestive' },
      { id: 'skeletal', x: 178, y: 345, lx: 56, ly: 342, label: 'Skeletal' }
    ];

    return (
      <div className="relative flex flex-col items-center justify-center select-none w-full">
        {/* Holographic base ring */}
        <div
          className="relative w-full max-w-[390px] mx-auto"
          style={{ aspectRatio: '400 / 540' }}
        >
          <svg
            viewBox="0 0 400 540"
            className="w-full h-full drop-shadow-[0_0_30px_rgba(34,211,238,0.16)]"
            role="img"
            aria-label="Interactive BODYVERSE Anatomical Human Digital Twin"
          >
            <defs>
              <radialGradient id="bvHoloAura" cx="50%" cy="42%" r="52%">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.18" />
                <stop offset="55%" stopColor="#3b82f6" stopOpacity="0.07" />
                <stop offset="100%" stopColor="#030712" stopOpacity="0" />
              </radialGradient>

              <linearGradient id="bvBodyShell" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.34" />
                <stop offset="50%" stopColor="#0f172a" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0.32" />
              </linearGradient>

              <linearGradient id="bvScanBeam" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0" />
                <stop offset="50%" stopColor="#22d3ee" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
              </linearGradient>

              <filter id="bvGlowStrong" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              <filter id="bvGlowSoft" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Ambient holographic aura & calibration rings */}
            <ellipse cx="200" cy="245" rx="148" ry="225" fill="url(#bvHoloAura)" />
            <ellipse cx="200" cy="505" rx="108" ry="16" fill="none" stroke="rgba(34,211,238,0.28)" strokeWidth="1.2" strokeDasharray="6 4" />
            <ellipse cx="200" cy="505" rx="76" ry="10" fill="rgba(34,211,238,0.06)" stroke="rgba(59,130,246,0.35)" strokeWidth="1" />

            {/* Subtle vertical bio-axis */}
            <line x1="200" y1="18" x2="200" y2="505" stroke="rgba(56,189,248,0.12)" strokeWidth="1" strokeDasharray="3 5" />

            {/* ================= ANATOMICAL BODY CONTOUR ================= */}
            <g>
              {/* Head & Neck */}
              <path
                d="M200 24 C220 24 233 39 233 61 C233 80 222 94 214 98 L215 113 L252 124 C269 129 278 144 282 168 L296 248 C298 259 292 269 283 269 C275 269 271 261 268 249 L255 182 L251 226 L244 276 L248 308 L244 388 L238 475 C237 487 229 494 221 494 C213 494 209 485 209 473 L210 385 L205 316 L200 306 L195 316 L190 385 L191 473 C191 485 187 494 179 494 C171 494 163 487 162 475 L156 388 L152 308 L156 276 L149 226 L145 182 L132 249 C129 261 125 269 117 269 C108 269 102 259 104 248 L118 168 C122 144 131 129 148 124 L185 113 L186 98 C178 94 167 80 167 61 C167 39 180 24 200 24 Z"
                fill="url(#bvBodyShell)"
                stroke="rgba(56, 189, 248, 0.42)"
                strokeWidth="1.5"
              />
            </g>

            {/* ================= 4. SKELETAL SYSTEM ================= */}
            <g
              onClick={() => onSelectSystem && onSelectSystem('skeletal')}
              className="cursor-pointer transition-opacity duration-300"
              opacity={getOpacity('skeletal', 0.9, 0.25)}
              filter={isHighlighted('skeletal') ? 'url(#bvGlowSoft)' : undefined}
            >
              {/* Cranial vault outline */}
              <ellipse cx="200" cy="56" rx="22" ry="26" fill="none" stroke="#e2e8f0" strokeWidth="1.4" strokeOpacity="0.65" />
              {/* Cervical & Thoracic Spine */}
              <path d="M200 84 L200 284" stroke="#e2e8f0" strokeWidth="3.2" strokeDasharray="5 3" strokeLinecap="round" />
              {/* Clavicles */}
              <path d="M200 124 Q174 118 148 130 M200 124 Q226 118 252 130" fill="none" stroke="#f1f5f9" strokeWidth="2.4" strokeLinecap="round" />
              {/* Ribcage */}
              {[136, 148, 160, 172, 184].map((y, idx) => {
                const w = 38 + idx * 3;
                return (
                  <g key={y}>
                    <path
                      d={`M200 ${y} Q${200 - w * 0.65} ${y - 4} ${200 - w} ${y + 9} Q${200 - w * 0.6} ${y + 16} 197 ${y + 10}`}
                      fill="none"
                      stroke="#cbd5e1"
                      strokeWidth="1.7"
                    />
                    <path
                      d={`M200 ${y} Q${200 + w * 0.65} ${y - 4} ${200 + w} ${y + 9} Q${200 + w * 0.6} ${y + 16} 203 ${y + 10}`}
                      fill="none"
                      stroke="#cbd5e1"
                      strokeWidth="1.7"
                    />
                  </g>
                );
              })}
              {/* Sternum */}
              <line x1="200" y1="126" x2="200" y2="188" stroke="#f8fafc" strokeWidth="3" strokeLinecap="round" />
              {/* Pelvis */}
              <path
                d="M162 276 Q178 265 200 278 Q222 265 238 276 Q244 298 224 307 Q200 296 176 307 Q156 298 162 276 Z"
                fill="rgba(226,232,240,0.12)"
                stroke="#e2e8f0"
                strokeWidth="2"
              />
              {/* Humerus & Radius/Ulna */}
              <path d="M148 132 L131 192 L117 254" fill="none" stroke="#cbd5e1" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M252 132 L269 192 L283 254" fill="none" stroke="#cbd5e1" strokeWidth="2.6" strokeLinecap="round" />
              {/* Femur & Tibia */}
              <path d="M174 298 L175 385 L176 476" fill="none" stroke="#e2e8f0" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M226 298 L225 385 L224 476" fill="none" stroke="#e2e8f0" strokeWidth="3.2" strokeLinecap="round" />
              {/* Knee joints */}
              <circle cx="175" cy="385" r="4.5" fill="#0f172a" stroke="#f8fafc" strokeWidth="1.8" />
              <circle cx="225" cy="385" r="4.5" fill="#0f172a" stroke="#f8fafc" strokeWidth="1.8" />
            </g>

            {/* ================= 3. MUSCULAR SYSTEM ================= */}
            <g
              onClick={() => onSelectSystem && onSelectSystem('muscular')}
              className="cursor-pointer transition-opacity duration-300"
              opacity={getOpacity('muscular', 0.92, 0.22)}
              filter={isHighlighted('muscular') ? 'url(#bvGlowStrong)' : undefined}
            >
              {/* Deltoids */}
              <path d="M148 126 C132 132 126 150 133 166 C143 164 152 152 156 138 Z" fill="rgba(59,130,246,0.34)" stroke="#60a5fa" strokeWidth="1.5" />
              <path d="M252 126 C268 132 274 150 267 166 C257 164 248 152 244 138 Z" fill="rgba(59,130,246,0.34)" stroke="#60a5fa" strokeWidth="1.5" />
              {/* Pectorals */}
              <path d="M158 134 Q178 130 197 142 L196 174 Q173 176 156 164 Z" fill="rgba(59,130,246,0.28)" stroke="#3b82f6" strokeWidth="1.4" />
              <path d="M242 134 Q222 130 203 142 L204 174 Q227 176 244 164 Z" fill="rgba(59,130,246,0.28)" stroke="#3b82f6" strokeWidth="1.4" />
              {/* Biceps */}
              <path d="M133 168 Q123 188 128 208 Q138 204 142 182 Z" fill="rgba(59,130,246,0.35)" stroke="#60a5fa" strokeWidth="1.3" />
              <path d="M267 168 Q277 188 272 208 Q262 204 258 182 Z" fill="rgba(59,130,246,0.35)" stroke="#60a5fa" strokeWidth="1.3" />
              {/* Rectus Abdominis (Core blocks) */}
              {[186, 206, 226].map((y) => (
                <g key={y}>
                  <rect x="180" y={y} width="17" height="15" rx="4" fill="rgba(59,130,246,0.24)" stroke="#60a5fa" strokeWidth="1.2" />
                  <rect x="203" y={y} width="17" height="15" rx="4" fill="rgba(59,130,246,0.24)" stroke="#60a5fa" strokeWidth="1.2" />
                </g>
              ))}
              {/* Quadriceps */}
              <path d="M161 308 Q174 302 186 318 L184 378 Q172 382 162 374 Z" fill="rgba(59,130,246,0.32)" stroke="#60a5fa" strokeWidth="1.5" />
              <path d="M239 308 Q226 302 214 318 L216 378 Q228 382 238 374 Z" fill="rgba(59,130,246,0.32)" stroke="#60a5fa" strokeWidth="1.5" />
              {/* Calves */}
              <path d="M166 398 Q176 394 184 414 L181 458 Q172 458 166 442 Z" fill="rgba(59,130,246,0.28)" stroke="#3b82f6" strokeWidth="1.3" />
              <path d="M234 398 Q224 394 216 414 L219 458 Q228 458 234 442 Z" fill="rgba(59,130,246,0.28)" stroke="#3b82f6" strokeWidth="1.3" />
            </g>

            {/* ================= 2. RESPIRATORY SYSTEM ================= */}
            <g
              onClick={() => onSelectSystem && onSelectSystem('respiratory')}
              className={`cursor-pointer transition-opacity duration-300 ${isHighlighted('respiratory') ? 'animate-breathe' : ''}`}
              opacity={getOpacity('respiratory', 0.94, 0.22)}
              filter={isHighlighted('respiratory') ? 'url(#bvGlowStrong)' : undefined}
            >
              {/* Trachea & Bronchi */}
              <path d="M200 100 L200 138" stroke="#22d3ee" strokeWidth="3.6" strokeLinecap="round" />
              <path d="M200 136 L180 150 M200 136 L220 150" stroke="#67e8f9" strokeWidth="2.4" strokeLinecap="round" />
              {/* Left & Right Lungs */}
              <path
                d="M193 132 C175 130 158 148 158 174 C158 189 170 194 188 190 C193 188 195 176 195 160 Z"
                fill="rgba(34, 211, 238, 0.28)"
                stroke="#22d3ee"
                strokeWidth="2"
              />
              <path
                d="M207 132 C225 130 242 148 242 174 C242 189 230 194 212 190 C207 188 205 176 205 160 Z"
                fill="rgba(34, 211, 238, 0.28)"
                stroke="#22d3ee"
                strokeWidth="2"
              />
              {/* Bronchial branches */}
              <path d="M180 150 L169 165 M180 150 L186 172 M220 150 L231 165 M220 150 L214 172" stroke="#a5f3fc" strokeWidth="1.4" strokeLinecap="round" />
            </g>

            {/* ================= 5. DIGESTIVE SYSTEM ================= */}
            <g
              onClick={() => onSelectSystem && onSelectSystem('digestive')}
              className="cursor-pointer transition-opacity duration-300"
              opacity={getOpacity('digestive', 0.94, 0.22)}
              filter={isHighlighted('digestive') ? 'url(#bvGlowStrong)' : undefined}
            >
              {/* Esophagus */}
              <path d="M200 108 L200 196" stroke="#34d399" strokeWidth="2.2" strokeDasharray="3 2" />
              {/* Liver silhouette (upper right abdomen) */}
              <path
                d="M168 198 C184 194 202 196 206 205 C197 215 178 218 166 212 Z"
                fill="rgba(16, 185, 129, 0.24)"
                stroke="#10b981"
                strokeWidth="1.5"
              />
              {/* Stomach */}
              <path
                d="M202 198 C222 196 232 212 222 226 C213 234 196 229 196 216 Z"
                fill="rgba(16, 185, 129, 0.34)"
                stroke="#34d399"
                strokeWidth="1.8"
              />
              {/* Intestines coil */}
              <path
                d="M174 234 C174 226 226 226 226 236 C226 244 176 242 176 252 C176 260 224 258 224 268 C224 278 178 274 182 284 C192 289 208 289 216 284"
                fill="none"
                stroke="#10b981"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
            </g>

            {/* ================= 1. CARDIOVASCULAR SYSTEM ================= */}
            <g
              onClick={() => onSelectSystem && onSelectSystem('cardiovascular')}
              className="cursor-pointer transition-opacity duration-300"
              opacity={getOpacity('cardiovascular', 0.96, 0.24)}
              filter={isHighlighted('cardiovascular') ? 'url(#bvGlowStrong)' : undefined}
            >
              {/* Arterial & Venous network */}
              <path d="M204 146 L204 72" stroke="#f43f5e" strokeWidth="1.8" />
              <path d="M204 156 L204 282" stroke="#fb7185" strokeWidth="2.2" className={isHighlighted('cardiovascular') ? 'animate-flow-dash' : ''} />
              <path d="M204 142 L152 146 L124 246" fill="none" stroke="#f43f5e" strokeWidth="1.5" />
              <path d="M204 142 L248 146 L276 246" fill="none" stroke="#f43f5e" strokeWidth="1.5" />
              <path d="M204 282 L176 312 L175 462" fill="none" stroke="#f43f5e" strokeWidth="1.7" className={isHighlighted('cardiovascular') ? 'animate-flow-dash' : ''} />
              <path d="M204 282 L224 312 L225 462" fill="none" stroke="#f43f5e" strokeWidth="1.7" className={isHighlighted('cardiovascular') ? 'animate-flow-dash' : ''} />
              {/* Heart */}
              <path
                className={isHighlighted('cardiovascular') ? 'animate-heartbeat' : ''}
                d="M210 149 C205 143 196 146 196 154 C196 162 206 168 210 173 C214 168 224 162 224 154 C224 146 215 143 210 149 Z"
                fill="rgba(244, 63, 94, 0.72)"
                stroke="#fda4af"
                strokeWidth="1.8"
              />
            </g>

            {/* ================= 6. NERVOUS SYSTEM ================= */}
            <g
              onClick={() => onSelectSystem && onSelectSystem('nervous')}
              className={`cursor-pointer transition-opacity duration-300 ${isHighlighted('nervous') ? 'animate-neural' : ''}`}
              opacity={getOpacity('nervous', 0.96, 0.25)}
              filter={isHighlighted('nervous') ? 'url(#bvGlowStrong)' : undefined}
            >
              {/* Brain hemispheres */}
              <path
                d="M200 35 C185 35 178 46 180 58 C181 67 190 71 200 71 C210 71 219 67 220 58 C222 46 215 35 200 35 Z"
                fill="rgba(168, 85, 247, 0.45)"
                stroke="#c084fc"
                strokeWidth="1.8"
              />
              <path d="M200 37 L200 70 M186 48 Q193 52 199 48 M201 48 Q207 52 214 48 M185 58 Q193 62 199 58 M201 58 Q207 62 215 58" fill="none" stroke="#e9d5ff" strokeWidth="1.2" />
              {/* Spinal Cord & Peripheral Nerve Branches */}
              <path d="M200 71 L200 282" stroke="#c084fc" strokeWidth="2.2" />
              <path d="M200 128 Q166 138 142 154 L120 245" fill="none" stroke="#a855f7" strokeWidth="1.3" strokeDasharray="4 4" />
              <path d="M200 128 Q234 138 258 154 L280 245" fill="none" stroke="#a855f7" strokeWidth="1.3" strokeDasharray="4 4" />
              <path d="M200 264 Q182 288 176 378 L175 452" fill="none" stroke="#a855f7" strokeWidth="1.3" strokeDasharray="4 4" />
              <path d="M200 264 Q218 288 224 378 L225 452" fill="none" stroke="#a855f7" strokeWidth="1.3" strokeDasharray="4 4" />
              {/* Neural nodes */}
              {[128, 172, 224, 264].map((ny) => (
                <circle key={ny} cx="200" cy={ny} r="2.8" fill="#e9d5ff" />
              ))}
            </g>

            {/* Optional scan line (disabled by default for calm clarity) */}
            {showScanline && !compact && (
              <rect x="70" y="0" width="260" height="10" fill="url(#bvScanBeam)" className="animate-scanline pointer-events-none" />
            )}

            {/* ================= INTERACTIVE ANATOMICAL HOTSPOTS ================= */}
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
                    className="cursor-pointer group"
                  >
                    {/* Leader line */}
                    <line
                      x1={spot.x}
                      y1={spot.y}
                      x2={spot.lx}
                      y2={spot.ly}
                      stroke={active ? sys.accentHex : lit ? 'rgba(56,189,248,0.65)' : 'rgba(148,163,184,0.35)'}
                      strokeWidth={active ? '1.8' : '1'}
                      strokeDasharray={active ? undefined : '3 3'}
                    />
                    {/* Pulse ring on anatomical target */}
                    <circle
                      cx={spot.x}
                      cy={spot.y}
                      r={active ? 10 : 6}
                      fill={active ? sys.glowColor : 'rgba(15, 23, 42, 0.7)'}
                      stroke={active ? sys.accentHex : 'rgba(226,232,240,0.6)'}
                      strokeWidth={active ? '2' : '1.2'}
                    />
                    <circle cx={spot.x} cy={spot.y} r="3" fill={dotColor} />

                    {/* Label pill */}
                    <g transform={`translate(${spot.lx < 200 ? spot.lx - 42 : spot.lx - 44}, ${spot.ly - 12})`}>
                      <rect
                        width="88"
                        height="22"
                        rx="11"
                        fill={active ? 'rgba(15, 23, 42, 0.95)' : 'rgba(7, 13, 31, 0.85)'}
                        stroke={active ? sys.accentHex : lit ? 'rgba(56,189,248,0.5)' : 'rgba(148,163,184,0.28)'}
                        strokeWidth={active ? '1.5' : '1'}
                      />
                      <circle cx="11" cy="11" r="3" fill={dotColor} />
                      <text
                        x="18"
                        y="14.5"
                        fontSize="9.5"
                        fontWeight={active ? '700' : '600'}
                        fill={active ? '#f8fafc' : '#cbd5e1'}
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
              const score = systemScores[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectSystem && onSelectSystem(id)}
                  className={`px-2.5 py-1.5 rounded-full text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                    active
                      ? 'bg-slate-800/95 text-white border-cyan-400/70 shadow-[0_0_16px_rgba(34,211,238,0.3)]'
                      : 'bg-slate-900/60 text-slate-300 border-slate-700/70 hover:border-slate-500'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: sys.accentHex }}
                  />
                  <span>{sys.shortName}</span>
                  {!hideScores && score !== undefined && (
                    <span className="text-[10px] text-slate-400 font-mono">{score}</span>
                  )}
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
