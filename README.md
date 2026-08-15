# UnitFlip

**Convert anything, instantly.**

A unit converter for weight, length, volume, and temperature — with a
conversion history, favorites for quick access, and real usage stats. Fully
local, no account, no ads.

## Особенности

- 4 категории величин, 22 единицы измерения суммарно.
- Температура — единственная нелинейная категория, конвертируется корректно
  через промежуточный Цельсий (чистые функции + юнит-тесты, включая
  round-trip проверки).
- История конвертаций и избранные пары единиц для быстрого повторного доступа.
- Экран Stats: частота по категориям, конвертации за неделю, heatmap
  активности, самая используемая пара единиц.
- Настраиваемая точность округления результата.

## Стек

- Expo SDK 54 + expo-router, TypeScript
- `expo-sqlite` — вся persistence локально на устройстве, интернет не нужен
- `expo-haptics` — тактильный отклик
- `react-native-reanimated` + `react-native-svg` — графики Stats

## Запуск

```bash
npm install
npx expo start
```

`a` — Android, `i` — iOS, либо QR-код через Expo Go.

## Структура проекта

```
app/            expo-router экраны (index, history, stats, settings)
src/
  theme/        палитра, категориальные цвета, анимации
  db/           expo-sqlite схема + миграции (conversions, favorites, app_settings)
  data/         доступ к данным (history.ts, favorites.ts, settings.ts)
  services/     haptics
  components/   UnitChips + переиспользуемые UI-примитивы шаблона
  lib/          convert.ts (конвертация единиц, чистые функции + тесты), id, даты
tools/          генератор иконок, проверки, rename-скрипт
```

## Данные

Все данные хранятся локально на устройстве. Регистрации нет, интернет не
требуется для работы приложения.
