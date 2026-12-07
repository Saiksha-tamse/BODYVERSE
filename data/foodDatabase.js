/**
 * BODYVERSE - Smart Indian & Everyday Food Nutrition Database
 * Automatically estimates Calories, Protein, Carbohydrates, Fats, and Fiber
 * from real meals without requiring manual macro entry.
 */

window.BodyverseFoodDB = (function () {
  const FOODS = [
    // South Indian & Breakfast Staples
    { id: 'idli', name: 'Idli', unit: 'piece', category: 'Breakfast', calories: 58, protein: 2.0, carbs: 11.5, fats: 0.4, fiber: 0.8, tags: ['light', 'grain'] },
    { id: 'plain-dosa', name: 'Plain Dosa', unit: 'piece', category: 'Breakfast', calories: 135, protein: 3.5, carbs: 23.0, fats: 3.2, fiber: 1.2, tags: ['grain'] },
    { id: 'masala-dosa', name: 'Masala Dosa', unit: 'piece', category: 'Breakfast', calories: 265, protein: 5.5, carbs: 40.0, fats: 9.0, fiber: 2.8, tags: ['grain'] },
    { id: 'medu-vada', name: 'Medu Vada', unit: 'piece', category: 'Breakfast', calories: 145, protein: 3.8, carbs: 15.0, fats: 7.8, fiber: 1.4, tags: ['fried'] },
    { id: 'upma', name: 'Upma (Semolina)', unit: 'bowl', category: 'Breakfast', calories: 210, protein: 5.0, carbs: 34.0, fats: 6.0, fiber: 2.2, tags: ['grain'] },
    { id: 'poha', name: 'Poha (Flattened Rice)', unit: 'bowl', category: 'Breakfast', calories: 195, protein: 4.0, carbs: 35.0, fats: 4.5, fiber: 2.0, tags: ['grain'] },
    { id: 'oats', name: 'Oats Porridge / Bowl', unit: 'bowl', category: 'Breakfast', calories: 185, protein: 6.5, carbs: 30.0, fats: 3.8, fiber: 4.2, tags: ['grain', 'fiber'] },
    { id: 'paratha', name: 'Paratha (Plain / Aloo)', unit: 'piece', category: 'Bread & Rice', calories: 225, protein: 5.0, carbs: 32.0, fats: 8.5, fiber: 2.5, tags: ['grain'] },
    { id: 'toast', name: 'Whole Wheat Toast', unit: 'slice', category: 'Breakfast', calories: 75, protein: 3.0, carbs: 13.5, fats: 1.0, fiber: 1.8, tags: ['grain'] },

    // Breads & Rice
    { id: 'chapati', name: 'Chapati / Roti (Whole Wheat)', unit: 'piece', category: 'Bread & Rice', calories: 104, protein: 3.2, carbs: 19.5, fats: 1.5, fiber: 2.2, tags: ['grain'] },
    { id: 'rice', name: 'Steamed White Rice', unit: 'bowl', category: 'Bread & Rice', calories: 195, protein: 4.0, carbs: 42.0, fats: 0.5, fiber: 0.8, tags: ['grain'] },
    { id: 'brown-rice', name: 'Brown Rice', unit: 'bowl', category: 'Bread & Rice', calories: 180, protein: 4.5, carbs: 37.0, fats: 1.5, fiber: 3.0, tags: ['grain', 'fiber'] },
    { id: 'khichdi', name: 'Dal Khichdi', unit: 'bowl', category: 'Bread & Rice', calories: 230, protein: 8.0, carbs: 38.0, fats: 4.5, fiber: 3.5, tags: ['grain', 'protein', 'balanced'] },
    { id: 'veg-biryani', name: 'Veg Biryani / Pulao', unit: 'plate', category: 'Bread & Rice', calories: 340, protein: 7.5, carbs: 54.0, fats: 10.5, fiber: 3.2, tags: ['grain'] },
    { id: 'chicken-biryani', name: 'Chicken Biryani', unit: 'plate', category: 'Bread & Rice', calories: 450, protein: 22.0, carbs: 52.0, fats: 16.0, fiber: 2.0, tags: ['grain', 'protein'] },

    // Lentils, Curries & Vegetables
    { id: 'dal', name: 'Dal (Toor / Moong / Masoor)', unit: 'bowl', category: 'Dal & Curries', calories: 145, protein: 8.2, carbs: 21.0, fats: 3.0, fiber: 4.5, tags: ['protein', 'fiber'] },
    { id: 'sambar', name: 'Sambar (Lentil & Veg Stew)', unit: 'bowl', category: 'Dal & Curries', calories: 120, protein: 5.2, carbs: 18.0, fats: 2.8, fiber: 3.8, tags: ['protein', 'veg', 'fiber'] },
    { id: 'rasam', name: 'Rasam', unit: 'bowl', category: 'Dal & Curries', calories: 55, protein: 1.8, carbs: 9.0, fats: 1.2, fiber: 1.2, tags: ['light'] },
    { id: 'rajma', name: 'Rajma (Kidney Bean Curry)', unit: 'bowl', category: 'Dal & Curries', calories: 185, protein: 9.5, carbs: 27.0, fats: 4.2, fiber: 6.2, tags: ['protein', 'fiber'] },
    { id: 'chole', name: 'Chole (Chickpea Curry)', unit: 'bowl', category: 'Dal & Curries', calories: 210, protein: 9.0, carbs: 30.0, fats: 5.5, fiber: 5.8, tags: ['protein', 'fiber'] },
    { id: 'sabzi', name: 'Mixed Vegetables (Sabzi)', unit: 'bowl', category: 'Vegetables', calories: 115, protein: 3.2, carbs: 14.0, fats: 4.8, fiber: 4.2, tags: ['veg', 'fiber'] },
    { id: 'palak', name: 'Leafy Greens (Palak / Spinach)', unit: 'bowl', category: 'Vegetables', calories: 90, protein: 4.0, carbs: 8.0, fats: 4.2, fiber: 3.8, tags: ['veg', 'fiber'] },
    { id: 'salad', name: 'Fresh Vegetable Salad', unit: 'bowl', category: 'Vegetables', calories: 55, protein: 1.8, carbs: 10.0, fats: 0.6, fiber: 3.5, tags: ['veg', 'fiber'] },
    { id: 'sprouts', name: 'Moong Sprouts Bowl', unit: 'bowl', category: 'Protein & Dairy', calories: 110, protein: 7.5, carbs: 17.0, fats: 0.8, fiber: 4.5, tags: ['protein', 'fiber', 'veg'] },

    // Protein & Dairy
    { id: 'paneer-curry', name: 'Paneer Curry (Palak / Matar)', unit: 'bowl', category: 'Protein & Dairy', calories: 265, protein: 14.0, carbs: 10.0, fats: 18.5, fiber: 2.0, tags: ['protein'] },
    { id: 'paneer-bhurji', name: 'Paneer Bhurji / Grilled Paneer', unit: 'bowl', category: 'Protein & Dairy', calories: 240, protein: 15.5, carbs: 6.0, fats: 17.0, fiber: 1.0, tags: ['protein'] },
    { id: 'egg-boiled', name: 'Boiled Egg', unit: 'piece', category: 'Protein & Dairy', calories: 74, protein: 6.3, carbs: 0.6, fats: 5.0, fiber: 0, tags: ['protein'] },
    { id: 'omelette', name: 'Egg Omelette (2 Eggs + Veggies)', unit: 'serving', category: 'Protein & Dairy', calories: 185, protein: 13.0, carbs: 3.0, fats: 13.5, fiber: 0.8, tags: ['protein'] },
    { id: 'chicken-grilled', name: 'Grilled / Roasted Chicken', unit: 'serving (120g)', category: 'Protein & Dairy', calories: 198, protein: 31.0, carbs: 1.0, fats: 7.0, fiber: 0, tags: ['protein'] },
    { id: 'chicken-curry', name: 'Home-Style Chicken Curry', unit: 'bowl', category: 'Protein & Dairy', calories: 255, protein: 24.0, carbs: 7.0, fats: 14.0, fiber: 1.2, tags: ['protein'] },
    { id: 'fish-grilled', name: 'Grilled / Steamed Fish', unit: 'serving (120g)', category: 'Protein & Dairy', calories: 175, protein: 26.0, carbs: 0.5, fats: 7.5, fiber: 0, tags: ['protein'] },
    { id: 'fish-curry', name: 'Fish Curry', unit: 'bowl', category: 'Protein & Dairy', calories: 220, protein: 21.0, carbs: 6.0, fats: 12.0, fiber: 1.0, tags: ['protein'] },
    { id: 'curd', name: 'Curd / Plain Yogurt (Dahi)', unit: 'bowl', category: 'Protein & Dairy', calories: 98, protein: 5.5, carbs: 7.0, fats: 5.0, fiber: 0, tags: ['protein', 'dairy'] },
    { id: 'buttermilk', name: 'Buttermilk (Chaas)', unit: 'glass', category: 'Protein & Dairy', calories: 48, protein: 2.5, carbs: 4.5, fats: 2.0, fiber: 0, tags: ['light', 'dairy'] },
    { id: 'milk', name: 'Milk (1 Glass / 250 ml)', unit: 'glass', category: 'Protein & Dairy', calories: 150, protein: 8.0, carbs: 12.0, fats: 7.5, fiber: 0, tags: ['protein', 'dairy'] },

    // Fruits, Nuts & Snacks
    { id: 'banana', name: 'Banana', unit: 'piece', category: 'Fruits & Nuts', calories: 105, protein: 1.3, carbs: 27.0, fats: 0.4, fiber: 3.1, tags: ['fruit', 'fiber'] },
    { id: 'apple', name: 'Apple', unit: 'piece', category: 'Fruits & Nuts', calories: 95, protein: 0.5, carbs: 25.0, fats: 0.3, fiber: 4.4, tags: ['fruit', 'fiber'] },
    { id: 'fruit-bowl', name: 'Mixed Seasonal Fruit Bowl', unit: 'bowl', category: 'Fruits & Nuts', calories: 115, protein: 1.6, carbs: 28.0, fats: 0.5, fiber: 4.0, tags: ['fruit', 'fiber'] },
    { id: 'nuts', name: 'Mixed Nuts (Almonds / Walnuts)', unit: 'handful (25g)', category: 'Fruits & Nuts', calories: 155, protein: 5.2, carbs: 4.5, fats: 13.5, fiber: 2.5, tags: ['protein', 'healthy-fat'] },
    { id: 'peanuts', name: 'Roasted Peanuts', unit: 'handful (30g)', category: 'Fruits & Nuts', calories: 170, protein: 7.5, carbs: 5.5, fats: 14.0, fiber: 2.4, tags: ['protein', 'healthy-fat'] },
    { id: 'chai', name: 'Tea / Coffee with Milk', unit: 'cup', category: 'Drinks & Snacks', calories: 72, protein: 2.0, carbs: 9.0, fats: 2.5, fiber: 0, tags: ['drink'] },
    { id: 'black-coffee', name: 'Black Coffee / Green Tea', unit: 'cup', category: 'Drinks & Snacks', calories: 5, protein: 0.2, carbs: 0.5, fats: 0, fiber: 0, tags: ['drink'] },
    { id: 'samosa', name: 'Samosa / Fried Snack', unit: 'piece', category: 'Drinks & Snacks', calories: 250, protein: 4.5, carbs: 30.0, fats: 13.0, fiber: 2.0, tags: ['fried'] },
    { id: 'biscuits', name: 'Tea Biscuits / Cookies', unit: 'serving (3 pcs)', category: 'Drinks & Snacks', calories: 140, protein: 2.0, carbs: 21.0, fats: 5.5, fiber: 0.6, tags: ['processed'] }
  ];

  const COOKING_METHODS = [
    { id: 'standard', label: 'Regular Home-Style', calMult: 1.0, fatMult: 1.0 },
    { id: 'steamed', label: 'Steamed / Boiled (No added oil)', calMult: 0.9, fatMult: 0.7 },
    { id: 'grilled', label: 'Grilled / Roasted (Light oil)', calMult: 0.95, fatMult: 0.85 },
    { id: 'rich', label: 'Extra Ghee / Butter / Cream', calMult: 1.22, fatMult: 1.45 },
    { id: 'fried', label: 'Deep Fried / Restaurant Gravy', calMult: 1.32, fatMult: 1.65 }
  ];

  const QUICK_MEAL_PRESETS = [
    {
      label: 'South Indian Breakfast (3 Idli + Sambar)',
      mealType: 'Breakfast',
      items: [
        { foodId: 'idli', quantity: 3, cookingMethod: 'steamed' },
        { foodId: 'sambar', quantity: 1, cookingMethod: 'standard' }
      ]
    },
    {
      label: 'Protein Breakfast (2 Boiled Eggs + 2 Toast + Milk)',
      mealType: 'Breakfast',
      items: [
        { foodId: 'egg-boiled', quantity: 2, cookingMethod: 'steamed' },
        { foodId: 'toast', quantity: 2, cookingMethod: 'standard' },
        { foodId: 'milk', quantity: 1, cookingMethod: 'standard' }
      ]
    },
    {
      label: 'Classic Indian Lunch (2 Chapati + Dal + Sabzi + Curd)',
      mealType: 'Lunch',
      items: [
        { foodId: 'chapati', quantity: 2, cookingMethod: 'standard' },
        { foodId: 'dal', quantity: 1, cookingMethod: 'standard' },
        { foodId: 'sabzi', quantity: 1, cookingMethod: 'standard' },
        { foodId: 'curd', quantity: 1, cookingMethod: 'standard' }
      ]
    },
    {
      label: 'Evening Healthy Snack (Fruit Bowl + Mixed Nuts)',
      mealType: 'Snacks',
      items: [
        { foodId: 'fruit-bowl', quantity: 1, cookingMethod: 'steamed' },
        { foodId: 'nuts', quantity: 1, cookingMethod: 'grilled' }
      ]
    },
    {
      label: 'Balanced Dinner (Rice + Grilled Fish/Chicken + Salad)',
      mealType: 'Dinner',
      items: [
        { foodId: 'rice', quantity: 1, cookingMethod: 'steamed' },
        { foodId: 'fish-grilled', quantity: 1, cookingMethod: 'grilled' },
        { foodId: 'salad', quantity: 1, cookingMethod: 'steamed' }
      ]
    }
  ];

  function findFoodById(id) {
    return FOODS.find((f) => f.id === id) || null;
  }

  /**
   * Matches free-text food names against known foods or provides a fair educational estimate.
   */
  function estimateCustomFood(nameText) {
    const q = (nameText || '').toLowerCase();
    const matched = FOODS.find((f) => q.includes(f.id.replace('-', ' ')) || q.includes(f.name.toLowerCase().split(' ')[0]));
    if (matched) return { ...matched, customName: nameText };

    if (q.includes('chicken') || q.includes('fish') || q.includes('paneer') || q.includes('egg') || q.includes('tofu')) {
      return { id: 'custom', name: nameText, unit: 'serving', category: 'Custom', calories: 210, protein: 18.0, carbs: 8.0, fats: 11.0, fiber: 1.0, tags: ['protein'] };
    }
    if (q.includes('salad') || q.includes('veg') || q.includes('soup')) {
      return { id: 'custom', name: nameText, unit: 'bowl', category: 'Custom', calories: 95, protein: 3.0, carbs: 13.0, fats: 3.0, fiber: 3.8, tags: ['veg', 'fiber'] };
    }
    if (q.includes('fruit') || q.includes('mango') || q.includes('orange') || q.includes('papaya')) {
      return { id: 'custom', name: nameText, unit: 'bowl', category: 'Custom', calories: 100, protein: 1.2, carbs: 24.0, fats: 0.4, fiber: 3.2, tags: ['fruit', 'fiber'] };
    }
    if (q.includes('fried') || q.includes('pizza') || q.includes('burger') || q.includes('pakora') || q.includes('cake')) {
      return { id: 'custom', name: nameText, unit: 'serving', category: 'Custom', calories: 290, protein: 7.0, carbs: 34.0, fats: 14.0, fiber: 1.5, tags: ['processed'] };
    }
    return { id: 'custom', name: nameText, unit: 'serving', category: 'Custom', calories: 170, protein: 5.0, carbs: 25.0, fats: 5.0, fiber: 2.0, tags: ['general'] };
  }

  function estimateFoodItem(entry) {
    const base = entry.foodId && entry.foodId !== 'custom'
      ? findFoodById(entry.foodId)
      : estimateCustomFood(entry.customName || 'Meal item');
    const safeBase = base || FOODS[0];
    const qty = Math.max(0.25, Number(entry.quantity || 1));
    const method = COOKING_METHODS.find((m) => m.id === entry.cookingMethod) || COOKING_METHODS[0];

    const calories = Math.round(safeBase.calories * qty * method.calMult);
    const protein = Number((safeBase.protein * qty).toFixed(1));
    const carbs = Number((safeBase.carbs * qty).toFixed(1));
    const fats = Number((safeBase.fats * qty * method.fatMult).toFixed(1));
    const fiber = Number(((safeBase.fiber || 0) * qty).toFixed(1));

    return {
      ...entry,
      displayName: entry.customName || safeBase.name,
      unit: safeBase.unit,
      tags: safeBase.tags || [],
      calories,
      protein,
      carbs,
      fats,
      fiber
    };
  }

  function calculateMealTotals(meals, profile) {
    const list = Array.isArray(meals) ? meals : [];
    const enriched = list.map(estimateFoodItem);

    const totals = enriched.reduce(
      (acc, item) => {
        acc.calories += item.calories;
        acc.protein += item.protein;
        acc.carbs += item.carbs;
        acc.fats += item.fats;
        acc.fiber += item.fiber;
        if (item.tags.includes('veg') || item.tags.includes('fruit')) acc.plantServings += 1;
        if (item.tags.includes('fried') || item.tags.includes('processed') || item.cookingMethod === 'fried') acc.heavyItems += 1;
        return acc;
      },
      { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0, plantServings: 0, heavyItems: 0 }
    );

    totals.protein = Math.round(totals.protein);
    totals.carbs = Math.round(totals.carbs);
    totals.fats = Math.round(totals.fats);
    totals.fiber = Math.round(totals.fiber);

    const weightKg = (profile && profile.weightKg) || 70;
    const proteinTarget = Math.max(50, Math.round(weightKg * 0.95));
    const distinctMealTypes = new Set(enriched.map((i) => i.mealType)).size;

    let balanceStatus = 'Balanced';
    let foodQuality = 'Good';
    let nutritionSummary = '';

    if (enriched.length === 0) {
      balanceStatus = 'Not Logged Yet';
      foodQuality = 'Fair';
      nutritionSummary = 'Add the foods you ate today to automatically calculate your calories, protein, carbs, and fats.';
    } else if (totals.heavyItems >= 2 && totals.plantServings === 0) {
      balanceStatus = 'Unbalanced';
      foodQuality = 'Fair';
      nutritionSummary = 'Today leans toward heavier or fried foods with low vegetables/fruits. Adding dal, veggies, or fruit can smooth energy levels.';
    } else if (totals.protein < proteinTarget * 0.72) {
      balanceStatus = 'Moderately Balanced';
      foodQuality = totals.plantServings >= 2 ? 'Good' : 'Fair';
      nutritionSummary = `Estimated ${totals.protein}g protein is a bit below your ~${proteinTarget}g daily reference. Adding dal, curd, paneer, eggs, or fish helps muscle recovery.`;
    } else if (totals.plantServings >= 2 && totals.fiber >= 15 && totals.heavyItems <= 1) {
      balanceStatus = 'Balanced';
      foodQuality = distinctMealTypes >= 3 ? 'Excellent' : 'Good';
      nutritionSummary = `Well-rounded meals today (~${totals.protein}g protein, ${totals.carbs}g carbs, ${totals.fiber}g fiber) supporting steady energy and digestion.`;
    } else {
      balanceStatus = 'Moderately Balanced';
      foodQuality = 'Good';
      nutritionSummary = `Your meals provide ~${totals.calories} kcal with ${totals.protein}g protein and ${totals.carbs}g carbs. Adding another serving of vegetables or fruit boosts fiber.`;
    }

    return {
      items: enriched,
      ...totals,
      proteinTarget,
      distinctMealTypes,
      balanceStatus,
      foodQuality,
      nutritionSummary
    };
  }

  return {
    FOODS,
    COOKING_METHODS,
    QUICK_MEAL_PRESETS,
    findFoodById,
    estimateFoodItem,
    calculateMealTotals
  };
})();
