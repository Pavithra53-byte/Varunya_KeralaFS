import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface HeatPoint {
  lat: number;
  lng: number;
  intensity: number;
}

interface WayanadHeatmapProps {
  title: string;
  points: HeatPoint[];
  colorScale?: "temperature" | "rainfall";
}

function generateWayanadGrid(baseValues: number[], type: "temperature" | "rainfall"): HeatPoint[] {
  const centerLat = 11.685;
  const centerLng = 76.132;
  const spread = 0.18;
  const gridSize = 12;
  const points: HeatPoint[] = [];

  for (let i = 0; i < gridSize; i++) {
    for (let j = 0; j < gridSize; j++) {
      const lat = centerLat - spread + (i / (gridSize - 1)) * spread * 2;
      const lng = centerLng - spread + (j / (gridSize - 1)) * spread * 2;
      const idx = (i * gridSize + j) % baseValues.length;
      const variation = (Math.sin(lat * 80) * Math.cos(lng * 80)) * (type === "temperature" ? 2 : 0.5);
      const intensity = Math.max(0, baseValues[idx] + variation);
      points.push({ lat, lng, intensity });
    }
  }
  return points;
}

function intensityToColor(value: number, type: "temperature" | "rainfall"): string {
  if (type === "temperature") {
    const t = Math.max(0, Math.min(1, (value - 18) / 20));
    if (t < 0.25) return `rgba(0, 0, 255, 0.45)`;
    if (t < 0.5) return `rgba(0, 200, 100, 0.5)`;
    if (t < 0.75) return `rgba(255, 200, 0, 0.55)`;
    return `rgba(255, 50, 0, 0.6)`;
  } else {
    if (value === 0) return "rgba(100, 150, 200, 0.1)";
    const t = Math.min(1, value / 10);
    if (t < 0.3) return `rgba(0, 150, 255, 0.4)`;
    if (t < 0.6) return `rgba(0, 80, 255, 0.55)`;
    return `rgba(120, 0, 200, 0.65)`;
  }
}

export function WayanadHeatmap({ title, points, colorScale = "temperature" }: WayanadHeatmapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    if (mapInstance.current) {
      mapInstance.current.remove();
      mapInstance.current = null;
    }

    const map = L.map(mapRef.current, {
      center: [11.685, 76.132],
      zoom: 11,
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: false,
    });

    // Use a standard, visible map tile (OpenStreetMap)
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
    }).addTo(map);

    const heatPoints = generateWayanadGrid(
      points.map(p => p.intensity),
      colorScale
    );

    heatPoints.forEach((point) => {
      const color = intensityToColor(point.intensity, colorScale);
      L.circle([point.lat, point.lng], {
        radius: 2200,
        fillColor: color,
        fillOpacity: 0.6,
        stroke: false,
        color: "transparent",
      }).bindTooltip(
        `${point.lat.toFixed(3)}°N, ${point.lng.toFixed(3)}°E<br/><b>${point.intensity.toFixed(1)}${colorScale === "temperature" ? "°C" : " mm"}</b>`,
        { direction: "top" }
      ).addTo(map);
    });

    // Wayanad label
    L.marker([11.685, 76.132], {
      icon: L.divIcon({
        className: "wayanad-label",
        html: `<div style="color: #1a1a2e; font-weight: bold; font-size: 13px; text-shadow: 0 1px 3px rgba(255,255,255,0.8); white-space: nowrap;">📍 Wayanad</div>`,
        iconSize: [80, 20],
        iconAnchor: [40, 10],
      }),
    }).addTo(map);

    // Key towns
    const towns = [
      { name: "Kalpetta", lat: 11.6087, lng: 76.0837 },
      { name: "Sultan Bathery", lat: 11.6637, lng: 76.2375 },
      { name: "Mananthavady", lat: 11.8000, lng: 76.0033 },
    ];
    towns.forEach(t => {
      L.marker([t.lat, t.lng], {
        icon: L.divIcon({
          className: "",
          html: `<div style="color: #333; font-size: 10px; font-weight: 600; text-shadow: 0 0 3px white, 0 0 6px white; white-space: nowrap;">• ${t.name}</div>`,
          iconSize: [80, 14],
          iconAnchor: [40, 7],
        }),
      }).addTo(map);
    });

    mapInstance.current = map;

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [points, colorScale]);

  const legendColors = colorScale === "temperature"
    ? [
        { color: "rgba(0,0,255,0.6)", label: "Cool (<22°C)" },
        { color: "rgba(0,200,100,0.6)", label: "Mild (22-28°C)" },
        { color: "rgba(255,200,0,0.7)", label: "Warm (28-33°C)" },
        { color: "rgba(255,50,0,0.7)", label: "Hot (>33°C)" },
      ]
    : [
        { color: "rgba(100,150,200,0.4)", label: "None" },
        { color: "rgba(0,150,255,0.6)", label: "Light" },
        { color: "rgba(0,80,255,0.7)", label: "Moderate" },
        { color: "rgba(120,0,200,0.7)", label: "Heavy" },
      ];

  return (
    <div className="glass-card rounded-xl p-6 animate-fade-in">
      <h3 className="text-lg font-semibold font-display text-foreground mb-4">{title}</h3>
      <div
        ref={mapRef}
        className="h-96 rounded-lg overflow-hidden border border-border"
        style={{ zIndex: 0 }}
      />
      <div className="flex justify-center gap-4 mt-3 flex-wrap">
        {legendColors.map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-sm" style={{ backgroundColor: color }} />
            <span className="text-xs text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export { generateWayanadGrid };
export type { HeatPoint };
