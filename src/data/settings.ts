import { getDb } from "../db/client";

export type AppSettings = { decimals: number };

export async function getSettings(): Promise<AppSettings> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ decimals: number }>("SELECT decimals FROM app_settings WHERE id = 1;");
  return { decimals: row?.decimals ?? 2 };
}

export async function setDecimals(decimals: number): Promise<void> {
  const db = await getDb();
  await db.runAsync("UPDATE app_settings SET decimals = ? WHERE id = 1;", [decimals]);
}

export async function resetAllData(): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM conversions;");
  await db.runAsync("DELETE FROM favorites;");
  await db.runAsync("UPDATE app_settings SET decimals = 2 WHERE id = 1;");
}
