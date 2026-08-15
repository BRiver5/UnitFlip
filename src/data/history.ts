import { getDb } from "../db/client";
import { generateId } from "../lib/id";
import type { Category } from "../lib/convert";

export type ConversionRecord = {
  id: string;
  category: Category;
  fromUnit: string;
  toUnit: string;
  inputValue: number;
  outputValue: number;
  createdAt: string;
};

type ConversionRow = {
  id: string;
  category: string;
  from_unit: string;
  to_unit: string;
  input_value: number;
  output_value: number;
  created_at: string;
};

function fromRow(row: ConversionRow): ConversionRecord {
  return {
    id: row.id,
    category: row.category as Category,
    fromUnit: row.from_unit,
    toUnit: row.to_unit,
    inputValue: row.input_value,
    outputValue: row.output_value,
    createdAt: row.created_at,
  };
}

export async function listHistory(limit = 100): Promise<ConversionRecord[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<ConversionRow>("SELECT * FROM conversions ORDER BY created_at DESC LIMIT ?;", [
    limit,
  ]);
  return rows.map(fromRow);
}

export async function listAllHistory(): Promise<ConversionRecord[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<ConversionRow>("SELECT * FROM conversions ORDER BY created_at DESC;");
  return rows.map(fromRow);
}

export async function logConversion(input: {
  category: Category;
  fromUnit: string;
  toUnit: string;
  inputValue: number;
  outputValue: number;
}): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    "INSERT INTO conversions (id, category, from_unit, to_unit, input_value, output_value, created_at) VALUES (?, ?, ?, ?, ?, ?, ?);",
    [generateId(), input.category, input.fromUnit, input.toUnit, input.inputValue, input.outputValue, new Date().toISOString()]
  );
}

export async function clearHistory(): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM conversions;");
}
