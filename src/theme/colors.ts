// Палитра приложения. Это единственный файл, где должны жить цветовые значения —
// компоненты и экраны берут цвета только отсюда, магические hex-коды в JSX запрещены.
//
// Акцент — глубокий бирюзово-циановый (hue ~178°), сектор между тёмно-бирюзовым
// LeftoverLog (166°) и петролевым BillCycle (190°) — свободный разрыв в
// DESIGN_REGISTRY.md на момент выбора, при этом заметно ярче/чище обоих
// соседей. Фон — холодный, едва голубоватый (не тёплая крафт-бумага и не
// нейтральный серый PackList/CarLog).

export const light = {
  background: "#F5FBFB",
  backgroundAlt: "#EDF7F7",
  surface: "#FFFFFF",
  surfaceAlt: "#E3F3F2",
  border: "#D3E9E7",
  ink: "#14201F",
  inkMuted: "#4E6B69",
  inkFaint: "#8AA5A3",
  onAccent: "#FFFFFF",
  accent: "#29A39F",
  danger: "#E5484D",
  success: "#2E9E5B",
};

export const dark = {
  background: "#0E1615",
  backgroundAlt: "#141D1C",
  surface: "#1B2625",
  surfaceAlt: "#24322F",
  border: "#304341",
  ink: "#EAF5F4",
  inkMuted: "#9BB5B3",
  inkFaint: "#67807D",
  onAccent: "#FFFFFF",
  accent: "#3FC2BD",
  danger: "#FF6B6F",
  success: "#3FBE79",
};

export type Palette = typeof light;
