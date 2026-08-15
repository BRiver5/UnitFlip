import { getDb } from "../db/client";
import { generateId } from "../lib/id";
import type { Category } from "../lib/convert";

export type Favorite = {
  id: string;
  category: Category;
  fromUnit: string;
  toUnit: string;
  createdAt: string;
};

type FavoriteRow = { id: string; category: string; from_unit: string; to_unit: string; created_at: string };

function fromRow(row: FavoriteRow): Favorite {
  return { id: row.id, category: row.category as Category, fromUnit: row.from_unit, toUnit: row.to_unit, createdAt: row.created_at };
}

export async function listFavorites(): Promise<Favorite[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<FavoriteRow>("SELECT * FROM favorites ORDER BY created_at ASC;");
  return rows.map(fromRow);
}

export async function isFavorite(category: Category, fromUnit: string, toUnit: string): Promise<boolean> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ id: string }>(
    "SELECT id FROM favorites WHERE category = ? AND from_unit = ? AND to_unit = ?;",
    [category, fromUnit, toUnit]
  );
  return row != null;
}

export async function addFavorite(category: Category, fromUnit: string, toUnit: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("INSERT OR IGNORE INTO favorites (id, category, from_unit, to_unit, created_at) VALUES (?, ?, ?, ?, ?);", [
    generateId(),
    category,
    fromUnit,
    toUnit,
    new Date().toISOString(),
  ]);
}

export async function removeFavorite(category: Category, fromUnit: string, toUnit: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM favorites WHERE category = ? AND from_unit = ? AND to_unit = ?;", [
    category,
    fromUnit,
    toUnit,
  ]);
}
