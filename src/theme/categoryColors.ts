import type { Category } from "../lib/convert";

// Категориальная палитра для 4 категорий величин — отдельная от accent, для
// чипов выбора категории и donut/легенды на Stats.
export const CATEGORY_COLORS: Record<Category, string> = {
  weight: "#F59E0B",
  length: "#6366F1",
  volume: "#0EA5E9",
  temperature: "#EF4444",
};
