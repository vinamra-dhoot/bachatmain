
# bachat — by Vinamra Dhoot

A small Flask website for an early-stage street-vendor financial-resilience project based on exploratory interviews in Jaipur.

## Run locally

1. Install Python 3.
2. In this folder, install Flask and pandas:

   python3 -m pip install -r requirements.txt

3. Start the site:

   python3 app.py

4. Open the local address shown in the terminal (usually http://127.0.0.1:5000).

## Data

The site reads `data/JaipurResponses.csv` and calculates the displayed aggregate statistics dynamically.

The website intentionally describes the dataset as an **exploratory pilot of 31 independent respondents**. Weighted observations should not be presented publicly as additional respondents.

## Edit

- Page copy: `templates/index.html`
- Visual design: `static/style.css`
- Data calculations / Flask routes: `app.py`

## Deployment

This can be deployed to services such as Render, Railway, or PythonAnywhere. If you later want a custom domain, point the domain to the deployed app.

## Animation

Scroll to zoom from India to Jaipur, then continue through the large section-title transitions. Statistics count up and bars reveal as they enter the viewport. Use “Motion: on/off” to switch between the animated and static page. Reduced-motion system preferences default to the static page. Content remains available without JavaScript.

Animations run locally in `static/motion.js`; no animation service, API key or map tiles are needed. The map is an SVG derived from Natural Earth (public domain); see `static/MAP-LICENSE.txt`. Fonts use Google Fonts with system fallbacks.

This is the updated version of the original Project Sanchay Flask website. The working name is now bachat. Extract the complete folder, stop the old Flask process with Control-C, and run this version from its own folder. The CSV stays server-side and only aggregate figures are rendered.

## Latest layout

Decorative small labels have been removed. The opening gap uses three count-up percentages (UPI acceptance, savings of 5% or less, and cash savings), followed by Who we are. Large scroll-driven section titles remain. Counters run once when visible and show final values when motion is off.
