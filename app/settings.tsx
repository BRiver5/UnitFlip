import { useCallback, useState } from "react";
import { Alert, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../src/theme";
import { ScreenHeader } from "../src/components/ScreenHeader";
import { Card } from "../src/components/Card";
import { PressableScale } from "../src/components/PressableScale";
import { SecondaryButton } from "../src/components/SecondaryButton";
import { getSettings, setDecimals as saveDecimals, resetAllData } from "../src/data/settings";

const DECIMAL_OPTIONS = [0, 1, 2, 3, 4];

export default function SettingsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [decimals, setDecimalsState] = useState(2);
  const [resetting, setResetting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getSettings().then((s) => setDecimalsState(s.decimals));
    }, [])
  );

  async function handlePick(value: number) {
    setDecimalsState(value);
    await saveDecimals(value);
  }

  function handleReset() {
    Alert.alert("Reset all data?", "This clears your conversion history and favorites on this device. This can't be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reset",
        style: "destructive",
        onPress: async () => {
          setResetting(true);
          await resetAllData();
          setDecimalsState(2);
          setResetting(false);
        },
      },
    ]);
  }

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.background,
        paddingTop: insets.top + theme.spacing.lg,
        paddingHorizontal: theme.spacing.lg,
      }}
    >
      <ScreenHeader title="Settings" />

      <Card style={{ marginBottom: theme.spacing.lg }}>
        <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle, marginBottom: theme.spacing.sm }}>Decimal places</Text>
        <Text style={{ color: theme.colors.inkMuted, ...theme.typography.body, marginBottom: theme.spacing.md }}>
          How many digits after the decimal point in results.
        </Text>
        <View style={{ flexDirection: "row", gap: theme.spacing.sm }}>
          {DECIMAL_OPTIONS.map((value) => (
            <PressableScale
              key={value}
              onPress={() => handlePick(value)}
              style={{
                width: 44,
                height: 44,
                borderRadius: theme.radius.md,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: decimals === value ? theme.colors.accent : theme.colors.surfaceAlt,
              }}
            >
              <Text style={{ color: decimals === value ? theme.colors.onAccent : theme.colors.ink, ...theme.typography.subtitle }}>
                {value}
              </Text>
            </PressableScale>
          ))}
        </View>
      </Card>

      <Card>
        <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle, marginBottom: theme.spacing.sm }}>Data</Text>
        <Text style={{ color: theme.colors.inkMuted, ...theme.typography.body, marginBottom: theme.spacing.md }}>
          History and favorites stay on this device only.
        </Text>
        <SecondaryButton label={resetting ? "Resetting…" : "Reset all data"} onPress={handleReset} />
      </Card>
    </View>
  );
}
