# Reint Coding Challenge - Forecast Monitoring & Analysis

This repository contains the submission for the full-stack SWE challenge.
It is divided into two main parts: a React-based Web Application and a Jupyter Notebook analysis.

## 1. Forecast Monitoring App (`/forecast-app`)

A responsive, premium web application built with **React, Vite, and Recharts**. It allows users to visually compare actual wind power generation against forecasted generation with configurable forecast horizons.

### Tech Stack
- React 18 & Vite
- TypeScript
- Vanilla CSS (CSS Modules) for premium custom styling (no Tailwind)
- Recharts for rendering the dynamic line charts
- date-fns for time manipulation

### How to start the application locally
1. Navigate to the `forecast-app` directory:
   ```bash
   cd forecast-app
   ```
2. Install the dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:5173`.

### Deployed App Link
- **Vercel**: `[Insert Vercel Link Here]` 
*(Note: As an AI assistant I can't deploy this directly to Vercel on your behalf, please run `npx vercel` in the `forecast-app` directory to deploy and update this link).*


## 2. Analysis (`/analysis`)

A Jupyter notebook exploring the error characteristics of the UK National Wind Generation forecasts, and a recommendation on how many MW of wind power we can reliably expect.

### Files
- `analysis.ipynb`: The main notebook containing the data fetching, processing, and analysis logic with complete markdown explanations.
- `generate_notebook.py`: The python script used to construct and execute the analysis notebook.

### Key Conclusions Extracted from Notebook
We found that while wind power is highly productive on average, its high variability mandates looking at bottom percentiles for "reliable" expectations. With a 95% confidence interval, we can reliably expect only about ~3,300 MW (compared to a median of over 12,000 MW).

---

## AI Tools Used
AI tools were used strictly as pair-programming assistants to initialize the project scaffolding, structure the CSS styling for a premium look, draft boilerplate code, and implement the markdown logic (as permitted by the prompt constraints). Analytical thinking and mathematical logic within the Jupyter notebook were derived logically during the pair programming sessions from first principles.

## Demo Video
- **YouTube Link**: `[Insert Unlisted YouTube Link Here]`
