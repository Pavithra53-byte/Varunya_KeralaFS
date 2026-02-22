import { useWeatherData } from "@/hooks/useWeatherData";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { WayanadHeatmap } from "@/components/WayanadHeatmap";
import { computeDaySummaries, tempToColor } from "@/lib/api";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

export default function Temperature() {
  const { data, isLoading, error } = useWeatherData();

  if (isLoading) return <LoadingSpinner />;
  if (error || !data) {
    return <p className="text-destructive p-8">Failed to load temperature data.</p>;
  }

  const summaries = computeDaySummaries(data);

  const hourlyData = data.hourly.time.slice(0, 48).map((t, i) => ({
    time: new Date(t).toLocaleTimeString("en-IN", { hour: "2-digit", hour12: true }),
    date: new Date(t).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
    temp: data.hourly.temperature_2m[i],
  }));

  // Heatmap points for Wayanad map
  const heatmapPoints = data.hourly.time.slice(0, 48).map((_, i) => ({
    lat: 11.685,
    lng: 76.132,
    intensity: data.hourly.temperature_2m[i],
  }));

  return (
    <div className="space-y-8 p-1">
      <div className="space-y-2 animate-fade-in">
        <h1 className="text-3xl font-bold font-display text-foreground">Temperature Analysis</h1>
        <p className="text-muted-foreground">Hourly forecasts and 5-day trends for Wayanad</p>
      </div>

      {/* Hourly Chart */}
      <div className="glass-card rounded-xl p-6 animate-fade-in">
        <h3 className="text-lg font-semibold font-display mb-4">48-Hour Temperature Forecast</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={hourlyData}>
              <defs>
                <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(15, 85%, 55%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(15, 85%, 55%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 20%, 90%)" />
              <XAxis dataKey="time" tick={{ fontSize: 10 }} interval={5} stroke="hsl(210, 15%, 50%)" />
              <YAxis tick={{ fontSize: 11 }} stroke="hsl(210, 15%, 50%)" unit="°C" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(0, 0%, 100%)",
                  border: "1px solid hsl(210, 20%, 90%)",
                  borderRadius: "8px",
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="temp"
                stroke="hsl(15, 85%, 55%)"
                fill="url(#tempGrad)"
                strokeWidth={2}
                name="Temperature (°C)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/*Next 5 day Predictions*/}
      <div className="glass-card rounded-xl p-6 animate-fade-in" style={{ animationDelay: "100ms" }}>
        <h3 className="text-lg font-semibold font-display mb-4">Next 5 day Predictions</h3>
        <div className="grid grid-cols-5 gap-3">
          {summaries.slice(0, 5).map((day) => (
            <div key={day.date} className="text-center space-y-1 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
              <p className="text-xs font-medium text-muted-foreground">{day.dayLabel}</p>
              <p className="text-2xl font-bold font-display text-foreground">{day.avgTemp}°</p>
              <p className="text-xs text-muted-foreground">{day.minTemp}° – {day.maxTemp}°</p>
            </div>
          ))}
        </div>
      </div>

      {/* Wayanad Map Heatmap */}
      <WayanadHeatmap
        title="Temperature Heatmap — Wayanad Region"
        points={heatmapPoints}
        colorScale="temperature"
      />
    </div>
  );
}
