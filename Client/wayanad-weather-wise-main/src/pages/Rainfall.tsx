import { useWeatherData } from "@/hooks/useWeatherData";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { WayanadHeatmap } from "@/components/WayanadHeatmap";
import { computeDaySummaries, classifyRainfall, classifyRainfallColor } from "@/lib/api";
import { CloudRain, CloudOff, CloudDrizzle, CloudLightning } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
} from "recharts";

const rainfallIcons: Record<string, typeof CloudRain> = {
  "No rainfall": CloudOff,
  "Low": CloudDrizzle,
  "Medium": CloudRain,
  "High": CloudLightning,
};

export default function Rainfall() {
  const { data, isLoading, error } = useWeatherData();

  if (isLoading) return <LoadingSpinner />;
  if (error || !data) {
    return <p className="text-destructive p-8">Failed to load rainfall data.</p>;
  }

  const summaries = computeDaySummaries(data);

  const hourlyData = data.hourly.time.slice(0, 48).map((t, i) => ({
    time: new Date(t).toLocaleTimeString("en-IN", { hour: "2-digit", hour12: true }),
    date: new Date(t).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
    precip: data.hourly.precipitation[i],
    classification: classifyRainfall(data.hourly.precipitation[i]),
  }));

  let cumulative = 0;
  const cumulativeData = hourlyData.map((d) => {
    cumulative += d.precip;
    return { ...d, cumulative: Math.round(cumulative * 10) / 10 };
  });

  // Heatmap points for map
  const heatmapPoints = data.hourly.time.slice(0, 48).map((_, i) => ({
    lat: 11.685,
    lng: 76.132,
    intensity: data.hourly.precipitation[i],
  }));

  const classColors: Record<string, string> = {
    "No rainfall": "bg-muted text-muted-foreground",
    "Low": "bg-primary/10 text-primary",
    "Medium": "bg-climate-rain/10 text-climate-rain",
    "High": "bg-destructive/10 text-destructive",
  };

  const total48h = Math.round(hourlyData.reduce((sum, d) => sum + d.precip, 0) * 10) / 10;
  const maxHourly = Math.max(...hourlyData.map(d => d.precip));
  const rainyHours = hourlyData.filter(d => d.precip > 0).length;

  return (
    <div className="space-y-8 p-1">
      <div className="space-y-2 animate-fade-in">
        <h1 className="text-3xl font-bold font-display text-foreground">Rainfall Analysis</h1>
        <p className="text-muted-foreground">Precipitation forecasts and probability for Wayanad</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-in">
        <div className="glass-card rounded-xl p-5 text-center">
          <p className="text-xs text-muted-foreground mb-1">48h Total Precipitation</p>
          <p className="text-2xl font-bold font-display text-foreground">{total48h} <span className="text-sm font-normal text-muted-foreground">mm</span></p>
        </div>
        <div className="glass-card rounded-xl p-5 text-center">
          <p className="text-xs text-muted-foreground mb-1">Peak Hourly Rate</p>
          <p className="text-2xl font-bold font-display text-foreground">{maxHourly} <span className="text-sm font-normal text-muted-foreground">mm/h</span></p>
        </div>
        <div className="glass-card rounded-xl p-5 text-center">
          <p className="text-xs text-muted-foreground mb-1">Rainy Hours (48h)</p>
          <p className="text-2xl font-bold font-display text-foreground">{rainyHours} <span className="text-sm font-normal text-muted-foreground">/ 48</span></p>
        </div>
      </div>

      {/* Hourly Bar Chart */}
      <div className="glass-card rounded-xl p-6 animate-fade-in">
        <h3 className="text-lg font-semibold font-display mb-4">48-Hour Precipitation Forecast</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={hourlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 20%, 90%)" />
              <XAxis dataKey="time" tick={{ fontSize: 10 }} interval={5} stroke="hsl(210, 15%, 50%)" />
              <YAxis tick={{ fontSize: 11 }} stroke="hsl(210, 15%, 50%)" unit="mm" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(0, 0%, 100%)",
                  border: "1px solid hsl(210, 20%, 90%)",
                  borderRadius: "8px",
                  fontSize: 12,
                }}
                formatter={(value: number) => [`${classifyRainfall(value)} (${value} mm)`, "Rainfall"]}
              />
              <Bar dataKey="precip" fill="hsl(210, 80%, 55%)" radius={[4, 4, 0, 0]} name="Precipitation" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Cumulative Rainfall */}
      <div className="glass-card rounded-xl p-6 animate-fade-in" style={{ animationDelay: "50ms" }}>
        <h3 className="text-lg font-semibold font-display mb-4">Cumulative Rainfall (48h)</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={cumulativeData}>
              <defs>
                <linearGradient id="rainGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(210, 80%, 55%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(210, 80%, 55%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 20%, 90%)" />
              <XAxis dataKey="time" tick={{ fontSize: 10 }} interval={5} stroke="hsl(210, 15%, 50%)" />
              <YAxis tick={{ fontSize: 11 }} stroke="hsl(210, 15%, 50%)" unit="mm" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(0, 0%, 100%)",
                  border: "1px solid hsl(210, 20%, 90%)",
                  borderRadius: "8px",
                  fontSize: 12,
                }}
              />
              <Area type="monotone" dataKey="cumulative" stroke="hsl(210, 80%, 55%)" fill="url(#rainGrad)" strokeWidth={2} name="Cumulative (mm)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Rainfall Predictions*/}
      <div className="glass-card rounded-xl p-6 animate-fade-in" style={{ animationDelay: "100ms" }}>
        <h3 className="text-lg font-semibold font-display mb-4">Rainfall Predictions</h3>
        <div className="grid grid-cols-5 gap-3">
          {summaries.slice(0, 5).map((day) => {
            const cls = classifyRainfall(day.totalPrecip / 24);
            const IconComp = rainfallIcons[cls] || CloudOff;
            return (
              <div key={day.date} className="text-center space-y-3 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                <p className="text-xs font-medium text-muted-foreground">{day.dayLabel}</p>
                <p className="text-[10px] text-muted-foreground">{day.date.slice(5)}</p>
                <div className="flex justify-center">
                  <IconComp className="h-6 w-6 text-muted-foreground" />
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium inline-block ${classColors[cls]}`}>
                  {cls}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex gap-4 justify-center flex-wrap">
          {Object.entries(classColors).map(([label, cls]) => (
            <div key={label} className="flex items-center gap-1.5">
              <span className={`w-3 h-3 rounded-full ${cls.split(" ")[0]}`} />
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Wayanad Map Heatmap */}
      <WayanadHeatmap
        title="Rainfall Intensity — Wayanad Region"
        points={heatmapPoints}
        colorScale="rainfall"
      />
    </div>
  );
}
