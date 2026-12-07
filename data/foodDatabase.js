/**
 * BODYVERSE - Flexible Food Composition Database, Natural Language/Voice Parser,
 * Food-Specific Portion Converter, Micro/Macro Calculator & Food Alternative Finder.
 *
 * Nutritional values are stored per 100g (or 100ml for liquids) from standard
 * ICMR-NIN / USDA reference ranges, with food-specific natural portion weights.
 * Custom/unlisted foods never invent exact vitamin/mineral numbers.
 */

window.BodyverseNutrition = (function () {
  const MEAL_TYPES = [
    { id: 'breakfast', label: 'Breakfast', hint: 'Morning meal' },
    { id: 'lunch', label: 'Lunch', hint: 'Midday meal' },
    { id: 'snacks', label: 'Snacks', hint: 'Light bites or tea-time' },
    { id: 'dinner', label: 'Dinner', hint: 'Evening meal' }
  ];

  const COOKING_METHODS = [
    { id: 'standard', label: 'Regular / Home-style', calMult: 1.0, fatAddPer100g: 0, note: 'Standard preparation' },
    { id: 'steamed', label: 'Steamed or Boiled', calMult: 0.94, fatAddPer100g: -0.5, note: 'Minimal added oil' },
    { id: 'grilled', label: 'Grilled, Baked or Roasted', calMult: 1.0, fatAddPer100g: 0.4, note: 'Light oil' },
    { id: 'sauteed', label: 'Stir-fried / Tadka', calMult: 1.1, fatAddPer100g: 2.5, note: 'Adds cooking oil' },
    { id: 'creamy', label: 'Rich Gravy (Butter / Cream)', calMult: 1.25, fatAddPer100g: 5.5, note: 'Higher saturated fat' },
    { id: 'deep_fried', label: 'Deep-fried', calMult: 1.36, fatAddPer100g: 8.5, note: 'Higher oil absorption' }
  ];

  const EXTRA_INGREDIENTS = [
    { id: 'ghee', label: 'Ghee / Butter (1 tsp)', calories: 45, protein: 0, carbs: 0, fats: 5.0, satFat: 3.1, sugar: 0, sodium: 0, fiber: 0 },
    { id: 'oil', label: 'Extra Oil (1 tsp)', calories: 40, protein: 0, carbs: 0, fats: 4.5, satFat: 0.7, sugar: 0, sodium: 0, fiber: 0 },
    { id: 'chutney', label: 'Coconut Chutney (2 tbsp)', calories: 65, protein: 1.2, carbs: 3.5, fats: 5.2, satFat: 4.2, sugar: 0.8, sodium: 120, fiber: 1.5 },
    { id: 'cheese', label: 'Cheese (1 slice / 20g)', calories: 65, protein: 4.0, carbs: 0.5, fats: 5.2, satFat: 3.2, sugar: 0.2, sodium: 180, fiber: 0 },
    { id: 'nuts_addon', label: 'Sprinkled Nuts / Seeds', calories: 55, protein: 2.0, carbs: 1.8, fats: 4.5, satFat: 0.5, sugar: 0.3, sodium: 2, fiber: 0.8 },
    { id: 'veggies_addon', label: 'Extra Veggies / Salad', calories: 25, protein: 1.0, carbs: 5.0, fats: 0.2, satFat: 0, sugar: 2.0, sodium: 15, fiber: 2.0 },
    { id: 'sugar', label: 'Sugar / Jaggery (1 tsp)', calories: 20, protein: 0, carbs: 5.0, fats: 0, satFat: 0, sugar: 5.0, sodium: 0, fiber: 0 }
  ];

  /**
   * Each food defines values per 100g (or 100ml if isLiquid: true)
   * and food-specific portion weights in unitMap: { bowl: 150, plate: 260, ... }
   * Allergens list enables safe AI Companion filtering.
   */
  const FOODS = [
    // Grains, Breads & Rice
    {
      id: 'rice_white', name: 'Steamed White Rice', category: 'grain', quality: 'moderate',
      defaultUnit: 'bowl', unitMap: { bowl: 150, plate: 260, cup: 150 },
      per100: { calories: 130, protein: 2.7, carbs: 28.2, fats: 0.3, satFat: 0.1, fiber: 0.4, sugar: 0.1, sodium: 1, calcium: 10, iron: 0.2, potassium: 35, vitC: 0 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['rice', 'chawal', 'lunch', 'dinner']
    },
    {
      id: 'rice_brown', name: 'Cooked Brown Rice', category: 'grain', quality: 'whole',
      defaultUnit: 'bowl', unitMap: { bowl: 150, plate: 250, cup: 150 },
      per100: { calories: 123, protein: 2.7, carbs: 25.6, fats: 1.0, satFat: 0.2, fiber: 1.8, sugar: 0.2, sodium: 4, calcium: 10, iron: 0.5, potassium: 79, vitC: 0 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['brown rice', 'whole grain']
    },
    {
      id: 'chapati', name: 'Chapati / Roti (Whole Wheat)', category: 'grain', quality: 'whole',
      defaultUnit: 'piece', unitMap: { piece: 35 },
      per100: { calories: 255, protein: 8.5, carbs: 51.0, fats: 2.2, satFat: 0.4, fiber: 7.0, sugar: 1.2, sodium: 220, calcium: 24, iron: 2.7, potassium: 190, vitC: 0 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: ['gluten'], tags: ['chapati', 'chapatis', 'roti', 'phulka']
    },
    {
      id: 'paratha_plain', name: 'Plain Paratha', category: 'grain', quality: 'moderate',
      defaultUnit: 'piece', unitMap: { piece: 65 },
      per100: { calories: 280, protein: 6.2, carbs: 41.0, fats: 10.0, satFat: 3.5, fiber: 4.0, sugar: 1.0, sodium: 280, calcium: 20, iron: 2.0, potassium: 140, vitC: 0 },
      diet: ['veg', 'egg', 'nonveg'], allergens: ['gluten', 'dairy'], tags: ['paratha']
    },
    {
      id: 'paratha_aloo', name: 'Aloo Paratha', category: 'mixed', quality: 'moderate',
      defaultUnit: 'piece', unitMap: { piece: 110 },
      per100: { calories: 225, protein: 4.6, carbs: 33.0, fats: 8.0, satFat: 2.8, fiber: 3.2, sugar: 1.2, sodium: 290, calcium: 22, iron: 1.5, potassium: 210, vitC: 4 },
      diet: ['veg', 'egg', 'nonveg'], allergens: ['gluten', 'dairy'], tags: ['aloo paratha']
    },
    {
      id: 'idli', name: 'Idli', category: 'grain', quality: 'whole',
      defaultUnit: 'piece', unitMap: { piece: 45 },
      per100: { calories: 130, protein: 4.4, carbs: 26.5, fats: 0.9, satFat: 0.2, fiber: 1.8, sugar: 0.5, sodium: 185, calcium: 18, iron: 0.9, potassium: 75, vitC: 0 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['idli', 'idlis', 'south indian']
    },
    {
      id: 'dosa_plain', name: 'Plain Dosa', category: 'grain', quality: 'whole',
      defaultUnit: 'piece', unitMap: { piece: 85 },
      per100: { calories: 165, protein: 4.2, carbs: 29.0, fats: 3.4, satFat: 0.6, fiber: 1.5, sugar: 0.5, sodium: 210, calcium: 16, iron: 1.0, potassium: 85, vitC: 0 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['dosa', 'south indian']
    },
    {
      id: 'dosa_masala', name: 'Masala Dosa', category: 'mixed', quality: 'moderate',
      defaultUnit: 'piece', unitMap: { piece: 165 },
      per100: { calories: 155, protein: 3.3, carbs: 23.5, fats: 5.2, satFat: 1.1, fiber: 1.9, sugar: 1.0, sodium: 240, calcium: 18, iron: 1.1, potassium: 165, vitC: 5 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['masala dosa']
    },
    {
      id: 'poha', name: 'Vegetable Poha', category: 'grain', quality: 'whole',
      defaultUnit: 'bowl', unitMap: { bowl: 140, plate: 210 },
      per100: { calories: 145, protein: 3.1, carbs: 25.0, fats: 3.5, satFat: 0.5, fiber: 2.0, sugar: 1.1, sodium: 230, calcium: 20, iron: 2.4, potassium: 120, vitC: 6 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: ['peanuts'], tags: ['poha', 'breakfast']
    },
    {
      id: 'upma', name: 'Suji / Rava Upma', category: 'grain', quality: 'moderate',
      defaultUnit: 'bowl', unitMap: { bowl: 150, plate: 220 },
      per100: { calories: 132, protein: 3.1, carbs: 21.5, fats: 3.6, satFat: 0.6, fiber: 1.6, sugar: 0.8, sodium: 240, calcium: 16, iron: 1.0, potassium: 95, vitC: 3 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: ['gluten'], tags: ['upma', 'breakfast']
    },
    {
      id: 'oats', name: 'Cooked Oatmeal / Oats', category: 'grain', quality: 'whole',
      defaultUnit: 'bowl', unitMap: { bowl: 200, cup: 180 },
      per100: { calories: 78, protein: 2.8, carbs: 13.5, fats: 1.5, satFat: 0.3, fiber: 2.0, sugar: 0.4, sodium: 15, calcium: 22, iron: 0.9, potassium: 70, vitC: 0 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['oats', 'oatmeal']
    },
    {
      id: 'khichdi', name: 'Moong Dal Khichdi', category: 'mixed', quality: 'whole',
      defaultUnit: 'bowl', unitMap: { bowl: 200, plate: 300 },
      per100: { calories: 118, protein: 4.3, carbs: 19.5, fats: 2.3, satFat: 0.7, fiber: 2.0, sugar: 0.6, sodium: 210, calcium: 20, iron: 1.2, potassium: 140, vitC: 1 },
      diet: ['veg', 'egg', 'nonveg'], allergens: [], tags: ['khichdi']
    },
    {
      id: 'veg_sandwich', name: 'Vegetable Sandwich', category: 'mixed', quality: 'moderate',
      defaultUnit: 'piece', unitMap: { piece: 140, plate: 220 },
      per100: { calories: 165, protein: 5.0, carbs: 24.0, fats: 5.2, satFat: 1.5, fiber: 2.6, sugar: 2.4, sodium: 290, calcium: 42, iron: 1.3, potassium: 165, vitC: 8 },
      diet: ['veg', 'egg', 'nonveg'], allergens: ['gluten'], tags: ['sandwich', 'vegetable sandwich']
    },
    {
      id: 'bread_toast', name: 'Whole Wheat Bread Toast', category: 'grain', quality: 'whole',
      defaultUnit: 'slice', unitMap: { slice: 30, piece: 30 },
      per100: { calories: 250, protein: 9.2, carbs: 46.0, fats: 3.3, satFat: 0.7, fiber: 6.5, sugar: 4.0, sodium: 410, calcium: 95, iron: 2.5, potassium: 220, vitC: 0 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: ['gluten'], tags: ['bread', 'toast']
    },

    // Dals, Curries & Proteins
    {
      id: 'dal_tadka', name: 'Dal (Toor / Moong / Masoor)', category: 'pulse', quality: 'whole',
      defaultUnit: 'bowl', unitMap: { bowl: 180, cup: 160 },
      per100: { calories: 92, protein: 5.1, carbs: 12.2, fats: 2.2, satFat: 0.5, fiber: 3.0, sugar: 0.8, sodium: 215, calcium: 24, iron: 1.6, potassium: 210, vitC: 2 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['dal', 'lentils', 'tadka']
    },
    {
      id: 'sambar', name: 'Sambar', category: 'pulse', quality: 'whole',
      defaultUnit: 'bowl', unitMap: { bowl: 180, cup: 160 },
      per100: { calories: 68, protein: 3.1, carbs: 10.2, fats: 1.4, satFat: 0.3, fiber: 2.6, sugar: 1.4, sodium: 230, calcium: 28, iron: 1.1, potassium: 190, vitC: 8 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['sambar']
    },
    {
      id: 'rajma', name: 'Rajma Curry (Kidney Beans)', category: 'pulse', quality: 'whole',
      defaultUnit: 'bowl', unitMap: { bowl: 190, cup: 170 },
      per100: { calories: 112, protein: 5.5, carbs: 16.0, fats: 2.6, satFat: 0.5, fiber: 4.0, sugar: 1.2, sodium: 245, calcium: 32, iron: 2.1, potassium: 260, vitC: 3 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['rajma', 'beans']
    },
    {
      id: 'chole', name: 'Chole / Chana Masala', category: 'pulse', quality: 'whole',
      defaultUnit: 'bowl', unitMap: { bowl: 190, cup: 170 },
      per100: { calories: 122, protein: 5.4, carbs: 17.5, fats: 3.1, satFat: 0.5, fiber: 3.8, sugar: 1.4, sodium: 260, calcium: 35, iron: 2.0, potassium: 230, vitC: 4 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['chole', 'chana']
    },
    {
      id: 'sprouts', name: 'Moong Sprouts Salad', category: 'pulse', quality: 'whole',
      defaultUnit: 'bowl', unitMap: { bowl: 120, plate: 160 },
      per100: { calories: 88, protein: 6.4, carbs: 14.0, fats: 0.6, satFat: 0.1, fiber: 4.2, sugar: 1.5, sodium: 35, calcium: 28, iron: 1.8, potassium: 240, vitC: 14 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['sprouts']
    },
    {
      id: 'besan_chilla', name: 'Besan Chilla', category: 'protein', quality: 'whole',
      defaultUnit: 'piece', unitMap: { piece: 55 },
      per100: { calories: 205, protein: 10.5, carbs: 25.0, fats: 6.2, satFat: 0.8, fiber: 4.5, sugar: 1.5, sodium: 220, calcium: 35, iron: 2.4, potassium: 310, vitC: 4 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['chilla', 'besan']
    },
    {
      id: 'egg_boiled', name: 'Boiled Egg', category: 'protein', quality: 'whole',
      defaultUnit: 'piece', unitMap: { piece: 50 },
      per100: { calories: 155, protein: 12.6, carbs: 1.1, fats: 10.6, satFat: 3.3, fiber: 0, sugar: 1.1, sodium: 124, calcium: 50, iron: 1.2, potassium: 126, vitC: 0 },
      diet: ['egg', 'nonveg'], allergens: ['egg'], tags: ['egg', 'boiled egg', 'anda']
    },
    {
      id: 'egg_omelette', name: 'Egg Omelette / Bhurji', category: 'protein', quality: 'whole',
      defaultUnit: 'serving', unitMap: { serving: 110, piece: 75 },
      per100: { calories: 172, protein: 11.5, carbs: 1.8, fats: 13.0, satFat: 3.8, fiber: 0.3, sugar: 0.8, sodium: 230, calcium: 48, iron: 1.4, potassium: 140, vitC: 2 },
      diet: ['egg', 'nonveg'], allergens: ['egg'], tags: ['omelette', 'bhurji', 'egg']
    },
    {
      id: 'egg_curry', name: 'Egg Curry', category: 'protein', quality: 'whole',
      defaultUnit: 'bowl', unitMap: { bowl: 200, plate: 260 },
      per100: { calories: 145, protein: 8.2, carbs: 5.5, fats: 10.2, satFat: 2.6, fiber: 1.2, sugar: 2.0, sodium: 280, calcium: 38, iron: 1.4, potassium: 185, vitC: 5 },
      diet: ['egg', 'nonveg'], allergens: ['egg'], tags: ['egg curry']
    },
    {
      id: 'chicken_curry', name: 'Chicken Curry', category: 'protein', quality: 'whole',
      defaultUnit: 'bowl', unitMap: { bowl: 200, plate: 280 },
      per100: { calories: 142, protein: 13.5, carbs: 4.0, fats: 8.0, satFat: 2.0, fiber: 0.8, sugar: 1.4, sodium: 290, calcium: 22, iron: 1.1, potassium: 240, vitC: 3 },
      diet: ['nonveg'], allergens: [], tags: ['chicken', 'chicken curry']
    },
    {
      id: 'chicken_grilled', name: 'Grilled / Roasted Chicken', category: 'protein', quality: 'whole',
      defaultUnit: 'piece', unitMap: { piece: 100, serving: 120 },
      per100: { calories: 165, protein: 28.0, carbs: 0, fats: 5.2, satFat: 1.4, fiber: 0, sugar: 0, sodium: 180, calcium: 15, iron: 1.0, potassium: 280, vitC: 0 },
      diet: ['nonveg'], allergens: [], tags: ['grilled chicken']
    },
    {
      id: 'fish_fry', name: 'Fish Fry', category: 'protein', quality: 'moderate',
      defaultUnit: 'piece', unitMap: { piece: 90, serving: 110 },
      per100: { calories: 215, protein: 19.5, carbs: 5.0, fats: 13.0, satFat: 2.6, fiber: 0.3, sugar: 0.2, sodium: 320, calcium: 35, iron: 1.0, potassium: 310, vitC: 0 },
      diet: ['nonveg'], allergens: ['fish'], tags: ['fish fry', 'fish']
    },
    {
      id: 'fish_grilled', name: 'Grilled / Steamed Fish', category: 'protein', quality: 'whole',
      defaultUnit: 'piece', unitMap: { piece: 100, serving: 120 },
      per100: { calories: 150, protein: 22.0, carbs: 0.4, fats: 6.5, satFat: 1.5, fiber: 0, sugar: 0, sodium: 165, calcium: 32, iron: 0.9, potassium: 340, vitC: 0 },
      diet: ['nonveg'], allergens: ['fish'], tags: ['fish', 'grilled fish']
    },
    {
      id: 'fish_curry', name: 'Fish Curry', category: 'protein', quality: 'whole',
      defaultUnit: 'bowl', unitMap: { bowl: 200 },
      per100: { calories: 128, protein: 12.0, carbs: 3.5, fats: 7.2, satFat: 1.8, fiber: 0.6, sugar: 1.0, sodium: 270, calcium: 30, iron: 0.9, potassium: 275, vitC: 4 },
      diet: ['nonveg'], allergens: ['fish'], tags: ['fish curry']
    },
    {
      id: 'paneer_grilled', name: 'Paneer (Raw / Grilled)', category: 'protein', quality: 'whole',
      defaultUnit: 'serving', unitMap: { serving: 100, piece: 40, bowl: 120 },
      per100: { calories: 265, protein: 18.3, carbs: 3.4, fats: 20.5, satFat: 12.8, fiber: 0, sugar: 2.5, sodium: 22, calcium: 480, iron: 0.2, potassium: 100, vitC: 0 },
      diet: ['veg', 'egg', 'nonveg'], allergens: ['dairy'], tags: ['paneer']
    },
    {
      id: 'palak_paneer', name: 'Palak Paneer', category: 'protein', quality: 'whole',
      defaultUnit: 'bowl', unitMap: { bowl: 190 },
      per100: { calories: 145, protein: 7.5, carbs: 5.5, fats: 10.5, satFat: 5.2, fiber: 2.2, sugar: 1.3, sodium: 255, calcium: 195, iron: 2.4, potassium: 280, vitC: 12 },
      diet: ['veg', 'egg', 'nonveg'], allergens: ['dairy'], tags: ['palak paneer', 'spinach']
    },
    {
      id: 'tofu', name: 'Tofu (Steamed / Stir-fried)', category: 'protein', quality: 'whole',
      defaultUnit: 'serving', unitMap: { serving: 100, bowl: 130 },
      per100: { calories: 115, protein: 11.5, carbs: 2.8, fats: 6.2, satFat: 0.9, fiber: 1.2, sugar: 0.6, sodium: 15, calcium: 250, iron: 2.0, potassium: 165, vitC: 0 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: ['soy'], tags: ['tofu']
    },

    // Vegetables & Salads
    {
      id: 'veg_curry', name: 'Vegetable Curry / Sabzi', category: 'vegetable', quality: 'whole',
      defaultUnit: 'bowl', unitMap: { bowl: 160, plate: 230 },
      per100: { calories: 85, protein: 2.3, carbs: 10.0, fats: 3.8, satFat: 0.6, fiber: 3.0, sugar: 2.6, sodium: 215, calcium: 34, iron: 1.0, potassium: 230, vitC: 14 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['vegetable curry', 'sabzi', 'mixed veg', 'vegetables']
    },
    {
      id: 'bhindi', name: 'Bhindi / Okra Sabzi', category: 'vegetable', quality: 'whole',
      defaultUnit: 'bowl', unitMap: { bowl: 140 },
      per100: { calories: 88, protein: 2.1, carbs: 9.2, fats: 4.5, satFat: 0.6, fiber: 3.2, sugar: 1.8, sodium: 195, calcium: 75, iron: 0.9, potassium: 255, vitC: 16 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['bhindi', 'okra']
    },
    {
      id: 'green_salad', name: 'Fresh Vegetable Salad', category: 'vegetable', quality: 'whole',
      defaultUnit: 'plate', unitMap: { plate: 140, bowl: 90 },
      per100: { calories: 32, protein: 1.1, carbs: 6.4, fats: 0.2, satFat: 0, fiber: 2.4, sugar: 3.0, sodium: 18, calcium: 24, iron: 0.6, potassium: 195, vitC: 18 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['salad', 'cucumber', 'tomato']
    },

    // Dairy & Beverages
    {
      id: 'curd', name: 'Curd / Plain Dahi', category: 'dairy', quality: 'whole',
      defaultUnit: 'bowl', unitMap: { bowl: 150, cup: 150 },
      per100: { calories: 68, protein: 3.6, carbs: 4.8, fats: 3.8, satFat: 2.4, fiber: 0, sugar: 4.5, sodium: 45, calcium: 120, iron: 0.1, potassium: 145, vitC: 0 },
      diet: ['veg', 'egg', 'nonveg'], allergens: ['dairy'], tags: ['curd', 'dahi', 'yogurt']
    },
    {
      id: 'buttermilk', name: 'Buttermilk / Chaas', category: 'dairy', quality: 'whole', isLiquid: true,
      defaultUnit: 'glass', unitMap: { glass: 240, ml: 1 },
      per100: { calories: 22, protein: 1.2, carbs: 2.0, fats: 0.9, satFat: 0.6, fiber: 0, sugar: 1.9, sodium: 105, calcium: 55, iron: 0, potassium: 70, vitC: 0 },
      diet: ['veg', 'egg', 'nonveg'], allergens: ['dairy'], tags: ['chaas', 'buttermilk']
    },
    {
      id: 'milk', name: 'Milk', category: 'dairy', quality: 'whole', isLiquid: true,
      defaultUnit: 'glass', unitMap: { glass: 240, cup: 200, ml: 1 },
      per100: { calories: 62, protein: 3.3, carbs: 4.8, fats: 3.3, satFat: 2.0, fiber: 0, sugar: 4.8, sodium: 42, calcium: 120, iron: 0, potassium: 145, vitC: 0 },
      diet: ['veg', 'egg', 'nonveg'], allergens: ['dairy'], tags: ['milk']
    },
    {
      id: 'mango_juice', name: 'Mango Juice', category: 'drink', quality: 'moderate', isLiquid: true,
      defaultUnit: 'glass', unitMap: { glass: 240, ml: 1 },
      per100: { calories: 56, protein: 0.4, carbs: 13.8, fats: 0.2, satFat: 0, fiber: 0.5, sugar: 12.5, sodium: 6, calcium: 10, iron: 0.2, potassium: 110, vitC: 18 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['mango juice', 'juice']
    },
    {
      id: 'orange_juice', name: 'Fresh Orange Juice', category: 'drink', quality: 'whole', isLiquid: true,
      defaultUnit: 'glass', unitMap: { glass: 240, ml: 1 },
      per100: { calories: 45, protein: 0.7, carbs: 10.4, fats: 0.2, satFat: 0, fiber: 0.2, sugar: 8.4, sodium: 1, calcium: 11, iron: 0.2, potassium: 200, vitC: 50 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['orange juice', 'juice']
    },
    {
      id: 'coconut_water', name: 'Tender Coconut Water', category: 'drink', quality: 'whole', isLiquid: true,
      defaultUnit: 'glass', unitMap: { glass: 240, ml: 1 },
      per100: { calories: 19, protein: 0.7, carbs: 3.7, fats: 0.2, satFat: 0.2, fiber: 1.1, sugar: 2.6, sodium: 105, calcium: 24, iron: 0.3, potassium: 250, vitC: 2.4 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['coconut water']
    },
    {
      id: 'tea_chai', name: 'Milk Tea / Masala Chai', category: 'drink', quality: 'moderate', isLiquid: true,
      defaultUnit: 'cup', unitMap: { cup: 150, glass: 200, ml: 1 },
      per100: { calories: 48, protein: 1.4, carbs: 6.8, fats: 1.6, satFat: 1.0, fiber: 0, sugar: 5.5, sodium: 18, calcium: 48, iron: 0, potassium: 65, vitC: 0 },
      diet: ['veg', 'egg', 'nonveg'], allergens: ['dairy'], tags: ['chai', 'tea']
    },
    {
      id: 'coffee_milk', name: 'Milk Coffee', category: 'drink', quality: 'moderate', isLiquid: true,
      defaultUnit: 'cup', unitMap: { cup: 160, glass: 210, ml: 1 },
      per100: { calories: 52, protein: 1.6, carbs: 6.9, fats: 1.9, satFat: 1.1, fiber: 0, sugar: 5.6, sodium: 20, calcium: 54, iron: 0, potassium: 80, vitC: 0 },
      diet: ['veg', 'egg', 'nonveg'], allergens: ['dairy'], tags: ['coffee']
    },

    // Fruits & Nuts
    {
      id: 'banana', name: 'Banana', category: 'fruit', quality: 'whole',
      defaultUnit: 'piece', unitMap: { piece: 118 },
      per100: { calories: 89, protein: 1.1, carbs: 22.8, fats: 0.3, satFat: 0.1, fiber: 2.6, sugar: 12.2, sodium: 1, calcium: 5, iron: 0.3, potassium: 358, vitC: 8.7 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['banana', 'fruit']
    },
    {
      id: 'apple', name: 'Apple', category: 'fruit', quality: 'whole',
      defaultUnit: 'piece', unitMap: { piece: 182 },
      per100: { calories: 52, protein: 0.3, carbs: 13.8, fats: 0.2, satFat: 0, fiber: 2.4, sugar: 10.4, sodium: 1, calcium: 6, iron: 0.1, potassium: 107, vitC: 4.6 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['apple', 'fruit']
    },
    {
      id: 'papaya', name: 'Papaya / Fruit Bowl', category: 'fruit', quality: 'whole',
      defaultUnit: 'bowl', unitMap: { bowl: 150, plate: 200 },
      per100: { calories: 43, protein: 0.5, carbs: 10.8, fats: 0.3, satFat: 0.1, fiber: 1.7, sugar: 7.8, sodium: 8, calcium: 20, iron: 0.3, potassium: 182, vitC: 60 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['papaya', 'fruit']
    },
    {
      id: 'orange', name: 'Orange / Mosambi', category: 'fruit', quality: 'whole',
      defaultUnit: 'piece', unitMap: { piece: 130 },
      per100: { calories: 47, protein: 0.9, carbs: 11.8, fats: 0.1, satFat: 0, fiber: 2.4, sugar: 9.4, sodium: 0, calcium: 40, iron: 0.1, potassium: 181, vitC: 53 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['orange', 'mosambi']
    },
    {
      id: 'almonds', name: 'Almonds / Mixed Nuts', category: 'protein', quality: 'whole',
      defaultUnit: 'handful', unitMap: { handful: 28, bowl: 50 },
      per100: { calories: 579, protein: 21.2, carbs: 21.6, fats: 49.9, satFat: 3.8, fiber: 12.5, sugar: 4.4, sodium: 1, calcium: 269, iron: 3.7, potassium: 733, vitC: 0 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: ['nuts'], tags: ['almonds', 'nuts', 'badam']
    },
    {
      id: 'peanuts', name: 'Roasted Peanuts / Chana', category: 'protein', quality: 'whole',
      defaultUnit: 'handful', unitMap: { handful: 30, bowl: 60 },
      per100: { calories: 585, protein: 24.4, carbs: 21.5, fats: 49.7, satFat: 6.9, fiber: 8.4, sugar: 4.2, sodium: 18, calcium: 58, iron: 1.6, potassium: 634, vitC: 0 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: ['peanuts'], tags: ['peanuts', 'chana']
    },

    // Everyday Snacks & Sweets
    {
      id: 'samosa', name: 'Samosa', category: 'snack', quality: 'processed',
      defaultUnit: 'piece', unitMap: { piece: 90 },
      per100: { calories: 285, protein: 5.0, carbs: 33.0, fats: 14.5, satFat: 4.2, fiber: 2.2, sugar: 1.8, sodium: 420, calcium: 18, iron: 1.4, potassium: 190, vitC: 2 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: ['gluten'], tags: ['samosa', 'fried']
    },
    {
      id: 'biscuits', name: 'Biscuits / Cookies', category: 'snack', quality: 'processed',
      defaultUnit: 'piece', unitMap: { piece: 10 },
      per100: { calories: 460, protein: 6.0, carbs: 67.0, fats: 18.0, satFat: 8.5, fiber: 2.0, sugar: 24.0, sodium: 340, calcium: 25, iron: 1.5, potassium: 120, vitC: 0 },
      diet: ['veg', 'egg', 'nonveg'], allergens: ['gluten', 'dairy'], tags: ['biscuits', 'cookies']
    },
    {
      id: 'chips', name: 'Packaged Chips / Namkeen', category: 'snack', quality: 'processed',
      defaultUnit: 'pack', unitMap: { pack: 40, bowl: 45 },
      per100: { calories: 520, protein: 6.2, carbs: 52.0, fats: 32.0, satFat: 11.0, fiber: 3.5, sugar: 2.0, sodium: 610, calcium: 24, iron: 1.2, potassium: 900, vitC: 10 },
      diet: ['vegan', 'veg', 'egg', 'nonveg'], allergens: [], tags: ['chips', 'namkeen']
    },
    {
      id: 'sweet_dessert', name: 'Sweets / Mithai / Chocolate', category: 'snack', quality: 'processed',
      defaultUnit: 'piece', unitMap: { piece: 45, serving: 50 },
      per100: { calories: 410, protein: 5.5, carbs: 58.0, fats: 17.5, satFat: 9.5, fiber: 1.0, sugar: 44.0, sodium: 65, calcium: 95, iron: 0.8, potassium: 140, vitC: 0 },
      diet: ['veg', 'egg', 'nonveg'], allergens: ['dairy'], tags: ['sweet', 'mithai', 'chocolate', 'dessert']
    }
  ];

  // Fallback categories for completely custom/unlisted foods (no invented vitamins/minerals!)
  const CUSTOM_CATEGORY_DEFAULTS = {
    grain: { label: 'Grain / Rice / Bread', defaultUnit: 'bowl', unitMap: { bowl: 150, piece: 45, plate: 240 }, calories: 165, protein: 4.2, carbs: 32.0, fats: 2.2, satFat: 0.5, fiber: 2.2, sugar: 1.0, sodium: 180 },
    protein: { label: 'Dal / Eggs / Paneer / Meat / Fish', defaultUnit: 'bowl', unitMap: { bowl: 180, piece: 70, serving: 120 }, calories: 165, protein: 14.5, carbs: 5.5, fats: 9.2, satFat: 2.5, fiber: 1.5, sugar: 1.0, sodium: 220 },
    vegetable: { label: 'Vegetables or Salad', defaultUnit: 'bowl', unitMap: { bowl: 140, plate: 180 }, calories: 70, protein: 2.1, carbs: 9.0, fats: 2.6, satFat: 0.4, fiber: 3.0, sugar: 2.5, sodium: 140 },
    fruit: { label: 'Fruit', defaultUnit: 'piece', unitMap: { piece: 140, bowl: 150 }, calories: 58, protein: 0.7, carbs: 14.2, fats: 0.2, satFat: 0, fiber: 2.4, sugar: 10.0, sodium: 2 },
    dairy: { label: 'Milk / Curd / Dairy', defaultUnit: 'glass', unitMap: { glass: 240, bowl: 150, cup: 180, ml: 1 }, calories: 68, protein: 3.4, carbs: 5.0, fats: 3.6, satFat: 2.2, fiber: 0, sugar: 4.5, sodium: 45, isLiquid: true },
    drink: { label: 'Juice / Tea / Beverage', defaultUnit: 'glass', unitMap: { glass: 240, cup: 160, ml: 1 }, calories: 48, protein: 0.8, carbs: 10.5, fats: 0.6, satFat: 0.3, fiber: 0.3, sugar: 8.5, sodium: 15, isLiquid: true },
    snack: { label: 'Snack / Fried / Sweet', defaultUnit: 'piece', unitMap: { piece: 75, plate: 120, pack: 45 }, calories: 320, protein: 5.2, carbs: 38.0, fats: 16.0, satFat: 5.5, fiber: 2.0, sugar: 10.0, sodium: 380 }
  };

  const SYNONYMS = {
    roti: 'chapati', rotis: 'chapati', phulka: 'chapati', chapatis: 'chapati', chapathi: 'chapati',
    chawal: 'rice_white', rice: 'rice_white',
    dahi: 'curd', yogurt: 'curd', curd: 'curd',
    anda: 'egg_boiled', 'boiled egg': 'egg_boiled', 'boiled eggs': 'egg_boiled', eggs: 'egg_boiled', egg: 'egg_boiled',
    'egg curry': 'egg_curry', 'fish fry': 'fish_fry', 'chicken curry': 'chicken_curry',
    'mango juice': 'mango_juice', 'orange juice': 'orange_juice',
    'vegetable sandwich': 'veg_sandwich', 'veg sandwich': 'veg_sandwich', sandwich: 'veg_sandwich',
    'vegetable curry': 'veg_curry', 'mixed veg': 'veg_curry', sabzi: 'veg_curry', sabji: 'veg_curry', vegetables: 'veg_curry',
    dal: 'dal_tadka', daal: 'dal_tadka', lentils: 'dal_tadka',
    chai: 'tea_chai', tea: 'tea_chai', coffee: 'coffee_milk',
    idlis: 'idli', dosas: 'dosa_plain', dosa: 'dosa_plain',
    salad: 'green_salad', chaas: 'buttermilk', almonds: 'almonds', badam: 'almonds',
    paneer: 'paneer_grilled', chicken: 'chicken_curry', fish: 'fish_fry', milk: 'milk'
  };

  function getFoodById(id) {
    return FOODS.find((f) => f.id === id) || null;
  }

  function findBestFoodMatch(text) {
    if (!text) return null;
    const q = text.trim().toLowerCase();
    if (SYNONYMS[q]) return getFoodById(SYNONYMS[q]);
    const exact = FOODS.find((f) => f.name.toLowerCase() === q);
    if (exact) return exact;
    // Longest tag/name match first so "egg curry" matches before "egg"
    const sorted = [...FOODS].sort((a, b) => b.name.length - a.name.length);
    return (
      sorted.find(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          q.includes(f.name.toLowerCase()) ||
          (f.tags && f.tags.some((t) => q.includes(t) || t.includes(q)))
      ) || null
    );
  }

  function searchFoods(query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return FOODS;
    const synId = SYNONYMS[q];
    return FOODS.filter((f) => {
      if (synId && f.id === synId) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        (f.tags && f.tags.some((t) => t.toLowerCase().includes(q)))
      );
    });
  }

  /**
   * Returns suitable units and food-specific gram/ml weights for a food item.
   */
  function getUnitOptionsForFood(foodOrCategory) {
    const isCustom = typeof foodOrCategory === 'string';
    const def = isCustom
      ? CUSTOM_CATEGORY_DEFAULTS[foodOrCategory] || CUSTOM_CATEGORY_DEFAULTS.grain
      : foodOrCategory;
    const map = def.unitMap || { serving: 100 };
    const options = Object.entries(map).map(([unit, grams]) => ({
      unit,
      gramsPerUnit: grams,
      label: unit === 'ml' ? 'ml (millilitres)' : `${unit} (~${grams}${def.isLiquid ? 'ml' : 'g'})`
    }));
    if (def.isLiquid) {
      if (!options.some((o) => o.unit === 'ml')) {
        options.push({ unit: 'ml', gramsPerUnit: 1, label: 'ml (millilitres)' });
      }
    } else {
      options.push({ unit: 'g', gramsPerUnit: 1, label: 'g (grams)' });
    }
    return options;
  }

  /**
   * Parses natural language or voice-to-text meal descriptions into individual editable items.
   * Example: "I had one bowl of rice, half a bowl of chicken curry and one boiled egg."
   */
  function parseMealDescription(rawText, mealType = 'lunch') {
    if (!rawText || !rawText.trim()) return [];
    let cleaned = rawText
      .toLowerCase()
      .replace(/^(i had|i ate|ate|had|for breakfast|for lunch|for dinner|for snacks|today i ate|today i had)\s+/gi, '')
      .replace(/\./g, ',')
      .replace(/\band\b/g, ',');

    const wordNums = {
      'half a': 0.5, 'a half': 0.5, half: 0.5, quarter: 0.25,
      one: 1, a: 1, an: 1, two: 2, three: 3, four: 4, five: 5, six: 6
    };

    const parts = cleaned
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const results = [];
    parts.forEach((part) => {
      let qty = 1;
      let unit = null;
      let remainder = part;

      // Replace leading word numbers
      for (const [word, val] of Object.entries(wordNums)) {
        const re = new RegExp(`^${word}\\b\\s*`, 'i');
        if (re.test(remainder)) {
          qty = val;
          remainder = remainder.replace(re, '').trim();
          break;
        }
      }

      // Check numeric quantity (e.g., "1.5", "2", "150g", "250 ml")
      const numMatch = remainder.match(/^(\d+(?:\.\d+)?)\s*(g|gm|gms|gram|grams|ml|millilitres|milliliters)?\b\s*/i);
      if (numMatch) {
        qty = Number(numMatch[1]);
        if (numMatch[2]) {
          unit = numMatch[2].toLowerCase().startsWith('ml') || numMatch[2].toLowerCase().startsWith('milli') ? 'ml' : 'g';
        }
        remainder = remainder.slice(numMatch[0].length).trim();
      }

      // Check natural unit ("bowl of", "glass of", "piece", "plate", "cup", "slice", "handful")
      const unitMatch = remainder.match(/^(bowls?|glasses|glass|pieces?|plates?|cups?|slices?|handfuls?|servings?|grams?|g|ml)\b\s*(?:of\s+)?/i);
      if (unitMatch) {
        const rawUnit = unitMatch[1].toLowerCase();
        if (rawUnit.startsWith('bowl')) unit = 'bowl';
        else if (rawUnit.startsWith('glass')) unit = 'glass';
        else if (rawUnit.startsWith('piece')) unit = 'piece';
        else if (rawUnit.startsWith('plate')) unit = 'plate';
        else if (rawUnit.startsWith('cup')) unit = 'cup';
        else if (rawUnit.startsWith('slice')) unit = 'slice';
        else if (rawUnit.startsWith('handful')) unit = 'handful';
        else if (rawUnit === 'ml') unit = 'ml';
        else if (rawUnit.startsWith('g')) unit = 'g';
        else unit = 'serving';
        remainder = remainder.slice(unitMatch[0].length).trim();
      }

      remainder = remainder.replace(/^of\s+/i, '').trim();
      if (!remainder) return;

      const matched = findBestFoodMatch(remainder);
      if (matched) {
        const chosenUnit = unit && (unit === 'g' || unit === 'ml' || matched.unitMap[unit])
          ? unit
          : matched.defaultUnit;
        results.push({
          id: `meal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          mealType,
          foodId: matched.id,
          foodName: matched.name,
          quantity: qty,
          unit: chosenUnit,
          gramsPerUnit: chosenUnit === 'g' || chosenUnit === 'ml' ? 1 : (matched.unitMap[chosenUnit] || 100),
          cookingMethod: 'standard',
          extras: []
        });
      } else {
        // Guess category sensibly from keywords
        let cat = 'grain';
        if (/juice|tea|coffee|shake|soup|water|drink/.test(remainder)) cat = 'drink';
        else if (/egg|chicken|fish|meat|dal|paneer|tofu|mutton|prawn/.test(remainder)) cat = 'protein';
        else if (/salad|veg|curry|sabzi|palak|carrot|beans/.test(remainder)) cat = 'vegetable';
        else if (/apple|banana|mango|fruit|orange|grape|berry/.test(remainder)) cat = 'fruit';
        else if (/milk|curd|yogurt|lassi|cheese/.test(remainder)) cat = 'dairy';
        else if (/fry|cake|chip|sweet|cookie|burger|pizza|pastry/.test(remainder)) cat = 'snack';

        const catDef = CUSTOM_CATEGORY_DEFAULTS[cat];
        const chosenUnit = unit || catDef.defaultUnit;
        const prettyName = remainder.replace(/\b\w/g, (c) => c.toUpperCase());
        results.push({
          id: `meal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          mealType,
          foodId: null,
          foodName: prettyName,
          customCategory: cat,
          quantity: qty,
          unit: chosenUnit,
          gramsPerUnit: chosenUnit === 'g' || chosenUnit === 'ml' ? 1 : (catDef.unitMap[chosenUnit] || 100),
          cookingMethod: 'standard',
          extras: []
        });
      }
    });

    return results;
  }

  /**
   * Computes food-specific weight & full macro/micro estimate for a single logged entry.
   */
  function estimateMealItemMacros(entry) {
    const baseFood = entry.foodId ? getFoodById(entry.foodId) : null;
    const catDef = CUSTOM_CATEGORY_DEFAULTS[entry.customCategory || 'grain'] || CUSTOM_CATEGORY_DEFAULTS.grain;
    const isCustom = !baseFood;

    const unit = entry.unit || (baseFood ? baseFood.defaultUnit : catDef.defaultUnit);
    const defaultGramsPerUnit = unit === 'g' || unit === 'ml'
      ? 1
      : baseFood
      ? (baseFood.unitMap[unit] || Object.values(baseFood.unitMap)[0] || 100)
      : (catDef.unitMap[unit] || 100);

    const gramsPerUnit = Number(entry.gramsPerUnit || defaultGramsPerUnit);
    const qty = Math.max(0.1, Number(entry.quantity || 1));
    const totalGrams = Math.round(qty * gramsPerUnit);
    const factor = totalGrams / 100;

    const per100 = baseFood ? baseFood.per100 : catDef;
    const method = COOKING_METHODS.find((m) => m.id === entry.cookingMethod) || COOKING_METHODS[0];

    let calories = per100.calories * factor * method.calMult;
    let protein = per100.protein * factor;
    let carbs = per100.carbs * factor;
    let fats = Math.max(0.1, per100.fats * factor + method.fatAddPer100g * factor);
    let satFat = (per100.satFat || 0) * factor;
    let fiber = (per100.fiber || 0) * factor;
    let sugar = (per100.sugar || 0) * factor;
    let sodium = (per100.sodium || 0) * factor;

    // Reliable micronutrients only when food is in our composition database
    let calcium = baseFood ? (per100.calcium || 0) * factor : null;
    let iron = baseFood ? (per100.iron || 0) * factor : null;
    let potassium = baseFood ? (per100.potassium || 0) * factor : null;
    let vitC = baseFood ? (per100.vitC || 0) * factor : null;

    const extrasList = Array.isArray(entry.extras) ? entry.extras : [];
    extrasList.forEach((extId) => {
      const ext = EXTRA_INGREDIENTS.find((e) => e.id === extId);
      if (ext) {
        calories += ext.calories;
        protein += ext.protein;
        carbs += ext.carbs;
        fats += ext.fats;
        satFat += ext.satFat;
        sugar += ext.sugar;
        sodium += ext.sodium;
        fiber += ext.fiber;
      }
    });

    return {
      name: entry.foodName || baseFood?.name || 'Custom Food',
      unit,
      gramsPerUnit,
      totalGrams,
      isLiquid: Boolean(baseFood?.isLiquid || catDef.isLiquid),
      category: baseFood ? baseFood.category : (entry.customCategory || 'grain'),
      quality: baseFood ? baseFood.quality : (entry.customCategory === 'snack' ? 'processed' : 'moderate'),
      isEstimatedCustom: isCustom,
      hasMicronutrients: !isCustom,
      calories: Math.round(calories),
      protein: Number(protein.toFixed(1)),
      carbs: Number(carbs.toFixed(1)),
      fats: Number(fats.toFixed(1)),
      satFat: Number(satFat.toFixed(1)),
      fiber: Number(fiber.toFixed(1)),
      sugar: Number(sugar.toFixed(1)),
      sodium: Math.round(sodium),
      calcium: calcium !== null ? Math.round(calcium) : null,
      iron: iron !== null ? Number(iron.toFixed(1)) : null,
      potassium: potassium !== null ? Math.round(potassium) : null,
      vitC: vitC !== null ? Math.round(vitC) : null
    };
  }

  function getDailyNutritionTargets(profile) {
    const weight = Number(profile?.weightKg) || 70;
    const height = Number(profile?.heightCm) || 170;
    const age = Number(profile?.age) || 25;
    const activityMultMap = {
      Sedentary: 1.3,
      'Lightly Active': 1.45,
      'Moderately Active': 1.58,
      'Very Active': 1.72,
      Athlete: 1.88
    };
    const actMult = activityMultMap[profile?.activityLevel] || 1.5;

    const genderAdj = profile?.gender === 'Male' ? 5 : profile?.gender === 'Female' ? -161 : -78;
    const bmr = 10 * weight + 6.25 * height - 5 * age + genderAdj;
    let targetCalories = Math.round(bmr * actMult);

    if (profile?.fitnessGoal === 'Balanced Weight & Mobility') {
      targetCalories = Math.max(1500, targetCalories - 200);
    } else if (profile?.fitnessGoal === 'Strength & Muscle Support') {
      targetCalories += 120;
    }
    targetCalories = Math.max(1450, Math.min(3400, targetCalories));

    const proteinFactor = profile?.fitnessGoal === 'Strength & Muscle Support' ? 1.3 : 1.05;
    const targetProtein = Math.max(50, Math.round(weight * proteinFactor));
    const targetFats = Math.round((targetCalories * 0.27) / 9);
    const targetCarbs = Math.max(120, Math.round((targetCalories - targetProtein * 4 - targetFats * 9) / 4));

    return {
      calories: targetCalories,
      protein: targetProtein,
      carbs: targetCarbs,
      fats: targetFats,
      fiber: 25,
      sugarLimit: 35,
      satFatLimit: Math.round((targetCalories * 0.1) / 9),
      sodiumLimit: 2300
    };
  }

  /**
   * Computes per-meal & daily totals + automatic dietary quality & balance analysis.
   */
  function summarizeDailyMeals(meals, profile, legacyNutrition) {
    const mealList = Array.isArray(meals) ? meals : [];
    const targets = getDailyNutritionTargets(profile);

    const emptySlotTotals = () => ({ calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0, sugar: 0, sodium: 0 });
    const byMealType = { breakfast: [], lunch: [], snacks: [], dinner: [] };
    const mealTotals = { breakfast: 0, lunch: 0, snacks: 0, dinner: 0 };
    const mealBreakdown = {
      breakfast: emptySlotTotals(),
      lunch: emptySlotTotals(),
      snacks: emptySlotTotals(),
      dinner: emptySlotTotals()
    };

    if (mealList.length === 0) {
      if (legacyNutrition && legacyNutrition.calories > 0) {
        return {
          totalCalories: legacyNutrition.calories || 0,
          totalProtein: legacyNutrition.proteinGrams || 0,
          totalCarbs: legacyNutrition.carbsGrams || 0,
          totalFats: legacyNutrition.fatsGrams || 0,
          totalFiber: legacyNutrition.fiberGrams || 0,
          totalSugar: 0,
          totalSatFat: 0,
          totalSodium: 0,
          micronutrients: { calcium: null, iron: null, potassium: null, vitC: null, incompleteCount: 1 },
          mealSlotCount: legacyNutrition.mealsCount || 0,
          itemCount: 0,
          byMealType,
          mealTotals,
          mealBreakdown,
          foodQuality: legacyNutrition.foodQuality || 'Fair',
          balanceStatus: legacyNutrition.balanceStatus || 'Moderately Balanced',
          intakeStatus: 'Low',
          summaryLabel: 'No meals logged yet for this date',
          analysisPoints: [],
          feedbackNotes: ['Add your breakfast, lunch, snacks, or dinner to see automatic nutrition estimates.'],
          targets,
          hasLoggedMeals: false
        };
      }
      return {
        totalCalories: 0,
        totalProtein: 0,
        totalCarbs: 0,
        totalFats: 0,
        totalFiber: 0,
        totalSugar: 0,
        totalSatFat: 0,
        totalSodium: 0,
        micronutrients: { calcium: 0, iron: 0, potassium: 0, vitC: 0, incompleteCount: 0 },
        mealSlotCount: 0,
        itemCount: 0,
        byMealType,
        mealTotals,
        mealBreakdown,
        foodQuality: 'Fair',
        balanceStatus: 'Moderately Balanced',
        intakeStatus: 'Low',
        summaryLabel: 'No meals logged yet',
        analysisPoints: [],
        feedbackNotes: ['Start with Breakfast or jump to any meal you ate today.'],
        targets,
        hasLoggedMeals: false
      };
    }

    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFats = 0;
    let totalSatFat = 0;
    let totalFiber = 0;
    let totalSugar = 0;
    let totalSodium = 0;

    let calcium = 0;
    let iron = 0;
    let potassium = 0;
    let vitC = 0;
    let incompleteCount = 0;

    let wholeCalories = 0;
    let processedCalories = 0;
    let vegOrFruitCount = 0;

    mealList.forEach((entry) => {
      const m = estimateMealItemMacros(entry);
      const slot = byMealType[entry.mealType] ? entry.mealType : 'snacks';
      byMealType[slot].push({ ...entry, estimated: m });
      mealTotals[slot] += m.calories;
      mealBreakdown[slot].calories += m.calories;
      mealBreakdown[slot].protein += m.protein;
      mealBreakdown[slot].carbs += m.carbs;
      mealBreakdown[slot].fats += m.fats;
      mealBreakdown[slot].fiber += m.fiber;
      mealBreakdown[slot].sugar += m.sugar;
      mealBreakdown[slot].sodium += m.sodium;

      totalCalories += m.calories;
      totalProtein += m.protein;
      totalCarbs += m.carbs;
      totalFats += m.fats;
      totalSatFat += m.satFat;
      totalFiber += m.fiber;
      totalSugar += m.sugar;
      totalSodium += m.sodium;

      if (m.hasMicronutrients) {
        calcium += m.calcium || 0;
        iron += m.iron || 0;
        potassium += m.potassium || 0;
        vitC += m.vitC || 0;
      } else {
        incompleteCount += 1;
      }

      if (m.quality === 'whole') wholeCalories += m.calories;
      if (m.quality === 'processed') processedCalories += m.calories;
      if (m.category === 'vegetable' || m.category === 'fruit') vegOrFruitCount += 1;
    });

    totalCalories = Math.round(totalCalories);
    totalProtein = Math.round(totalProtein);
    totalCarbs = Math.round(totalCarbs);
    totalFats = Math.round(totalFats);
    totalSatFat = Math.round(totalSatFat);
    totalFiber = Math.round(totalFiber);
    totalSugar = Math.round(totalSugar);
    totalSodium = Math.round(totalSodium);

    const mealSlotCount = Object.values(byMealType).filter((arr) => arr.length > 0).length;
    const wholeShare = totalCalories > 0 ? wholeCalories / totalCalories : 0;
    const processedShare = totalCalories > 0 ? processedCalories / totalCalories : 0;
    const proteinRatio = totalProtein / Math.max(40, targets.protein);
    const calRatio = totalCalories / Math.max(1200, targets.calories);

    let foodQuality = 'Good';
    if (wholeShare >= 0.7 && processedShare <= 0.12 && vegOrFruitCount >= 1) {
      foodQuality = 'Excellent';
    } else if (processedShare >= 0.4 || wholeShare < 0.35) {
      foodQuality = 'Poor';
    } else if (processedShare >= 0.2 || wholeShare < 0.55) {
      foodQuality = 'Fair';
    }

    let balanceStatus = 'Balanced';
    if (calRatio < 0.55 || calRatio > 1.38 || proteinRatio < 0.58 || processedShare >= 0.38 || mealSlotCount <= 1) {
      balanceStatus = 'Unbalanced';
    } else if (calRatio < 0.78 || calRatio > 1.18 || proteinRatio < 0.8 || vegOrFruitCount === 0) {
      balanceStatus = 'Moderately Balanced';
    }

    const intakeStatus = calRatio < 0.72 ? 'Low' : calRatio > 1.18 ? 'High' : 'Good';

    // Detailed automatic food quality & dietary balance analysis
    const analysisPoints = [];
    if (proteinRatio < 0.82) {
      analysisPoints.push({
        type: 'insufficient',
        label: 'Protein intake is below your estimated target',
        detail: `${totalProtein}g logged vs ~${targets.protein}g daily guide. Try adding dal, curd, eggs, paneer, sprouts, chicken, or fish.`
      });
    } else {
      analysisPoints.push({
        type: 'good',
        label: 'Protein intake is adequate',
        detail: `${totalProtein}g supports muscle repair and steady fullness.`
      });
    }

    if (totalFiber < 18) {
      analysisPoints.push({
        type: 'insufficient',
        label: 'Fibre intake is insufficient',
        detail: `${totalFiber}g logged (aim ~${targets.fiber}g). Adding vegetables, salad, fruits, or whole grains helps digestion.`
      });
    } else {
      analysisPoints.push({
        type: 'good',
        label: 'Good dietary fibre',
        detail: `${totalFiber}g supports smooth digestion and steady blood energy.`
      });
    }

    if (vegOrFruitCount === 0) {
      analysisPoints.push({
        type: 'insufficient',
        label: 'No fruits or vegetables logged yet',
        detail: 'Include at least 1–2 bowls of sabzi, salad, or fresh fruit today.'
      });
    } else {
      analysisPoints.push({
        type: 'good',
        label: `Fruit & vegetable portions included (${vegOrFruitCount})`,
        detail: 'Provides helpful vitamins, minerals, and antioxidants.'
      });
    }

    if (totalSugar > targets.sugarLimit) {
      analysisPoints.push({
        type: 'excessive',
        label: 'Sugar intake is on the higher side',
        detail: `~${totalSugar}g natural & added sugars logged (guide under ${targets.sugarLimit}g added).`
      });
    }
    if (totalSatFat > targets.satFatLimit) {
      analysisPoints.push({
        type: 'excessive',
        label: 'Saturated fat is high today',
        detail: `~${totalSatFat}g logged (guide under ${targets.satFatLimit}g) — lighter cooking or fewer fried snacks helps.`
      });
    }
    if (totalSodium > targets.sodiumLimit) {
      analysisPoints.push({
        type: 'excessive',
        label: 'Estimated salt/sodium is elevated',
        detail: `~${totalSodium}mg estimated from packaged snacks or richer gravies.`
      });
    }

    // Condition-aware gentle note
    const conditions = (profile?.medicalConditions || []).map((c) => c.toLowerCase());
    if (conditions.some((c) => c.includes('diabet')) && (totalSugar > 30 || totalCarbs > targets.carbs * 1.15)) {
      analysisPoints.push({
        type: 'excessive',
        label: 'Watch carbs & sugar (Diabetes profile note)',
        detail: 'Pairing carbs with protein/fibre and swapping sweet drinks for whole fruit or buttermilk helps steady sugar levels.'
      });
    }
    if (conditions.some((c) => c.includes('hypertension') || c.includes('bp')) && totalSodium > 1900) {
      analysisPoints.push({
        type: 'excessive',
        label: 'Watch sodium/salt (Blood Pressure profile note)',
        detail: 'Choosing fresh home-cooked meals over packaged snacks keeps sodium gentler.'
      });
    }

    const feedbackNotes = analysisPoints.slice(0, 3).map((p) => `${p.label}: ${p.detail}`);
    let summaryLabel = 'Well-balanced day of eating';
    if (balanceStatus === 'Moderately Balanced') summaryLabel = 'Mostly steady — small tweaks can help';
    else if (balanceStatus === 'Unbalanced') summaryLabel = 'Needs better nutritional balance today';

    return {
      totalCalories,
      totalProtein,
      totalCarbs,
      totalFats,
      totalSatFat,
      totalFiber,
      totalSugar,
      totalSodium,
      micronutrients: {
        calcium: Math.round(calcium),
        iron: Number(iron.toFixed(1)),
        potassium: Math.round(potassium),
        vitC: Math.round(vitC),
        incompleteCount
      },
      mealSlotCount,
      itemCount: mealList.length,
      byMealType,
      mealTotals,
      mealBreakdown,
      foodQuality,
      balanceStatus,
      intakeStatus,
      summaryLabel,
      analysisPoints,
      feedbackNotes,
      targets,
      hasLoggedMeals: true
    };
  }

  /**
   * Smart Food Alternative Finder respecting diet, verified allergies, and medical conditions.
   */
  const ALTERNATIVE_CATALOG = [
    {
      goal: 'sugar',
      replaces: ['mango juice', 'juice', 'biscuits', 'sweet', 'chocolate', 'mithai', 'soda', 'tea with sugar'],
      foodId: 'papaya',
      title: 'Fresh Fruit Bowl (Papaya, Apple or Guava)',
      why: 'Gives natural sweetness with dietary fibre so your energy stays steady instead of spiking and crashing.'
    },
    {
      goal: 'sugar',
      replaces: ['mango juice', 'sweet', 'soda', 'milkshake', 'juice'],
      foodId: 'buttermilk',
      title: 'Spiced Buttermilk (Chaas) or Tender Coconut Water',
      why: 'Refreshing and hydrating with minimal sugar compared to sweetened drinks or packaged juices.'
    },
    {
      goal: 'lowfat',
      replaces: ['samosa', 'chips', 'pakora', 'fish fry', 'fried', 'paratha'],
      foodId: 'sprouts',
      title: 'Moong Sprouts Salad with Lemon & Cucumber',
      why: 'Crunchy, filling, and very low in oil while giving plant protein and fibre.'
    },
    {
      goal: 'lowfat',
      replaces: ['fish fry', 'fried fish', 'fried chicken', 'pakora'],
      foodId: 'fish_grilled',
      title: 'Grilled or Steamed Fish (with turmeric & herbs)',
      why: 'Keeps the rich protein and healthy fats without the extra deep-frying oil.'
    },
    {
      goal: 'lowfat',
      replaces: ['samosa', 'chips', 'biscuits'],
      foodId: 'poha',
      title: 'Light Vegetable Poha or Idli with Sambar',
      why: 'Steamed or lightly cooked with much less saturated fat than deep-fried snacks.'
    },
    {
      goal: 'protein',
      replaces: ['biscuits', 'chips', 'white rice', 'bread'],
      foodId: 'besan_chilla',
      title: 'Besan Chilla or Moong Dal Chilla',
      why: 'Easy home-cooked savoury pancake packed with plant protein and fibre.'
    },
    {
      goal: 'protein',
      replaces: ['biscuits', 'chips', 'noodles', 'snack'],
      foodId: 'egg_boiled',
      title: '2 Boiled Eggs with Pepper',
      why: 'Quick ~12g protein snack that keeps you full much longer than refined snacks.'
    },
    {
      goal: 'protein',
      replaces: ['rice', 'snack', 'curry'],
      foodId: 'paneer_grilled',
      title: 'Grilled Paneer Cubes or Tofu Stir-fry',
      why: 'High-protein vegetarian option that pairs well with vegetables or chapati.'
    },
    {
      goal: 'protein',
      replaces: ['snack', 'chips'],
      foodId: 'almonds',
      title: 'A Handful of Almonds & Roasted Chana',
      why: 'Provides protein, healthy fats, and sustained energy between meals.'
    },
    {
      goal: 'fiber',
      replaces: ['white rice', 'rice', 'noodles', 'bread'],
      foodId: 'rice_brown',
      title: 'Brown Rice or Whole Wheat Chapati + Extra Salad',
      why: 'Doubles dietary fibre to improve digestion and prevent afternoon sluggishness.'
    },
    {
      goal: 'fiber',
      replaces: ['chips', 'biscuits', 'snack'],
      foodId: 'apple',
      title: 'Whole Apple or Guava with Skin',
      why: 'Rich in soluble fibre that supports gut comfort and steady fullness.'
    }
  ];

  function findFoodAlternatives(queryOrGoal, profile) {
    const q = (queryOrGoal || '').toLowerCase();
    const allergies = (profile?.allergies || []).map((a) => a.toLowerCase());
    const diet = (profile?.dietPreference || 'All').toLowerCase();
    const conditions = (profile?.medicalConditions || []).map((c) => c.toLowerCase());

    const isAllowed = (item) => {
      const food = getFoodById(item.foodId);
      if (!food) return true;
      // Strict allergen exclusion
      if (food.allergens.some((al) => allergies.some((ua) => ua.includes(al) || al.includes(ua)))) {
        return false;
      }
      // Diet preference filter
      if (diet.includes('vegan') && !food.diet.includes('vegan')) return false;
      if (diet.includes('vegetarian') && !diet.includes('veg')) return false;
      if (diet.includes('eggetarian') && !food.diet.includes('egg')) return false;
      return true;
    };

    let matches = ALTERNATIVE_CATALOG.filter(isAllowed).filter((alt) => {
      if (!q || q === 'all') return true;
      if (q.includes('sugar') || q.includes('sweet') || q.includes('diabetes')) return alt.goal === 'sugar' || alt.goal === 'fiber';
      if (q.includes('fat') || q.includes('fried') || q.includes('oil') || q.includes('cholesterol')) return alt.goal === 'lowfat';
      if (q.includes('protein')) return alt.goal === 'protein';
      if (q.includes('fiber') || q.includes('fibre') || q.includes('digestion')) return alt.goal === 'fiber';
      return (
        alt.replaces.some((r) => q.includes(r) || r.includes(q)) ||
        alt.title.toLowerCase().includes(q)
      );
    });

    if (matches.length === 0) {
      matches = ALTERNATIVE_CATALOG.filter(isAllowed).slice(0, 4);
    }

    return matches.map((alt) => {
      const food = getFoodById(alt.foodId);
      let medicalNote = '';
      if (conditions.some((c) => c.includes('diabet')) && (alt.goal === 'sugar' || alt.goal === 'fiber')) {
        medicalNote = 'Helpful for gentler blood-sugar balance compared to sugary or refined snacks.';
      } else if (conditions.some((c) => c.includes('pcos')) && (alt.goal === 'protein' || alt.goal === 'fiber')) {
        medicalNote = 'Protein + fibre combinations help support steady energy for PCOS management.';
      } else if (conditions.some((c) => c.includes('hypertension') || c.includes('bp')) && alt.goal === 'lowfat') {
        medicalNote = 'Lower in sodium and heavy oils than typical packaged or fried foods.';
      }
      return {
        ...alt,
        food,
        medicalNote
      };
    });
  }

  return {
    MEAL_TYPES,
    COOKING_METHODS,
    EXTRA_INGREDIENTS,
    FOODS,
    CUSTOM_CATEGORY_DEFAULTS,
    getFoodById,
    findBestFoodMatch,
    searchFoods,
    getUnitOptionsForFood,
    parseMealDescription,
    estimateMealItemMacros,
    getDailyNutritionTargets,
    summarizeDailyMeals,
    findFoodAlternatives
  };
})();
