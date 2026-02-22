import {
  Thermometer,
  Droplets,
  Wind,
  CloudRain,
  MapPin,
  Sun,
  Cloud,
  CloudSun,
  CloudLightning,
  TrendingUp,
  TrendingDown,
  Minus,
  Brain,
} from "lucide-react";
import { useEffect, useState } from "react";
import { WeatherCard } from "@/components/WeatherCard";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useWeatherData } from "@/hooks/useWeatherData";
import { computeDaySummaries } from "@/lib/api";
import { generatePredictions, AIPrediction } from "@/lib/prediction";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

/* ---------------- Weather helpers ---------------- */

function getWeatherIcon(temp: number, precip: number) {
  if (precip > 10) return CloudLightning;
  if (precip > 2) return CloudRain;
  if (precip > 0) return Cloud;
  if (temp > 30) return Sun;
  return CloudSun;
}

function getWeatherDescription(code: number): string {
  if (code <= 1) return "Clear sky";
  if (code <= 3) return "Partly cloudy";
  if (code <= 48) return "Foggy";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rainy";
  if (code <= 77) return "Snowy";
  if (code <= 82) return "Rain showers";
  if (code <= 86) return "Snow showers";
  return "Thunderstorm";
}

/* ================= COMPONENT ================= */

const Index = () => {
  const { data, isLoading, error } = useWeatherData();

  const [predictions, setPredictions] = useState<AIPrediction[]>([]);
  const [aiLoading, setAiLoading] = useState(true);

  /* 🔥 Load ConvLSTM predictions */
  useEffect(() => {
    const loadPredictions = async () => {
      try {
        if (!data?.current?.temperature_2m) return;

        const ai = await generatePredictions(
          data.current.temperature_2m
        );

        setPredictions(ai);
      } catch (err) {
        console.error("Prediction load failed:", err);
        setPredictions([]);
      } finally {
        setAiLoading(false);
      }
    };

    loadPredictions();
  }, [data]);

  /* ---------------- Loading states ---------------- */

  if (isLoading) return <LoadingSpinner />;

  if (error || !data) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-destructive">
          Failed to fetch weather data. Please try again.
        </p>
      </div>
    );
  }

  const current = data.current;
  const summaries = computeDaySummaries(data);

  /* ---------------- Hourly chart ---------------- */

  const hourlyData = data.hourly.time.slice(0, 24).map((t, i) => ({
    time: new Date(t).toLocaleTimeString("en-IN", {
      hour: "numeric",
      hour12: true,
    }),
    temp: data.hourly.temperature_2m[i],
  }));

  const now = new Date();
  const timeStr = now.toLocaleString("en-IN", {
    weekday: "long",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  const WeatherIconComp = getWeatherIcon(
    current.temperature_2m,
    current.precipitation
  );
  const weatherDesc = getWeatherDescription(current.weather_code);

  /* ================= UI ================= */

  return (
    <div className="space-y-6 p-1">
      {/* ================= HERO ================= */}
      <div className="glass-card rounded-2xl p-8 animate-fade-in relative overflow-hidden">
        <div className="absolute inset-0 gradient-primary opacity-[0.03]" />

        <div className="relative">
          <div className="flex items-start justify-between">
            {/* LEFT */}
            <div className="flex items-center gap-6">
              <WeatherIconComp
                className="h-16 w-16 text-climate-sun"
                strokeWidth={1.5}
              />

              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-6xl font-bold font-display text-foreground">
                    {Math.round(current.temperature_2m)}
                  </span>
                  <span className="text-2xl text-muted-foreground font-display">
                    °C
                  </span>
                </div>

                <div className="flex gap-4 mt-1 text-sm text-muted-foreground">
                  <span>Precipitation: {current.precipitation} mm</span>
                  <span>
                    Humidity: {current.relative_humidity_2m}%
                  </span>
                  <span>Wind: {current.wind_speed_10m} km/h</span>
                </div>
              </div>
            </div>

            {/* RIGHT */}
            <div className="text-right">
              <h2 className="text-xl font-bold font-display text-foreground flex items-center justify-end gap-1.5">
                <MapPin className="h-4 w-4" />
                Wayanad, Kerala
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {timeStr}
              </p>
              <p className="text-sm text-muted-foreground">
                {weatherDesc}
              </p>
            </div>
          </div>

          {/* ===== Hourly Chart ===== */}
          <div className="mt-6 h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyData}>
                <defs>
                  <linearGradient
                    id="homeTempGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <XAxis
                  dataKey="time"
                  tick={{ fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  interval={2}
                />
                <YAxis hide />
                <Tooltip
                  formatter={(v: number) => [`${v}°C`, "Temperature"]}
                />

                <Area
                  type="monotone"
                  dataKey="temp"
                  stroke="#f59e0b"
                  fill="url(#homeTempGrad)"
                  strokeWidth={2.5}
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ================= CURRENT METRICS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <WeatherCard
          title="Temperature"
          value={current.temperature_2m}
          unit="°C"
          icon={Thermometer}
          gradient="gradient-warm"
          delay={0}
        />
        <WeatherCard
          title="Precipitation"
          value={current.precipitation}
          unit="mm"
          icon={CloudRain}
          gradient="gradient-rain"
          delay={100}
        />
        <WeatherCard
          title="Humidity"
          value={current.relative_humidity_2m}
          unit="%"
          icon={Droplets}
          gradient="gradient-primary"
          delay={200}
        />
        <WeatherCard
          title="Wind Speed"
          value={current.wind_speed_10m}
          unit="km/h"
          icon={Wind}
          gradient="gradient-primary"
          delay={300}
        />
      </div>

      {/* ================= CONVLSTM AI ================= */}
      <div className="glass-card rounded-xl p-6 animate-fade-in">
        <div className="flex items-center gap-2 mb-4">
          <Brain className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold font-display text-foreground">
            ConvLSTM Predictions
          </h2>
          <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
            AI Model
          </span>
        </div>

        <p className="text-xs text-muted-foreground mb-4">
          Extended forecast using spatial-temporal deep learning patterns
        </p>

        {aiLoading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-5 gap-3">
            {predictions.map((pred) => {
              const TrendIcon =
                pred.trend === "rising"
                  ? TrendingUp
                  : pred.trend === "falling"
                  ? TrendingDown
                  : Minus;

              return (
                <div
                  key={pred.date}
                  className="text-center space-y-2 p-4 rounded-xl bg-muted/50 border border-border/30 hover:bg-muted transition-colors"
                >
                  <p className="text-xs font-bold text-muted-foreground uppercase">
                    {pred.dayLabel}
                  </p>

                  <p className="text-xl font-bold font-display text-foreground">
                    {pred.predictedTemp}°
                  </p>

                  <TrendIcon className="h-3.5 w-3.5 mx-auto text-muted-foreground" />

                  {pred.predictedRainfall > 0 && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-climate-rain/10 text-climate-rain inline-block">
                      {pred.predictedRainfall.toFixed(1)} mm
                    </span>
                  )}

                  <div className="text-[10px] text-muted-foreground">
                    {pred.confidence}% confidence
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;