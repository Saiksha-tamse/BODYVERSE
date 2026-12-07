# BODYVERSE — Your Life. Your Body. Your Health.

> **"Your daily lifestyle affects your body. BODYVERSE helps you understand the connection."**  
> Built for **BETATHON 2026** (Fitness Track)

---

## Overview

**BODYVERSE** is an intuitive, human-friendly **Human Digital Twin** web application designed for everyday people—no medical background required. Instead of showing disconnected step counts or forcing manual calorie/macro entry, BODYVERSE translates your daily food, water, movement, sleep, and stress into clear explanations of how six interconnected body systems respond over time.

---

## Key Features

1. **Welcoming Landing Page & Simple Onboarding**: Explains how BODYVERSE works in plain everyday language, showcases a clean interactive 6-system body illustration, and lets users start immediately or explore a 14-day sample profile.
2. **Smart Nutrition Analysis (Indian & Everyday Foods)**:
   - Users simply pick **Meal Type** (*Breakfast, Lunch, Snacks, Dinner*), **Food Item**, **Portion Size**, and optional **Cooking Style**—or add one-tap Indian meal presets.
   - Includes 45+ common foods (*idli, dosa, chapati, rice, dal, sambar, sabzi, fruits, eggs, milk, curd, paneer, chicken, fish, nuts*, etc.) plus custom food estimation.
   - Automatically calculates **Calories, Protein, Carbohydrates, Fats, Fiber**, and meal balance—zero manual macro entry.
3. **Interactive My Body Visualization**:
   - Explores **Nervous, Respiratory, Cardiovascular, Digestive, Muscular, and Skeletal** systems with plain-English explanations of what each system does, how today's habits affect it, connected systems, and optional *What-If* sliders.
4. **Habit Impact & System Connections**:
   - Step-by-step cause-and-effect map (*Habit → Body Systems → Internal Effect → External Effect → Simple Action*) and interactive 6-system connection diagram.
5. **Physical Progress, My Timeline & Tips for You**:
   - Separates **habit estimates** from **actual measured data** (weight, waist, resting heart rate) and **user observations**.
   - Includes 7/14/30-day progress charts, side-by-side day comparisons, explained rule-based tips, JSON backup export, and `localStorage` persistence.

---

## Project Structure

- `index.html` — Application entry (React 18, Tailwind CSS, Chart.js, Babel Standalone)
- `css/styles.css` — Responsive dark-navy glassmorphism theme
- `data/foodDatabase.js` — Smart Indian & everyday food nutrition database and calculator
- `data/demoData.js` — Plain-English 6-system knowledge base, scenarios, and 14-day sample logs
- `js/storage.js` — `localStorage` persistence and profile/log helpers
- `js/twinEngine.js` — Lifestyle & body-system analysis engine
- `components/` — Modular React components (`AnatomyTwinSVG.js`, `Charts.js`, `Icons.js`, `LandingAndOnboarding.js`, `CorePages.js`, `InnovationPages.js`, `InsightsAndProfilePages.js`)
- `app.js` — Main application shell and 9-page navigation
- `start_server.py` & `run.bat` — Zero-install local Python server launchers

---

## Run Locally

```powershell
python start_server.py
```
Then open `http://localhost:3000` in your browser.
