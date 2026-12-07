# BODYVERSE — Your Life. Your Body. Your Health.

> **"Your daily lifestyle affects your body. BODYVERSE helps you understand the connection."**  
> Built for **BETATHON 2026** (Fitness Track)

---

## Overview

**BODYVERSE** is a simple, everyday-friendly wellness platform powered by an underlying **Human Digital Twin** engine. Instead of overwhelming users with medical jargon, manual calorie math, or complex dashboards, BODYVERSE translates everyday meals and habits into clear, plain-English insights across six interconnected body systems:

`EVERYDAY MEALS & HABITS → INTERNAL BODY RESPONSE → HOW YOU FEEL → SIMPLE DAILY TIPS`

---

## Key Enhancements & Implemented Features

1. **Welcoming, Jargon-Free Landing Page**:
   - Immediately explains: *"Your daily lifestyle affects your body. BODYVERSE helps you understand the connection."*
   - Clear 3-step *How It Works* guide, everyday benefits, interactive clean human body illustration (without distracting scores), prominent **Get Started** CTA, and **Access My Profile** options (including JSON backup restore and 14-day Sample Profile).
2. **Simplified Experience & Clean Wellness Design**:
   - Streamlined 6-item navigation (**Home**, **My Body**, **Log Today**, **Progress**, **Daily Tips**, **Profile**) with a bright, approachable interface across desktop, tablet, and mobile.
   - Replaces technical user-facing terminology (like "Digital Twin") with friendly language (**My Body**, **Today’s Body Balance**), while preserving the Human Digital Twin architecture underneath (`js/twinEngine.js`) and in a collapsible BETATHON 2026 technical note on the Profile page.
3. **My Body — Interactive 6-System Body Visualization**:
   - Interactive SVG showing **Nervous, Respiratory, Cardiovascular, Digestive, Muscular, and Skeletal** systems.
   - Clicking any system explains **What It Does**, **Daily Habits That Affect It**, **Connected Body Systems**, and **Personalized Insights** in plain English, alongside an optional **Test "What-If" Habit Changes** sandbox, **How Habits Affect You**, and **How Systems Connect** views.
   - Explicitly labels habit-based estimates vs. real physiological measurements.
4. **Smart Nutrition Analysis (`data/foodDatabase.js` & `components/NutritionTracker.js`)**:
   - Users never enter protein, carbohydrate, fat, or quality scores manually.
   - Instead, users select **Meal Type** (*Breakfast, Lunch, Snacks, Dinner*), pick or search **64+ common Indian & everyday foods** (*Idli, Dosa, Chapati, Rice, Dal, Sambar, Sabzi, Fruits, Eggs, Milk, Curd, Paneer, Chicken, Fish, Nuts*, plus custom food fallback and 1-click meal combos), choose **Quantity & Portion Size**, and optionally adjust **Cooking Method** and **Extra Ingredients**.
   - Automatically estimates and displays **Calories**, **Protein**, **Carbohydrates**, **Fats**, and plain-English meal balance feedback, feeding directly into the 6-system engine.
5. **Progress, Real Measurements & Daily Tips**:
   - Tracks multi-day trends, compares any two days side-by-side, and separates **Estimated from Habits**, **How I Feel**, and **Real Measurements** (weight, waist, resting pulse).
   - Transparent rule-based Daily Tips explaining *why* each tip was suggested and *what to do today*.

---

## Project Structure

- `index.html` — Entry HTML loading React 18, Babel Standalone, Tailwind CSS, Chart.js, and BODYVERSE modules
- `css/styles.css` — Clean, bright wellness theme & responsive styling
- `data/foodDatabase.js` — 64+ Indian & everyday foods, cooking/extra modifiers, and automatic macronutrient & balance analyzer
- `data/demoData.js` — 6-system plain-English knowledge base, habit impact scenarios, system pathways, and 14-day Indian meal + lifestyle dataset
- `js/storage.js` — LocalStorage persistence (`bodyverse_v1_state`) with automatic meal-to-macro syncing
- `js/twinEngine.js` — Underlying Human Digital Twin rule-based engine translating habits and meals into system insights & tips
- `components/Icons.js` — Crisp inline SVG icon library
- `components/Charts.js` — Clean Chart.js wrappers (`LineTrendChart`, `BarComparisonChart`)
- `components/AnatomyTwinSVG.js` — Clean interactive 6-system human body illustration
- `components/NutritionTracker.js` — Smart Nutrition Analysis UI
- `components/LandingAndOnboarding.js` — Landing page, existing-user profile access/restore modal, and onboarding setup
- `components/CorePages.js` — Home, My Body, and Log Today pages
- `components/InnovationPages.js` — How Habits Affect You, How Systems Connect, and Measurements & How I Feel sections
- `components/InsightsAndProfilePages.js` — Progress, Daily Tips, and Profile pages
- `app.js` — Application shell, 6-item responsive navigation, and notifications
- `start_server.py` & `run.bat` — Zero-install local server launchers

---

## How to Run

1. Open a terminal in the project folder and run:
   ```powershell
   python start_server.py
   ```
   Or double-click `run.bat`.
2. Open `http://localhost:3000` in your browser.
