import { cn } from "@/lib/utils";

interface HeatmapGridProps {
  data: { label: string; value: number; color: string }[];
  title: string;
  rows?: number;
  cols?: number;
}

export function HeatmapGrid({ data, title, rows = 6, cols = 8 }: HeatmapGridProps) {
  // Fill grid with data, cycling if needed
  const cells = Array.from({ length: rows * cols }, (_, i) => data[i % data.length]);

  return (
    <div className="glass-card rounded-xl p-6 animate-fade-in">
      <h3 className="text-lg font-semibold font-display text-foreground mb-4">{title}</h3>
      <div
        className="grid gap-1 rounded-lg overflow-hidden"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      >
        {cells.map((cell, i) => (
          <div
            key={i}
            className={cn(
              "aspect-square rounded-sm transition-all duration-300 hover:scale-110 cursor-default relative group"
            )}
            style={{ backgroundColor: cell.color }}
            title={`${cell.label}: ${cell.value}`}
          >
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-[9px] font-bold text-white drop-shadow-md">
                {Math.round(cell.value)}
              </span>
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-between mt-3 text-xs text-muted-foreground">
        <span>Earlier →</span>
        <span>→ Later</span>
      </div>
    </div>
  );
}
