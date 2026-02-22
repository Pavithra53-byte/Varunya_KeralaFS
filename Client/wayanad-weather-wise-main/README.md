# VARUNYA — AI Climate Intelligence Platform

VARUNYA is an AI-powered weather intelligence web application that combines real-time meteorological data with ConvLSTM deep learning predictions to provide accurate and visually intuitive climate forecasts.

Built as a Final Year Project.

---

## Live Features

- Real-time weather monitoring (Open-Meteo)
- ConvLSTM-based temperature prediction
- AI rainfall outlook
- Interactive weather analytics
- Location-based climate insights
- Fully responsive modern UI
- Fast Vite + React architecture

---

##  AI Component

The system uses a ConvLSTM (Convolutional LSTM) model trained on historical climate patterns to generate short-term temperature and rainfall forecasts.

**Pipeline:**

1. Satellite/weather data ingestion  
2. Spatial-temporal ConvLSTM modeling  
3. Forecast post-processing  
4. Visualization in React dashboard  

---

##  Tech Stack

### Frontend
- React + TypeScript
- Vite
- Tailwind CSS
- shadcn-ui
- Recharts

### Backend
- Python
- Flask
- TensorFlow / Keras (ConvLSTM)

### Deployment
- Vercel (Frontend)
- Local/Cloud Flask API

---

## Local Development

### 1️⃣ Frontend

```bash
cd Client/wayanad-weather-wise-main
npm install
npm run dev