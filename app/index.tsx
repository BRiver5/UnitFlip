import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeftRight, BarChart3, Clock3, Droplet, Ruler, Settings as SettingsIcon, Star, Thermometer, Weight } from "lucide-react-native";
import { useTheme } from "../src/theme";
import { ScreenHeader } from "../src/components/ScreenHeader";
import { Card } from "../src/components/Card";
import { PressableScale } from "../src/components/PressableScale";
import { UnitChips } from "../src/components/UnitChips";
import { CATEGORY_COLORS } from "../src/theme/categoryColors";
import { CATEGORY_LABELS, CATEGORY_UNITS, convert, defaultUnitsFor, type Category } from "../src/lib/convert";
import { logConversion } from "../src/data/history";
import { addFavorite, isFavorite, listFavorites, removeFavorite, type Favorite } from "../src/data/favorites";
import { getSettings } from "../src/data/settings";

const CATEGORY_ICONS: Record<Category, typeof Weight> = {
  weight: Weight,
  length: Ruler,
  volume: Droplet,
  temperature: Thermometer,
};

const CATEGORIES: Category[] = ["weight", "length", "volume", "temperature"];

function formatResult(value: number, decimals: number): string {
  if (!Number.isFinite(value)) return "—";
  return value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: decimals });
}

export default function HomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [category, setCategory] = useState<Category>("length");
  const [fromUnit, setFromUnit] = useState(defaultUnitsFor("length").from);
  const [toUnit, setToUnit] = useState(defaultUnitsFor("length").to);
  const [inputText, setInputText] = useState("1");
  const [decimals, setDecimals] = useState(2);
  const [favorited, setFavorited] = useState(false);
  const [favorites, setFavorites] = useState<Favorite[]>([]);

  const logTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useFocusEffect(
    useCallback(() => {
      getSettings().then((s) => setDecimals(s.decimals));
      listFavorites().then(setFavorites);
    }, [])
  );

  useEffect(() => {
    isFavorite(category, fromUnit, toUnit).then(setFavorited);
  }, [category, fromUnit, toUnit]);

  const inputValue = Number(inputText);
  const validInput = inputText.trim().length > 0 && Number.isFinite(inputValue);
  const result = validInput ? convert(inputValue, fromUnit, toUnit, category) : NaN;

  // Логируем в историю не на каждое нажатие клавиши, а через паузу — иначе
  // "печатаю 123" превратится в три отдельные записи истории (1, 12, 123).
  useEffect(() => {
    if (logTimer.current) clearTimeout(logTimer.current);
    if (!validInput || inputValue === 0) return;
    logTimer.current = setTimeout(() => {
      logConversion({ category, fromUnit, toUnit, inputValue, outputValue: result });
    }, 900);
    return () => {
      if (logTimer.current) clearTimeout(logTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, fromUnit, toUnit, inputValue]);

  function handleCategoryChange(next: Category) {
    setCategory(next);
    const defaults = defaultUnitsFor(next);
    setFromUnit(defaults.from);
    setToUnit(defaults.to);
    setInputText("1");
  }

  function handleSwap() {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
    if (validInput) setInputText(formatResult(result, decimals));
  }

  async function handleToggleFavorite() {
    if (favorited) {
      await removeFavorite(category, fromUnit, toUnit);
    } else {
      await addFavorite(category, fromUnit, toUnit);
    }
    setFavorited(!favorited);
    listFavorites().then(setFavorites);
  }

  function applyFavorite(fav: Favorite) {
    setCategory(fav.category);
    setFromUnit(fav.fromUnit);
    setToUnit(fav.toUnit);
    setInputText("1");
  }

  const color = CATEGORY_COLORS[category];

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + theme.spacing.lg,
          paddingHorizontal: theme.spacing.lg,
          paddingBottom: theme.spacing.xxl,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" }}>
          <View style={{ flex: 1, paddingRight: theme.spacing.sm }}>
            <ScreenHeader title="UnitFlip" subtitle="Convert anything, instantly." />
          </View>
          <View style={{ flexDirection: "row", gap: theme.spacing.sm }}>
            <PressableScale
              onPress={() => router.push("/history")}
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: theme.colors.surfaceAlt, alignItems: "center", justifyContent: "center" }}
            >
              <Clock3 size={18} color={theme.colors.ink} />
            </PressableScale>
            <PressableScale
              onPress={() => router.push("/stats")}
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: theme.colors.surfaceAlt, alignItems: "center", justifyContent: "center" }}
            >
              <BarChart3 size={18} color={theme.colors.ink} />
            </PressableScale>
            <PressableScale
              onPress={() => router.push("/settings")}
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: theme.colors.surfaceAlt, alignItems: "center", justifyContent: "center" }}
            >
              <SettingsIcon size={18} color={theme.colors.ink} />
            </PressableScale>
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: theme.spacing.sm, marginBottom: theme.spacing.lg }}>
          {CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat];
            const active = cat === category;
            return (
              <PressableScale
                key={cat}
                onPress={() => handleCategoryChange(cat)}
                style={{
                  flex: 1,
                  alignItems: "center",
                  paddingVertical: theme.spacing.sm,
                  borderRadius: theme.radius.md,
                  backgroundColor: active ? CATEGORY_COLORS[cat] : theme.colors.surfaceAlt,
                }}
              >
                <Icon size={18} color={active ? "#FFFFFF" : theme.colors.inkMuted} />
                <Text style={{ color: active ? "#FFFFFF" : theme.colors.inkMuted, ...theme.typography.caption, marginTop: 4 }}>
                  {CATEGORY_LABELS[cat]}
                </Text>
              </PressableScale>
            );
          })}
        </View>

        <Card style={{ marginBottom: theme.spacing.md }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: theme.spacing.sm }}>
            <Text style={{ color: theme.colors.inkMuted, ...theme.typography.label }}>FROM</Text>
          </View>
          <TextInput
            value={inputText}
            onChangeText={setInputText}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor={theme.colors.inkFaint}
            style={{ color: theme.colors.ink, fontSize: 40, fontWeight: "700", marginBottom: theme.spacing.md }}
          />
          <UnitChips units={CATEGORY_UNITS[category]} selected={fromUnit} onSelect={setFromUnit} color={color} />
        </Card>

        <View style={{ alignItems: "center", marginVertical: theme.spacing.xs }}>
          <PressableScale
            onPress={handleSwap}
            style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: color, alignItems: "center", justifyContent: "center" }}
          >
            <ArrowLeftRight size={20} color="#FFFFFF" />
          </PressableScale>
        </View>

        <Card style={{ marginBottom: theme.spacing.lg }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: theme.spacing.sm }}>
            <Text style={{ color: theme.colors.inkMuted, ...theme.typography.label }}>TO</Text>
            <PressableScale onPress={handleToggleFavorite} style={{ padding: 4 }}>
              <Star size={20} color={favorited ? color : theme.colors.inkFaint} fill={favorited ? color : "transparent"} />
            </PressableScale>
          </View>
          <Text style={{ color: theme.colors.ink, fontSize: 40, fontWeight: "700", marginBottom: theme.spacing.md }}>
            {validInput ? formatResult(result, decimals) : "—"}
          </Text>
          <UnitChips units={CATEGORY_UNITS[category]} selected={toUnit} onSelect={setToUnit} color={color} />
        </Card>

        {favorites.length > 0 ? (
          <View>
            <Text style={{ color: theme.colors.inkMuted, ...theme.typography.label, marginBottom: theme.spacing.sm }}>FAVORITES</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm }}>
              {favorites.map((fav) => (
                <PressableScale
                  key={fav.id}
                  onPress={() => applyFavorite(fav)}
                  style={{
                    paddingVertical: theme.spacing.xs,
                    paddingHorizontal: theme.spacing.md,
                    borderRadius: theme.radius.pill,
                    backgroundColor: theme.colors.surfaceAlt,
                  }}
                >
                  <Text style={{ color: theme.colors.ink, ...theme.typography.label }}>
                    {fav.fromUnit} → {fav.toUnit}
                  </Text>
                </PressableScale>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
