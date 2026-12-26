THE GRAND LAWN — DEMO WEBSITE PACKAGE

HOW TO USE
1. Keep index.html and the assets folder together.
2. Upload the complete folder contents to your web host.
3. Open index.html through your hosting URL.

VIDEO EXPERIENCE
- The opening plays assets/intro-concert.mp4 once.
- The scroll tour is drawn from the 480 frames in assets/tour/ (from your venue tour video). Keep the folder with index.html.
- assets/journey.js is ready to run. Source: src/journey.js (npm i gsap lenis esbuild to rebuild).
- The tour footage is AI-generated and illustrative, not footage of a real venue.

IMPORTANT
This is a fictional demo website. Replace the demo address, phone number, venue facts, domain, and sample reviews before publishing. The .example canonical URL is a placeholder.

THE LIVING CELEBRATION EXPERIENCE (scroll journey)
- assets/journey.js is the ready-to-run 3D scene (Three.js + GSAP). No build step is needed to host the site.
- Source: src/journey.js. After editing: npm i three gsap esbuild, then
  npx esbuild src/journey.js --bundle --minify --format=iife --outfile=assets/journey.js
- The 3D venue is an illustrative visualisation, not a measured model of a real site.
- Visitors with reduced motion enabled, or without WebGL 2, see a still hero and the normal page.
