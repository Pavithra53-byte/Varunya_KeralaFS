// Open-Meteo API utilities for Wayanad, Kerala
const LATITUDE = 11.685;
const LONGITUDE = 76.132;
const BASE_URL = "https://api.open-meteo.com/v1/forecast";

export interface WeatherData {
  hourly: {
    time: string[];
    temperature_2m: number[];
    precipitation: number[];
    relative_humidity_2m: number[];
    wind_speed_10m: number[];
  };
  current: {
    temperature_2m: number;
    precipitation: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
  };
}

export async function fetchWeatherData(): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(LATITUDE),
    longitude: String(LONGITUDE),
    hourly: "temperature_2m,precipitation,relative_humidity_2m,wind_speed_10m",
    current: "temperature_2m,precipitation,relative_humidity_2m,wind_speed_10m,weather_code",
    forecast_days: "7",
    timezone: "Asia/Kolkata",
  });

  const res = await fetch(`${BASE_URL}?${params}`);
  if (!res.ok) throw new Error("Failed to fetch weather data");
  return res.json();
}

export function classifyRainfall(mm: number): string {
  if (mm === 0) return "No rainfall";
  if (mm <= 1) return "Low";
  if (mm <= 5) return "Medium";
  return "High";
}

export function classifyRainfallColor(mm: number): string {
  if (mm === 0) return "hsl(210 20% 90%)";
  if (mm <= 1) return "hsl(200 70% 70%)";
  if (mm <= 5) return "hsl(210 80% 55%)";
  return "hsl(240 70% 45%)";
}

export function tempToColor(temp: number): string {
  // Map ~18-38°C to a cool-to-warm gradient
  const t = Math.max(0, Math.min(1, (temp - 18) / 20));
  if (t < 0.25) return `hsl(${200 - t * 80}, 70%, 55%)`;
  if (t < 0.5) return `hsl(${180 - (t - 0.25) * 360}, 80%, 50%)`;
  if (t < 0.75) return `hsl(${45 - (t - 0.5) * 60}, 90%, 52%)`;
  return `hsl(${15 - (t - 0.75) * 30}, 85%, 50%)`;
}

export interface DaySummary {
  date: string;
  dayLabel: string;
  avgTemp: number;
  minTemp: number;
  maxTemp: number;
  totalPrecip: number;
  rainfallClass: string;
}

export function computeDaySummaries(data: WeatherData): DaySummary[] {
  const summaries: DaySummary[] = [];
  const days = new Map<string, { temps: number[]; precips: number[] }>();

  data.hourly.time.forEach((t, i) => {
    const date = t.split("T")[0];
    if (!days.has(date)) days.set(date, { temps: [], precips: [] });
    const day = days.get(date)!;
    day.temps.push(data.hourly.temperature_2m[i]);
    day.precips.push(data.hourly.precipitation[i]);
  });

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  for (const [date, { temps, precips }] of days) {
    const d = new Date(date);
    const totalPrecip = precips.reduce((a, b) => a + b, 0);
    summaries.push({
      date,
      dayLabel: dayNames[d.getDay()],
      avgTemp: Math.round((temps.reduce((a, b) => a + b, 0) / temps.length) * 10) / 10,
      minTemp: Math.round(Math.min(...temps) * 10) / 10,
      maxTemp: Math.round(Math.max(...temps) * 10) / 10,
      totalPrecip: Math.round(totalPrecip * 10) / 10,
      rainfallClass: classifyRainfall(totalPrecip / 24), // avg hourly
    });
  }

  return summaries.slice(0, 7);
}
