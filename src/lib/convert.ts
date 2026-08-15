// Чистые функции конвертации единиц измерения. Три категории (weight/length/
// volume) — обычные множители относительно базовой единицы; temperature —
// единственная нелинейная (аффинная) категория, конвертируется через
// промежуточный Цельсий, а не собственным множителем на пару единиц —
// самое частое место для тихой ошибки в конвертерах.

export type Category = "weight" | "length" | "volume" | "temperature";

export type Unit = { id: string; label: string };

export const CATEGORY_LABELS: Record<Category, string> = {
  weight: "Weight",
  length: "Length",
  volume: "Volume",
  temperature: "Temperature",
};

export const CATEGORY_UNITS: Record<Category, Unit[]> = {
  weight: [
    { id: "mg", label: "mg" },
    { id: "g", label: "g" },
    { id: "kg", label: "kg" },
    { id: "oz", label: "oz" },
    { id: "lb", label: "lb" },
  ],
  length: [
    { id: "mm", label: "mm" },
    { id: "cm", label: "cm" },
    { id: "m", label: "m" },
    { id: "km", label: "km" },
    { id: "in", label: "in" },
    { id: "ft", label: "ft" },
    { id: "yd", label: "yd" },
    { id: "mi", label: "mi" },
  ],
  volume: [
    { id: "ml", label: "ml" },
    { id: "l", label: "l" },
    { id: "cup", label: "cup" },
    { id: "pt", label: "pt" },
    { id: "qt", label: "qt" },
    { id: "gal", label: "gal" },
  ],
  temperature: [
    { id: "c", label: "°C" },
    { id: "f", label: "°F" },
    { id: "k", label: "K" },
  ],
};

// Множители относительно базовой единицы (grams / meters / liters).
const WEIGHT_TO_GRAMS: Record<string, number> = { mg: 0.001, g: 1, kg: 1000, oz: 28.3495231, lb: 453.59237 };
const LENGTH_TO_METERS: Record<string, number> = {
  mm: 0.001,
  cm: 0.01,
  m: 1,
  km: 1000,
  in: 0.0254,
  ft: 0.3048,
  yd: 0.9144,
  mi: 1609.344,
};
const VOLUME_TO_LITERS: Record<string, number> = { ml: 0.001, l: 1, cup: 0.24, pt: 0.473176, qt: 0.946353, gal: 3.785412 };

function convertLinear(value: number, from: string, to: string, table: Record<string, number>): number {
  const fromFactor = table[from];
  const toFactor = table[to];
  if (fromFactor == null || toFactor == null) {
    throw new Error(`Unknown unit: ${fromFactor == null ? from : to}`);
  }
  return (value * fromFactor) / toFactor;
}

function celsiusFrom(value: number, unit: string): number {
  if (unit === "c") return value;
  if (unit === "f") return ((value - 32) * 5) / 9;
  if (unit === "k") return value - 273.15;
  throw new Error(`Unknown temperature unit: ${unit}`);
}

function celsiusTo(celsius: number, unit: string): number {
  if (unit === "c") return celsius;
  if (unit === "f") return (celsius * 9) / 5 + 32;
  if (unit === "k") return celsius + 273.15;
  throw new Error(`Unknown temperature unit: ${unit}`);
}

export function convert(value: number, from: string, to: string, category: Category): number {
  if (from === to) return value;
  switch (category) {
    case "weight":
      return convertLinear(value, from, to, WEIGHT_TO_GRAMS);
    case "length":
      return convertLinear(value, from, to, LENGTH_TO_METERS);
    case "volume":
      return convertLinear(value, from, to, VOLUME_TO_LITERS);
    case "temperature":
      return celsiusTo(celsiusFrom(value, from), to);
  }
}

export function defaultUnitsFor(category: Category): { from: string; to: string } {
  const units = CATEGORY_UNITS[category];
  return { from: units[0].id, to: units[1].id };
}
