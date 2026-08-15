import { Text, View } from "react-native";
import { useTheme } from "../theme";
import { PressableScale } from "./PressableScale";
import type { Unit } from "../lib/convert";

export function UnitChips({
  units,
  selected,
  onSelect,
  color,
}: {
  units: Unit[];
  selected: string;
  onSelect: (id: string) => void;
  color: string;
}) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm }}>
      {units.map((unit) => {
        const active = unit.id === selected;
        return (
          <PressableScale
            key={unit.id}
            onPress={() => onSelect(unit.id)}
            style={{
              paddingVertical: theme.spacing.xs,
              paddingHorizontal: theme.spacing.md,
              borderRadius: theme.radius.pill,
              backgroundColor: active ? color : theme.colors.surfaceAlt,
            }}
          >
            <Text style={{ color: active ? "#FFFFFF" : theme.colors.ink, ...theme.typography.label }}>{unit.label}</Text>
          </PressableScale>
        );
      })}
    </View>
  );
}
