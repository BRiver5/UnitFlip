import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useTheme } from "../src/theme";
import { ScreenHeader } from "../src/components/ScreenHeader";
import { Card } from "../src/components/Card";
import { EmptyState } from "../src/components/EmptyState";
import { AnimatedCounter } from "../src/components/AnimatedCounter";
import { BarChart } from "../src/components/BarChart";
import { DonutChart } from "../src/components/DonutChart";
import { Heatmap, type HeatmapCell } from "../src/components/Heatmap";
import { listAllHistory, type ConversionRecord } from "../src/data/history";
import { listFavorites } from "../src/data/favorites";
import { CATEGORY_LABELS, CATEGORY_UNITS, type Category } from "../src/lib/convert";
import { CATEGORY_COLORS } from "../src/theme/categoryColors";
import { staggerDelay } from "../src/theme/motion";

function colorForIntensity(intensity: number, accent: string, empty: string): string {
  if (intensity <= 0) return empty;
  if (intensity < 0.34) return `${accent}44`;
  if (intensity < 0.67) return `${accent}99`;
  return accent;
}

function buildHeatmapCells(history: ConversionRecord[]): HeatmapCell[] {
  const counts = new Map<string, number>();
  for (const h of history) {
    const day = h.createdAt.slice(0, 10);
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  const max = Math.max(1, ...counts.values());
  const totalDays = 84;
  const cells: HeatmapCell[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = totalDays - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const key = date.toISOString().slice(0, 10);
    cells.push({ key, intensity: (counts.get(key) ?? 0) / max });
  }
  return cells;
}

function buildWeekBars(history: ConversionRecord[]): { label: string; value: number }[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days: { key: string; label: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    days.push({ key: date.toISOString().slice(0, 10), label: date.toLocaleDateString(undefined, { weekday: "short" }) });
  }
  const counts = new Map<string, number>();
  for (const h of history) {
    const day = h.createdAt.slice(0, 10);
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  return days.map((d) => ({ label: d.label, value: counts.get(d.key) ?? 0 }));
}

function mostUsedPair(history: ConversionRecord[]): { category: Category; from: string; to: string; count: number } | null {
  const counts = new Map<string, number>();
  for (const h of history) {
    const key = `${h.category}|${h.fromUnit}|${h.toUnit}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  let best: { key: string; count: number } | null = null;
  for (const [key, count] of counts) {
    if (!best || count > best.count) best = { key, count };
  }
  if (!best) return null;
  const [category, from, to] = best.key.split("|") as [Category, string, string];
  return { category, from, to, count: best.count };
}

function unitLabel(category: Category, unitId: string): string {
  return CATEGORY_UNITS[category].find((u) => u.id === unitId)?.label ?? unitId;
}

export default function StatsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [history, setHistory] = useState<ConversionRecord[]>([]);
  const [favoriteCount, setFavoriteCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      listAllHistory().then(setHistory);
      listFavorites().then((favs) => setFavoriteCount(favs.length));
    }, [])
  );

  const hasData = history.length > 0;
  const weekBars = buildWeekBars(history);
  const heatmapCells = buildHeatmapCells(history);
  const best = mostUsedPair(history);

  const categoryTotals = (Object.keys(CATEGORY_LABELS) as Category[]).map((category) => ({
    category,
    value: history.filter((h) => h.category === category).length,
  }));

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + theme.spacing.xl,
          paddingHorizontal: theme.spacing.lg,
          paddingBottom: theme.spacing.xxl,
        }}
      >
        <ScreenHeader title="Stats" subtitle="What you convert, and when." />

        {!hasData ? (
          <EmptyState title="No conversions yet" description="Convert something on Home to start building your stats." />
        ) : (
          <>
            <Animated.View
              entering={FadeInDown.delay(staggerDelay(0)).duration(400)}
              style={{ flexDirection: "row", gap: theme.spacing.md, marginBottom: theme.spacing.lg }}
            >
              <Card style={{ flex: 1, alignItems: "center" }}>
                <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption }}>CONVERSIONS</Text>
                <AnimatedCounter value={history.length} style={{ color: theme.colors.ink, fontSize: 26, fontWeight: "700", marginTop: 4 }} />
              </Card>
              <Card style={{ flex: 1, alignItems: "center" }}>
                <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption }}>FAVORITES</Text>
                <AnimatedCounter value={favoriteCount} style={{ color: theme.colors.ink, fontSize: 26, fontWeight: "700", marginTop: 4 }} />
              </Card>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(staggerDelay(1)).duration(400)}>
              <Card style={{ marginBottom: theme.spacing.lg }}>
                <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle, marginBottom: theme.spacing.md }}>This Week</Text>
                <BarChart data={weekBars} color={theme.colors.accent} />
              </Card>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(staggerDelay(2)).duration(400)}>
              <Card style={{ marginBottom: theme.spacing.lg, alignItems: "center" }}>
                <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle, marginBottom: theme.spacing.md, alignSelf: "flex-start" }}>
                  By Category
                </Text>
                <DonutChart segments={categoryTotals.map((c) => ({ value: c.value, color: CATEGORY_COLORS[c.category] }))} />
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm, marginTop: theme.spacing.md, justifyContent: "center" }}>
                  {categoryTotals.map((c) => (
                    <View key={c.category} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: CATEGORY_COLORS[c.category] }} />
                      <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption }}>
                        {CATEGORY_LABELS[c.category]} {c.value}
                      </Text>
                    </View>
                  ))}
                </View>
              </Card>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(staggerDelay(3)).duration(400)}>
              <Card style={{ marginBottom: theme.spacing.lg }}>
                <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle, marginBottom: theme.spacing.md }}>Activity</Text>
                <Heatmap
                  cells={heatmapCells}
                  colorForIntensity={(intensity) => colorForIntensity(intensity, theme.colors.accent, theme.colors.surfaceAlt)}
                />
              </Card>
            </Animated.View>

            {best ? (
              <Animated.View entering={FadeInDown.delay(staggerDelay(4)).duration(400)}>
                <Card style={{ marginBottom: theme.spacing.xl }}>
                  <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle }}>Most used</Text>
                  <Text style={{ color: theme.colors.inkMuted, ...theme.typography.body, marginTop: theme.spacing.xs }}>
                    {unitLabel(best.category, best.from)} → {unitLabel(best.category, best.to)}, converted {best.count} time
                    {best.count === 1 ? "" : "s"}.
                  </Text>
                </Card>
              </Animated.View>
            ) : null}
          </>
        )}
      </ScrollView>
    </View>
  );
}
