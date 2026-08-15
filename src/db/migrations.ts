import type { SQLiteDatabase } from "expo-sqlite";

// Каждая миграция — одна ступень схемы. Не редактируй уже выпущенную миграцию —
// добавляй новую в конец массива. PRAGMA user_version хранит номер последней
// применённой ступени, миграции применяются последовательно от текущего значения.
const migrations: string[] = [
  `
  -- Миграция 1 — история завершённых конвертаций (для Stats и списка
  -- "Recent") и избранные пары единиц (для быстрого доступа с Home).
  CREATE TABLE IF NOT EXISTS conversions (
    id TEXT PRIMARY KEY NOT NULL,
    category TEXT NOT NULL,
    from_unit TEXT NOT NULL,
    to_unit TEXT NOT NULL,
    input_value REAL NOT NULL,
    output_value REAL NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS favorites (
    id TEXT PRIMARY KEY NOT NULL,
    category TEXT NOT NULL,
    from_unit TEXT NOT NULL,
    to_unit TEXT NOT NULL,
    created_at TEXT NOT NULL,
    UNIQUE(category, from_unit, to_unit)
  );

  -- Единственная строка (id=1) с настройками — сейчас только число знаков
  -- после запятой в результате.
  CREATE TABLE IF NOT EXISTS app_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    decimals INTEGER NOT NULL DEFAULT 2
  );
  INSERT OR IGNORE INTO app_settings (id, decimals) VALUES (1, 2);
  `,
];

export async function runMigrations(db: SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>("PRAGMA user_version;");
  const currentVersion = row?.user_version ?? 0;

  for (let i = currentVersion; i < migrations.length; i++) {
    await db.execAsync(migrations[i]);
    await db.execAsync(`PRAGMA user_version = ${i + 1};`);
  }
}
