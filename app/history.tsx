import { useCallback, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, Droplet, Ruler, Thermometer, Weight } from "lucide-react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useTheme } from "../src/theme";
import { ScreenHeader } from "../src/components/ScreenHeader";
import { Card } from "../src/components/Card";
import { EmptyState } from "../src/components/EmptyState";
import { PressableScale } from "../src/components/PressableScale";
import { CATEGORY_UNITS, type Category } from "../src/lib/convert";
import { listHistory, type ConversionRecord } from "../src/data/history";
import { CATEGORY_COLORS } from "../src/theme/categoryColors";
import { staggerDelay } from "../src/theme/motion";
import { formatShort } from "../src/lib/dates";

const CATEGORY_ICONS: Record<Category, typeof Weight> = {
  weight: Weight,
  length: Ruler,
  volume: Droplet,
  temperature: Thermometer,
};

function unitLabel(category: Category, unitId: string): string {
  return CATEGORY_UNITS[category].find((u) => u.id === unitId)?.label ?? unitId;
}

export default function HistoryScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [history, setHistory] = useState<ConversionRecord[]>([]);

  useFocusEffect(
    useCallback(() => {
      listHistory().then(setHistory);
    }, [])
  );

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.background,
        paddingTop: insets.top + theme.spacing.md,
        paddingHorizontal: theme.spacing.lg,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: theme.spacing.lg }}>
        <PressableScale onPress={() => router.back()} style={{ padding: theme.spacing.sm, marginLeft: -theme.spacing.sm }}>
          <ChevronLeft size={22} color={theme.colors.ink} />
        </PressableScale>
        <ScreenHeader title="History" />
      </View>

      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 40 }}
        ListEmptyComponent={<EmptyState title="No conversions yet" description="Convert something on Home and it'll show up here." />}
        renderItem={({ item, index }) => {
          const Icon = CATEGORY_ICONS[item.category];
          const color = CATEGORY_COLORS[item.category];
          return (
            <Animated.View entering={FadeInDown.delay(staggerDelay(index)).duration(300)}>
              <Card style={{ flexDirection: "row", alignItems: "center", marginBottom: theme.spacing.sm }}>
                <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: `${color}22`, alignItems: "center", justifyContent: "center" }}>
                  <Icon size={17} color={color} />
                </View>
                <View style={{ flex: 1, marginLeft: theme.spacing.md }}>
                  <Text style={{ color: theme.colors.ink, ...theme.typography.body }}>
                    {item.inputValue} {unitLabel(item.category, item.fromUnit)} → {item.outputValue.toFixed(2)}{" "}
                    {unitLabel(item.category, item.toUnit)}
                  </Text>
                </View>
                <Text style={{ color: theme.colors.inkFaint, ...theme.typography.caption }}>{formatShort(new Date(item.createdAt))}</Text>
              </Card>
            </Animated.View>
          );
        }}
      />
    </View>
  );
}
