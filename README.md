# Cloud9 - Weather Dashboard

Weather dashboard for searching weather data and forecast by city. Weather data is provided by the OpenWeather API, and place search by Open-Meteo.

The application allows the user to search for the weather by city name. The application will save the user's recent searches and load the previous search when the user returns to the app.

This is a Vue.js application. Weather requests go through a Netlify function that adds the OpenWeather API key on the server, so the key never reaches the browser.

[https://cloud9-weather.netlify.app/](https://cloud9-weather.netlify.app/)

[![Netlify Status](https://api.netlify.com/api/v1/badges/d1e60ca6-6a13-464d-b3e1-1cecf262ff8c/deploy-status)](https://app.netlify.com/projects/cloud9-weather/deploys)

## Setup

1. Get an API key from [openweathermap.org](https://openweathermap.org/api).
2. Create a `.env` file with:

   ```sh
   OWM_API_KEY=your-key
   ```

3. Install and run (Node version is in `.nvmrc`):

   ```sh
   pnpm install
   pnpm dev
   ```

   In development, Vite proxies `/api` to OpenWeather and adds the key.


## Technologies

- Vue.js
- Vite.js
- JavaScript
- HTML5
- CSS3
- TailwindCSS
- Netlify Functions
- GitHub Actions

## Image
![Screenshot](./public/img/cloud9-app.png)