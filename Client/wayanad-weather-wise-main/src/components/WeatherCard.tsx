import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface WeatherCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: LucideIcon;
  gradient?: string;
  delay?: number;
}

export function WeatherCard({ title, value, unit, icon: Icon, gradient = "gradient-primary", delay = 0 }: WeatherCardProps) {
  return (
    <div
      className={cn(
        "glass-card rounded-xl p-6 animate-fade-in relative overflow-hidden group hover:shadow-xl transition-shadow duration-300"
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={cn("absolute top-0 right-0 w-24 h-24 rounded-bl-full opacity-10", gradient)} />
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold font-display text-foreground">{value}</span>
            {unit && <span className="text-lg text-muted-foreground">{unit}</span>}
          </div>
        </div>
        <div className={cn("p-3 rounded-lg", gradient)}>
          <Icon className="h-5 w-5 text-primary-foreground" />
        </div>
      </div>
    </div>
  );
}
