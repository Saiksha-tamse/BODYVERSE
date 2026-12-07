/**
 * BODYVERSE - Flexible Food Intake & Smart Nutrition Analysis
 * Features:
 * - Step-by-step automatic flow: Breakfast -> Lunch -> Snacks -> Dinner -> Daily Summary
 * - Natural language meal input + Voice-to-Text microphone input with review before adding
 * - Search/type ANY food item (not restricted to a menu)
 * - Food-specific natural units (bowl, glass, piece, plate) + Grams (50g-250g/custom) + Millilitres (ml) + decimal qty
 * - Full per-item, per-meal, and daily macro/micro breakdown + automatic food quality analysis
 */

window.BodyverseNutritionUI = (function () {
  const { useState, useRef } = React;
  const { Icon } = window.BodyverseIcons;
  const Nutrition = window.BodyverseNutrition;

  const MEAL_STEPS = [
    { id: 'breakfast', label: 'Breakfast', stepNum: 1 },
    { id: 'lunch', label: 'Lunch', stepNum: 2 },
    { id: 'snacks', label: 'Snacks', stepNum: 3 },
    { id: 'dinner', label: 'Dinner', stepNum: 4 },
    { id: 'summary', label: 'Nutrition Summary', stepNum: 5 }
  ];

  const POPULAR_FOOD_IDS = [
    'rice_white', 'chapati', 'dal_tadka', 'veg_curry', 'egg_curry', 'fish_fry',
    'mango_juice', 'veg_sandwich', 'idli', 'dosa_plain', 'poha', 'sambar',
    'curd', 'paneer_grilled', 'egg_boiled', 'chicken_curry', 'banana', 'milk', 'tea_chai'
  ];

  function SmartNutritionCard({ meals = [], profile, onChangeMeals, onSaveAndProceedToHabits, onNotify }) {
    const [activeStep, setActiveStep] = useState('breakfast');
    const [naturalText, setNaturalText] = useState('');
    const [parsedDrafts, setParsedDrafts] = useState([]);
    const [isListening, setIsListening] = useState(false);
    const [voiceStatus, setVoiceStatus] = useState('');
    const recognitionRef = useRef(null);

    // Manual / Search Add State
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedFoodId, setSelectedFoodId] = useState('rice_white');
    const [isCustomMode, setIsCustomMode] = useState(false);
    const [customFoodName, setCustomFoodName] = useState('');
    const [customCategory, setCustomCategory] = useState('grain');
    const [quantity, setQuantity] = useState(1);
    const [selectedUnit, setSelectedUnit] = useState('bowl');
    const [customUnitGrams, setCustomUnitGrams] = useState(150);
    const [showCookingOptions, setShowCookingOptions] = useState(false);
    const [cookingMethod, setCookingMethod] = useState('standard');
    const [selectedExtras, setSelectedExtras] = useState([]);

    // Inline editing of an existing logged food item
    const [editingItemId, setEditingItemId] = useState(null);
    const [editQty, setEditQty] = useState(1);

    const summary = Nutrition.summarizeDailyMeals(meals, profile);
    const matchingFoods = Nutrition.searchFoods(searchQuery).slice(0, 12);
    const selectedFood = Nutrition.getFoodById(selectedFoodId);
    const unitOptions = isCustomMode
      ? Nutrition.getUnitOptionsForFood(customCategory)
      : Nutrition.getUnitOptionsForFood(selectedFood || 'grain');

    const handlePickFood = (food) => {
      setIsCustomMode(false);
      setSelectedFoodId(food.id);
      const defUnit = food.defaultUnit || 'serving';
      setSelectedUnit(defUnit);
      setCustomUnitGrams(defUnit === 'g' || defUnit === 'ml' ? 100 : (food.unitMap[defUnit] || 100));
      setQuantity(defUnit === 'g' || defUnit === 'ml' ? 100 : 1);
      setSearchQuery('');
    };

    const handleUnitChange = (unit) => {
      setSelectedUnit(unit);
      if (unit === 'g' || unit === 'ml') {
        setCustomUnitGrams(1);
        setQuantity(100);
      } else {
        const opt = unitOptions.find((o) => o.unit === unit);
        setCustomUnitGrams(opt?.gramsPerUnit || 100);
        setQuantity(1);
      }
    };

    // Voice-to-Text via Web Speech API
    const handleToggleVoice = () => {
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRec) {
        setVoiceStatus('Voice input is not supported in this browser. You can type your meal naturally in the box above!');
        return;
      }

      if (isListening && recognitionRef.current) {
        recognitionRef.current.stop();
        setIsListening(false);
        return;
      }

      try {
        const rec = new SpeechRec();
        rec.lang = 'en-IN';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        recognitionRef.current = rec;
        setIsListening(true);
        setVoiceStatus('Listening... Speak what you ate (e.g., "1 bowl rice, half bowl egg curry and 1 fish fry").');

        rec.onresult = (event) => {
          const transcript = event.results?.[0]?.[0]?.transcript || '';
          setNaturalText((prev) => (prev ? `${prev}, ${transcript}` : transcript));
          setVoiceStatus('Converted speech to text! Review or edit the text below, then click "Convert to Food Items".');
          setIsListening(false);
        };
        rec.onerror = () => {
          setVoiceStatus('Could not hear clearly or microphone access was blocked. You can type your meal below.');
          setIsListening(false);
        };
        rec.onend = () => setIsListening(false);
        rec.start();
      } catch (err) {
        setIsListening(false);
        setVoiceStatus('Microphone unavailable. Please type your meal below.');
      }
    };

    const handleParseNaturalText = () => {
      if (!naturalText.trim()) return;
      const items = Nutrition.parseMealDescription(naturalText, activeStep);
      setParsedDrafts(items);
    };

    const handleConfirmParsedDrafts = () => {
      if (parsedDrafts.length === 0) return;
      onChangeMeals([...meals, ...parsedDrafts]);
      setParsedDrafts([]);
      setNaturalText('');
      setVoiceStatus('');
      onNotify && onNotify(`Added ${parsedDrafts.length} food item(s) to ${activeStep}.`);
    };

    const previewEntry = isCustomMode
      ? {
          mealType: activeStep,
          foodId: null,
          foodName: customFoodName.trim() || 'Custom food',
          customCategory,
          quantity: Number(quantity) || 1,
          unit: selectedUnit,
          gramsPerUnit: selectedUnit === 'g' || selectedUnit === 'ml' ? 1 : Number(customUnitGrams) || 100,
          cookingMethod,
          extras: selectedExtras
        }
      : {
          mealType: activeStep,
          foodId: selectedFoodId,
          quantity: Number(quantity) || 1,
          unit: selectedUnit,
          gramsPerUnit: selectedUnit === 'g' || selectedUnit === 'ml' ? 1 : Number(customUnitGrams) || 100,
          cookingMethod,
          extras: selectedExtras
        };
    const itemPreview = Nutrition.estimateMealItemMacros(previewEntry);

    const handleAddManualItem = () => {
      if (isCustomMode && !customFoodName.trim()) return;
      const newEntry = {
        id: `meal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ...previewEntry
      };
      onChangeMeals([...meals, newEntry]);
      setSelectedExtras([]);
      setCookingMethod('standard');
      if (isCustomMode) {
        setCustomFoodName('');
        setIsCustomMode(false);
      }
      onNotify && onNotify(`Added ${newEntry.foodName || selectedFood?.name} to ${activeStep}.`);
    };

    const handleRemoveItem = (id) => {
      onChangeMeals(meals.filter((m) => m.id !== id));
    };

    const handleSaveEditedQty = (id) => {
      const val = Math.max(0.1, Number(editQty) || 1);
      onChangeMeals(meals.map((m) => (m.id === id ? { ...m, quantity: val } : m)));
      setEditingItemId(null);
    };

    const currentStepIdx = MEAL_STEPS.findIndex((s) => s.id === activeStep);
    const goNextStep = () => {
      if (currentStepIdx < MEAL_STEPS.length - 1) {
        setParsedDrafts([]);
        setNaturalText('');
        setActiveStep(MEAL_STEPS[currentStepIdx + 1].id);
      } else if (onSaveAndProceedToHabits) {
        onSaveAndProceedToHabits();
      }
    };

    const goPrevStep = () => {
      if (currentStepIdx > 0) {
        setActiveStep(MEAL_STEPS[currentStepIdx - 1].id);
      }
    };

    const activeMealItems = activeStep !== 'summary' ? (summary.byMealType[activeStep] || []) : [];
    const activeMealBreakdown = activeStep !== 'summary' ? summary.mealBreakdown[activeStep] : null;
    const isLiquidFood = isCustomMode
      ? ['dairy', 'drink'].includes(customCategory)
      : Boolean(selectedFood?.isLiquid);

    return (
      <div className="bv-card rounded-3xl p-5 sm:p-6 space-y-5">
        {/* Progress Indicator */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold bv-text flex items-center gap-2">
                <Icon name="utensils" size={19} className="text-[#35C6B0]" />
                <span>Food & Smart Nutrition</span>
              </h2>
              <p className="text-xs bv-muted">
                Step {currentStepIdx + 1} of {MEAL_STEPS.length} • Enter what you ate naturally or by item — nutrition calculates automatically.
              </p>
            </div>
            <div className="text-xs font-bold bv-badge-teal px-3 py-1 rounded-full self-start">
              Daily Total: {summary.totalCalories} kcal • {summary.totalProtein}g protein
            </div>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {MEAL_STEPS.map((st) => {
              const active = activeStep === st.id;
              const count = st.id !== 'summary' ? (summary.byMealType[st.id]?.length || 0) : null;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setActiveStep(st.id)}
                  className={`p-2 rounded-xl border text-center transition-all ${
                    active ? 'bg-[#35C6B0] text-[#171B35] border-[#35C6B0] font-bold' : 'bv-btn-secondary text-xs font-semibold'
                  }`}
                >
                  <div className="text-[11px] truncate">{st.stepNum}. {st.label}</div>
                  {count !== null && (
                    <div className={`text-[10px] ${active ? 'text-[#171B35]/80' : 'bv-muted'}`}>
                      {count > 0 ? `${summary.mealTotals[st.id]} kcal` : 'Optional'}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* MEAL ENTRY VIEW (Breakfast / Lunch / Snacks / Dinner) */}
        {activeStep !== 'summary' ? (
          <div className="space-y-5">
            {/* A + B: Natural Language & Voice-to-Text Entry */}
            <div className="bv-card-soft rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold bv-text">
                  Type or speak your {activeStep} in plain English
                </label>
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
                    isListening ? 'bg-rose-500 text-white border-rose-500' : 'bv-btn-secondary'
                  }`}
                >
                  <Icon name={isListening ? 'micOff' : 'mic'} size={14} className={isListening ? 'text-white' : 'text-[#35C6B0]'} />
                  <span>{isListening ? 'Stop Listening' : 'Speak Meal (Voice)'}</span>
                </button>
              </div>

              {voiceStatus && (
                <div className="text-[11px] bv-badge-lavender px-3 py-2 rounded-xl">{voiceStatus}</div>
              )}

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={naturalText}
                  onChange={(e) => setNaturalText(e.target.value)}
                  placeholder='e.g., "1 bowl rice, half bowl egg curry, 1 piece fish fry"'
                  className="flex-1 px-3.5 py-2.5 rounded-xl bv-input text-sm"
                />
                <button
                  type="button"
                  onClick={handleParseNaturalText}
                  className="px-4 py-2.5 rounded-xl bv-btn-secondary text-xs font-bold shrink-0"
                >
                  Convert to Food Items
                </button>
              </div>

              {/* Review converted items before saving */}
              {parsedDrafts.length > 0 && (
                <div className="bv-card rounded-xl p-3 space-y-2 border-[#35C6B0]">
                  <div className="text-xs font-bold bv-text">
                    Review converted items before adding to {activeStep}:
                  </div>
                  <div className="space-y-1.5">
                    {parsedDrafts.map((d, idx) => {
                      const est = Nutrition.estimateMealItemMacros(d);
                      return (
                        <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 text-xs bv-card-soft rounded-lg px-3 py-2">
                          <span className="font-semibold">
                            {d.quantity} {d.unit} {est.name} ({est.totalGrams}{est.isLiquid ? 'ml' : 'g'}) — ~{est.calories} kcal, {est.protein}g protein
                            {est.isEstimatedCustom && <span className="ml-1 text-[10px] bv-muted">(custom estimate)</span>}
                          </span>
                          <button
                            type="button"
                            onClick={() => setParsedDrafts(parsedDrafts.filter((_, i) => i !== idx))}
                            className="text-rose-500 font-bold text-xs"
                          >
                            Remove
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleConfirmParsedDrafts}
                      className="px-4 py-2 rounded-xl bv-btn-primary text-xs"
                    >
                      Confirm & Add to {activeStep}
                    </button>
                    <button
                      type="button"
                      onClick={() => setParsedDrafts([])}
                      className="px-3 py-2 rounded-xl bv-btn-secondary text-xs font-semibold"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* C: Manual Search / Custom Food + Food-Specific Quantity/Grams/ml */}
            <div className="bv-card-soft rounded-2xl p-4 space-y-4">
              <div>
                <label className="block text-xs font-bold bv-text mb-1.5">
                  Or pick / enter a food item & exact portion
                </label>
                <div className="relative">
                  <Icon name="search" size={15} className="bv-muted absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search any food (rice, egg curry, fish fry, mango juice, chapati, dal...) or add custom"
                    className="w-full pl-9 pr-4 py-2 rounded-xl bv-input text-sm"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {(searchQuery.trim()
                    ? matchingFoods
                    : POPULAR_FOOD_IDS.map((id) => Nutrition.getFoodById(id)).filter(Boolean)
                  ).map((food) => {
                    const active = !isCustomMode && selectedFoodId === food.id;
                    return (
                      <button
                        key={food.id}
                        type="button"
                        onClick={() => handlePickFood(food)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                          active ? 'bg-[#35C6B0] text-[#171B35] border-[#35C6B0]' : 'bv-btn-secondary'
                        }`}
                      >
                        {food.name}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomMode(true);
                      setCustomFoodName(searchQuery.trim());
                      const opts = Nutrition.getUnitOptionsForFood(customCategory);
                      setSelectedUnit(opts[0].unit);
                      setCustomUnitGrams(opts[0].gramsPerUnit);
                      setQuantity(1);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
                      isCustomMode ? 'bg-[#A99AEF] text-[#171B35] border-[#A99AEF]' : 'bv-badge-lavender'
                    }`}
                  >
                    + Enter Any Custom Food
                  </button>
                </div>
              </div>

              {isCustomMode && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bv-card">
                  <div>
                    <label className="block text-xs font-semibold bv-text mb-1">Food Name *</label>
                    <input
                      type="text"
                      value={customFoodName}
                      onChange={(e) => setCustomFoodName(e.target.value)}
                      placeholder="e.g., Prawn Roast, Ragi Malt, Methi Thepla"
                      className="w-full px-3 py-2 rounded-lg bv-input text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold bv-text mb-1">Closest Food Group</label>
                    <select
                      value={customCategory}
                      onChange={(e) => {
                        const cat = e.target.value;
                        setCustomCategory(cat);
                        const opts = Nutrition.getUnitOptionsForFood(cat);
                        setSelectedUnit(opts[0].unit);
                        setCustomUnitGrams(opts[0].gramsPerUnit);
                      }}
                      className="w-full px-3 py-2 rounded-lg bv-input text-sm"
                    >
                      {Object.entries(Nutrition.CUSTOM_CATEGORY_DEFAULTS).map(([k, v]) => (
                        <option key={k} value={k}>{v.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Quantity, Unit (bowl/glass/piece/plate/g/ml), and Gram/ml Presets */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                <div>
                  <label className="block text-xs font-semibold bv-muted mb-1">Unit (food-specific weights)</label>
                  <select
                    value={selectedUnit}
                    onChange={(e) => handleUnitChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bv-input text-xs font-semibold"
                  >
                    {unitOptions.map((o) => (
                      <option key={o.unit} value={o.unit}>{o.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold bv-muted mb-1">
                    Quantity (decimals allowed, e.g. 0.5)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step="any"
                      min="0.1"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-20 px-2.5 py-2 rounded-xl bv-input text-sm font-bold text-center"
                    />
                    {(selectedUnit === 'g' || selectedUnit === 'ml'
                      ? [50, 100, 150, 200, 250]
                      : [0.5, 1, 2]
                    ).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setQuantity(preset)}
                        className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border ${
                          Number(quantity) === preset ? 'bg-[#35C6B0] text-[#171B35] border-[#35C6B0]' : 'bv-btn-secondary'
                        }`}
                      >
                        {preset === 0.5 ? 'Half' : selectedUnit === 'g' || selectedUnit === 'ml' ? `${preset}${selectedUnit}` : preset}
                      </button>
                    ))}
                  </div>
                </div>

                {selectedUnit !== 'g' && selectedUnit !== 'ml' && (
                  <div>
                    <label className="block text-xs font-semibold bv-muted mb-1">
                      1 {selectedUnit} = ({isLiquidFood ? 'ml' : 'g'}, editable)
                    </label>
                    <input
                      type="number"
                      min="5"
                      max="1000"
                      value={customUnitGrams}
                      onChange={(e) => setCustomUnitGrams(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bv-input text-xs font-semibold"
                    />
                  </div>
                )}
              </div>

              {/* Optional Cooking Method & Extras */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowCookingOptions(!showCookingOptions)}
                  className="text-xs font-semibold text-[#0F8B79] dark:text-[#35C6B0] flex items-center gap-1"
                >
                  <Icon name={showCookingOptions ? 'chevronUp' : 'chevronDown'} size={14} />
                  <span>Optional: Cooking style or extras (ghee, chutney, fried...)</span>
                </button>
                {showCookingOptions && (
                  <div className="mt-2.5 p-3 rounded-xl bv-card space-y-2.5 text-xs">
                    <select
                      value={cookingMethod}
                      onChange={(e) => setCookingMethod(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bv-input"
                    >
                      {Nutrition.COOKING_METHODS.map((m) => (
                        <option key={m.id} value={m.id}>{m.label} — {m.note}</option>
                      ))}
                    </select>
                    <div className="flex flex-wrap gap-1.5">
                      {Nutrition.EXTRA_INGREDIENTS.map((ext) => {
                        const active = selectedExtras.includes(ext.id);
                        return (
                          <button
                            key={ext.id}
                            type="button"
                            onClick={() =>
                              setSelectedExtras((prev) =>
                                prev.includes(ext.id) ? prev.filter((x) => x !== ext.id) : [...prev, ext.id]
                              )
                            }
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                              active ? 'bg-[#35C6B0] text-[#171B35] border-[#35C6B0]' : 'bv-btn-secondary'
                            }`}
                          >
                            {active ? '✓ ' : '+ '}{ext.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Live Item Preview & Add */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[var(--bv-border)]">
                <div className="text-xs bv-muted">
                  <strong className="bv-text">{itemPreview.name}</strong> ({itemPreview.totalGrams}{itemPreview.isLiquid ? 'ml' : 'g'}):{' '}
                  ~{itemPreview.calories} kcal • {itemPreview.protein}g P • {itemPreview.carbs}g C • {itemPreview.fats}g F • {itemPreview.fiber}g fibre
                </div>
                <button
                  type="button"
                  onClick={handleAddManualItem}
                  className="px-4 py-2.5 rounded-xl bv-btn-primary text-xs flex items-center justify-center gap-1.5 shrink-0"
                >
                  <Icon name="plus" size={14} />
                  <span>Add to {activeStep}</span>
                </button>
              </div>
            </div>

            {/* Active Meal Logged Items + Meal Subtotal */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold bv-text">
                <span className="capitalize">{activeStep} Items ({activeMealItems.length})</span>
                {activeMealItems.length > 0 && activeMealBreakdown && (
                  <span className="text-[#0F8B79] dark:text-[#35C6B0]">
                    Meal Total: {activeMealBreakdown.calories} kcal • {Math.round(activeMealBreakdown.protein)}g P • {Math.round(activeMealBreakdown.carbs)}g C • {Math.round(activeMealBreakdown.fats)}g F
                  </span>
                )}
              </div>

              {activeMealItems.length === 0 ? (
                <p className="text-xs bv-muted py-2">Nothing added for {activeStep} yet — add items above or skip to the next step.</p>
              ) : (
                <div className="space-y-2">
                  {activeMealItems.map((item) => {
                    const m = item.estimated;
                    const isEditing = editingItemId === item.id;
                    return (
                      <div key={item.id} className="bv-card-soft rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div>
                          <div className="font-bold bv-text">
                            {item.quantity} {item.unit} {m.name}{' '}
                            <span className="font-normal bv-muted">({m.totalGrams}{m.isLiquid ? 'ml' : 'g'})</span>
                          </div>
                          <div className="text-[11px] bv-muted mt-0.5">
                            {m.calories} kcal • Protein {m.protein}g • Carbs {m.carbs}g • Fat {m.fats}g • Fibre {m.fiber}g
                            {m.hasMicronutrients
                              ? ` • Ca ${m.calcium}mg, Iron ${m.iron}mg, Vit C ${m.vitC}mg`
                              : ' • Estimated macros (micronutrients unavailable for custom item)'}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {isEditing ? (
                            <>
                              <input
                                type="number"
                                step="any"
                                min="0.1"
                                value={editQty}
                                onChange={(e) => setEditQty(e.target.value)}
                                className="w-16 px-2 py-1 rounded-lg bv-input text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveEditedQty(item.id)}
                                className="px-2.5 py-1 rounded-lg bv-btn-primary text-[11px]"
                              >
                                Save
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingItemId(item.id);
                                setEditQty(item.quantity);
                              }}
                              className="px-2.5 py-1 rounded-lg bv-btn-secondary text-[11px] font-semibold"
                            >
                              Edit Qty
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg"
                            title="Remove item"
                          >
                            <Icon name="trash2" size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* STEP 5: COMPLETE DAILY NUTRITION SUMMARY & AUTO DIETARY ANALYSIS */
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { label: 'Calories', val: summary.totalCalories, target: summary.targets.calories, unit: 'kcal', bar: 'bg-[#35C6B0]' },
                { label: 'Protein', val: summary.totalProtein, target: summary.targets.protein, unit: 'g', bar: 'bg-[#A99AEF]' },
                { label: 'Carbs', val: summary.totalCarbs, target: summary.targets.carbs, unit: 'g', bar: 'bg-[#F2B880]' },
                { label: 'Fats', val: summary.totalFats, target: summary.targets.fats, unit: 'g', bar: 'bg-sky-500' },
                { label: 'Fibre', val: summary.totalFiber, target: summary.targets.fiber, unit: 'g', bar: 'bg-emerald-500' }
              ].map((m) => {
                const pct = Math.min(100, Math.round((m.val / Math.max(1, m.target)) * 100));
                return (
                  <div key={m.label} className="bv-card-soft rounded-2xl p-3">
                    <div className="text-[11px] bv-muted font-semibold">{m.label}</div>
                    <div className="text-lg font-extrabold bv-text mt-0.5">
                      {m.val} <span className="text-xs font-normal bv-muted">{m.unit}</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[var(--bv-border)] mt-2 overflow-hidden">
                      <div className={`h-full rounded-full ${m.bar}`} style={{ width: `${pct}%` }} />
                    </div>
                    <div className="text-[10px] bv-muted mt-1">Guide: ~{m.target} {m.unit}</div>
                  </div>
                );
              })}
            </div>

            {/* Per-Meal Breakdown */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {Nutrition.MEAL_TYPES.map((mt) => {
                const b = summary.mealBreakdown[mt.id];
                return (
                  <button
                    key={mt.id}
                    type="button"
                    onClick={() => setActiveStep(mt.id)}
                    className="bv-card-soft rounded-xl p-3 text-left hover:border-[#35C6B0]"
                  >
                    <div className="font-bold bv-text">{mt.label}</div>
                    <div className="text-sm font-extrabold text-[#0F8B79] dark:text-[#35C6B0] mt-0.5">
                      {b.calories} kcal
                    </div>
                    <div className="text-[11px] bv-muted">
                      P {Math.round(b.protein)}g • C {Math.round(b.carbs)}g • F {Math.round(b.fats)}g
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Vitamins, Minerals & Additional Nutrients (Honest Estimates) */}
            <div className="bv-card-soft rounded-2xl p-4 space-y-2 text-xs">
              <div className="font-bold bv-text">Estimated Vitamins, Minerals & Other Nutrients</div>
              <div className="flex flex-wrap gap-4 bv-muted">
                <span>Calcium: <strong className="bv-text">{summary.micronutrients.calcium} mg</strong></span>
                <span>Iron: <strong className="bv-text">{summary.micronutrients.iron} mg</strong></span>
                <span>Potassium: <strong className="bv-text">{summary.micronutrients.potassium} mg</strong></span>
                <span>Vitamin C: <strong className="bv-text">{summary.micronutrients.vitC} mg</strong></span>
                <span>Sugar: <strong className="bv-text">{summary.totalSugar} g</strong></span>
                <span>Saturated Fat: <strong className="bv-text">{summary.totalSatFat} g</strong></span>
                <span>Sodium: <strong className="bv-text">{summary.totalSodium} mg</strong></span>
              </div>
              <p className="text-[11px] bv-muted">
                * Values are estimated from standard food composition tables.
                {summary.micronutrients.incompleteCount > 0 &&
                  ` (${summary.micronutrients.incompleteCount} custom food item(s) did not include exact vitamin/mineral data, so totals are partial.)`}
              </p>
            </div>

            {/* Automatic Dietary Balance Analysis */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold bv-text">Automatic Dietary Balance Check</span>
                <span className="text-xs font-bold bv-badge-teal px-2.5 py-0.5 rounded-full">
                  {summary.summaryLabel}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {summary.analysisPoints.map((pt, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl p-3 text-xs ${
                      pt.type === 'good' ? 'bv-badge-teal' : pt.type === 'excessive' ? 'bv-badge-peach' : 'bv-badge-lavender'
                    }`}
                  >
                    <div className="font-bold">{pt.label}</div>
                    <div className="mt-0.5 opacity-90">{pt.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step Navigation Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--bv-border)]">
          <button
            type="button"
            disabled={currentStepIdx === 0}
            onClick={goPrevStep}
            className="px-4 py-2 rounded-xl bv-btn-secondary text-xs font-semibold disabled:opacity-40 flex items-center gap-1.5"
          >
            <Icon name="arrowLeft" size={14} />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2">
            {activeStep !== 'summary' && (
              <button
                type="button"
                onClick={goNextStep}
                className="px-4 py-2 rounded-xl bv-btn-secondary text-xs font-semibold"
              >
                Skip to Next →
              </button>
            )}
            <button
              type="button"
              onClick={goNextStep}
              className="px-5 py-2.5 rounded-xl bv-btn-primary text-xs flex items-center gap-1.5"
            >
              <span>
                {activeStep === 'summary'
                  ? 'Continue to Water, Sleep & Movement'
                  : `Save & Go to ${MEAL_STEPS[currentStepIdx + 1].label}`}
              </span>
              <Icon name="arrowRight" size={14} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return { SmartNutritionCard };
})();
