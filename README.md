# Cloud9 - Weather Dashboard

[![Deploy to Netlify](https://github.com/leon-luna-ray/cloud9-weather/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/leon-luna-ray/cloud9-weather/actions/workflows/deploy.yml)
[![Netlify Status](https://api.netlify.com/api/v1/badges/d1e60ca6-6a13-464d-b3e1-1cecf262ff8c/deploy-status)](https://app.netlify.com/projects/cloud9-weather/deploys)
[![Website](https://img.shields.io/website?url=https%3A%2F%2Fcloud9.rayluna.app&label=website)](https://cloud9.rayluna.app/)
[![Last commit](https://img.shields.io/github/last-commit/leon-luna-ray/cloud9-weather/main)](https://github.com/leon-luna-ray/cloud9-weather/commits/main)
[![Node version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fleon-luna-ray%2Fcloud9-weather%2Fmain%2Fpackage.json&query=%24.engines.node&label=node&color=339933)](./package.json)

A weather dashboard for any city: current conditions and a 10-day forecast.

[🚀 https://cloud9.rayluna.app/](https://cloud9.rayluna.app/)

![Cloud9 Weather dashboard](./docs/images/cloud9-app.png)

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

## Technologies

- Vue.js, Pinia and VueUse
- Vite
- Tailwind CSS
- Netlify Functions
- GitHub Actions

## Links

- Live site: [https://cloud9.rayluna.app/](https://cloud9.rayluna.app/)
- Backup: [https://cloud9-weather.netlify.app/](https://cloud9-weather.netlify.app/)
- Repo: [https://github.com/leon-luna-ray/cloud9-weather/](https://github.com/leon-luna-ray/cloud9-weather/)

## Contact

Author: Ray Luna

- E-Mail: leon.luna.ray@gmail.com
- GitHub: [leon-luna-ray](https://github.com/leon-luna-ray/)
- Website: [https://www.rayluna.dev/](https://www.rayluna.dev/)
