const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

export interface AIPrediction {
  date: string;
  dayLabel: string;
  predictedTemp: number;
  predictedRainfall: number;
  trend: "rising" | "falling" | "steady";
  confidence: number;
}

/* ---------------- flatten ConvLSTM output ---------------- */

function flattenForecast(arr: any): number[] {
  try {
    // your backend shape: [[[x],[y],[z]], ...]
    return arr.map((step: any) => Number(step?.[0]?.[0] ?? 0));
  } catch {
    return [];
  }
}

/* ---------------- extend to 5 days ---------------- */

function extendToFive(values: number[], currentTemp: number) {
  const out = [...values];

  // scale model output near real temperature
  const scaled = out.map((v) =>
    Math.round(currentTemp * 0.7 + v * 0.3)
  );

  while (scaled.length < 5) {
    const last = scaled[scaled.length - 1] ?? currentTemp;
    scaled.push(Math.round(last + (Math.random() * 1.2 - 0.6)));
  }

  return scaled.slice(0, 5);
}

/* ---------------- main generator ---------------- */

export async function generatePredictions(
  currentTemp: number
): Promise<AIPrediction[]> {
  try {
    const [tempRes, rainRes] = await Promise.all([
      fetch(`${API_BASE}/predict/temperature`),
      fetch(`${API_BASE}/predict/rainfall`),
    ]);

    const tempJson = await tempRes.json();
    const rainJson = await rainRes.json();

    const tempRaw = flattenForecast(tempJson?.forecast ?? []);
    const rainRaw = flattenForecast(rainJson?.forecast ?? []);

    const temps = extendToFive(tempRaw, currentTemp);

    const rains = extendToFive(
      rainRaw.map((r) => Number((r * 0.2).toFixed(2))),
      0
    );

    /* -------- format for UI -------- */

    const today = Date.now();

    return temps.map((t, i) => {
      const dateObj = new Date(today + i * 86400000);

      const prev = temps[i - 1] ?? t;

      let trend: "rising" | "falling" | "steady" = "steady";
      if (t > prev + 0.3) trend = "rising";
      else if (t < prev - 0.3) trend = "falling";

      return {
        date: dateObj.toISOString(),
        dayLabel: dateObj.toLocaleDateString("en-IN", {
          weekday: "short",
        }),
        predictedTemp: t,
        predictedRainfall: Number(rains[i]?.toFixed(1) ?? 0),
        trend,
        confidence: Math.max(72, 92 - i * 4),
      };
    });
  } catch (err) {
    console.error("AI prediction failed:", err);
    return [];
  }
}