# Cloud9 Weather

[![Deploy](https://github.com/leon-luna-ray/cloud9-weather/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/leon-luna-ray/cloud9-weather/actions/workflows/deploy.yml)
[![Netlify Status](https://api.netlify.com/api/v1/badges/d1e60ca6-6a13-464d-b3e1-1cecf262ff8c/deploy-status)](https://app.netlify.com/projects/cloud9-weather/deploys)

A weather dashboard for any city: current conditions, the next 24 hours, and a 10-day forecast.

[🚀 https://cloud9-weather.netlify.app/](https://cloud9-weather.netlify.app/)

![Cloud9 Weather dashboard](./public/img/cloud9-app.png)

## Features

- **Search:** suggests cities as you type, with keyboard support.
- **Your location:** one tap loads the weather where you are.
- **Recent cities:** your last 10 cities stay one tap away, and the latest one loads when you return.
- **Current conditions:** feels like, humidity, wind, visibility, pressure, UV index, sunrise and sunset, in the city's local time.
- **Hourly chart:** temperature and chance of rain for the next 24 hours.
- **10-day forecast:** highs, lows, rain, wind and humidity.
- **Units:** switch between °C and °F.
- **Background:** changes with the weather and time of day, and stays still if your device is set to reduce motion.

Recent cities, units and your location are saved in your browser's local storage.

## How it works

| Data | Source | Requested from |
| --- | --- | --- |
| Current conditions | [OpenWeather](https://openweathermap.org/api) | A Netlify function at `/api/weather` |
| Hourly, daily and UV | [Open-Meteo](https://open-meteo.com/) | The browser |
| City suggestions | [Open-Meteo geocoding](https://open-meteo.com/en/docs/geocoding-api) | The browser |

The [function](./netlify/functions/weather.mjs) adds the OpenWeather API key on the server, so the key never reaches the browser. It also caches each result for 10 minutes and limits each visitor to 30 requests a minute.

Security and cache headers are set in [`public/_headers`](./public/_headers). If the app needs to load something from a new domain, add it to the `Content-Security-Policy` there.

## Setup

You need [pnpm](https://pnpm.io/installation) and the Node version in `.nvmrc`.

1. Get an API key from [openweathermap.org](https://openweathermap.org/api).
2. Create a `.env` file:

   ```sh
   OWM_API_KEY=your-key
   ```

3. Install and run:

   ```sh
   nvm install
   pnpm install
   pnpm dev
   ```

In development, Vite stands in for the Netlify function: it proxies `/api` to OpenWeather and adds the key.

## Deployment

Pushing to `main` builds the app and deploys it to Netlify with [GitHub Actions](./.github/workflows/deploy.yml). The workflow uses these settings from the `production` environment:

| Name | Type |
| --- | --- |
| `OWM_API_KEY` | Secret |
| `NETLIFY_AUTH_TOKEN` | Secret |
| `NETLIFY_SITE_ID` | Variable |

## Technologies

- Vue.js, Pinia and VueUse
- Vite
- Tailwind CSS
- Netlify Functions
- GitHub Actions

## Contact

Author: Ray Luna

If you have any questions about the repo, open an issue or contact me directly at:

- E-Mail: leon.luna.ray@gmail.com
- GitHub: [leon-luna-ray](https://github.com/leon-luna-ray)
