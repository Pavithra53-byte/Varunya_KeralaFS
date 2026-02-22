import { useQuery } from "@tanstack/react-query";
import { fetchWeatherData } from "@/lib/api";

export function useWeatherData() {
  return useQuery({
    queryKey: ["weather-data"],
    queryFn: fetchWeatherData,
    staleTime: 10 * 60 * 1000, // 10 minutes
    refetchInterval: 15 * 60 * 1000, // 15 minutes
  });
}
