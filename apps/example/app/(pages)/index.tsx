import { Link } from "expo-router";
import type { Href } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useUIKit } from "ui-kraken";

import { Screen } from "../../src/screen";

interface ComponentItem {
  title: string;
  description: string;
  href: Href;
  status: "shipped" | "planned";
}

const COMPONENTS: ComponentItem[] = [
  {
    title: "Button",
    description: "Interactive button — primary / secondary / outline / ghost / destructive.",
    href: "/components/button",
    status: "shipped",
  },
  {
    title: "Text",
    description:
      "13 HTML-familiar variants (H1-H6, subtitle, body, caption, overline, label) with 14 color slots.",
    href: "/components/text",
    status: "shipped",
  },
  {
    title: "Alert",
    description:
      "Contextual feedback — info / success / warning / danger with optional title + icon slot.",
    href: "/components/alert",
    status: "shipped",
  },
  {
    title: "RadioGroup",
    description:
      "Single-choice picker — controlled, generic value type, vertical or horizontal layout.",
    href: "/components/radio-group",
    status: "shipped",
  },
  {
    title: "Input",
    description:
      "Single-line text input with label, helper text, error state, and optional icon slots.",
    href: "/components/input",
    status: "shipped",
  },
  {
    title: "CurrencyInput",
    description:
      "Numeric input formatted as currency — locale-aware, configurable decimals + prefix.",
    href: "/components/currency-input",
    status: "shipped",
  },
  {
    title: "Surface",
    description:
      "Theme-bound background container with 4 elevation levels (base / raised / overlay / sunken).",
    href: "/components/surface",
    status: "shipped",
  },
  {
    title: "Card",
    description:
      "Rounded, padded, semantically-elevated container on top of Surface. Compound Card + Card.Header + Card.Body + Card.Footer.",
    href: "/components/card",
    status: "shipped",
  },
  {
    title: "Divider",
    description:
      "Thin line for visual separation. Horizontal / vertical, adjustable thickness + inset.",
    href: "/components/divider",
    status: "shipped",
  },
  {
    title: "Spinner",
    description:
      "Themed activity indicator. Wraps RN ActivityIndicator with palette + size presets (sm / md / lg).",
    href: "/components/spinner",
    status: "shipped",
  },
  {
    title: "Avatar",
    description:
      "Image + initials fallback. 4 sizes, 3 shapes (circle / rounded / square), onError → initials swap.",
    href: "/components/avatar",
    status: "shipped",
  },
  {
    title: "Badge",
    description:
      "Compact pill for counts, status labels, dot indicators. 5 tones (Primary / Success / Warning / Danger / neutral), 2 sizes.",
    href: "/components/badge",
    status: "shipped",
  },
  {
    title: "ProgressBar",
    description:
      "Determinate progress indicator. 3 sizes, optional value label, custom min/max range. Complements Spinner.",
    href: "/components/progress-bar",
    status: "shipped",
  },
  {
    title: "Dialog",
    description:
      "Centered overlay panel. Wraps RN Modal with palette + backdrop + compound Header/Body/Footer slots.",
    href: "/components/dialog",
    status: "shipped",
  },
  {
    title: "Slider",
    description:
      "Horizontal draggable range input. Controlled value, step snap, sm/md/lg sizes, a11y increment/decrement.",
    href: "/components/slider",
    status: "shipped",
  },
  {
    title: "RefreshControl",
    description:
      "Themed pull-to-refresh spinner for ScrollView / FlatList — iOS + Android props wired from one palette.",
    href: "/components/refresh-control",
    status: "shipped",
  },
  {
    title: "Skeleton",
    description:
      "Animated pulse placeholder for loading states — rectangles, circles, arbitrary shapes.",
    href: "/components/skeleton",
    status: "shipped",
  },
  {
    title: "Hint",
    description:
      "Inline contextual tip row — 5 tones, ghost / soft emphasis, optional icon + title.",
    href: "/components/hint",
    status: "shipped",
  },
  {
    title: "StatCard",
    description:
      "Compact metric card — title + value + optional trend arrow, delta, icon, description.",
    href: "/components/stat-card",
    status: "shipped",
  },
  {
    title: "MultiSelect",
    description:
      "Chip-based multi-choice picker — wrap layout, generic value type, per-option disabled.",
    href: "/components/multi-select",
    status: "shipped",
  },
  {
    title: "SocialButton",
    description:
      "OAuth-provider button — Google / Apple / Facebook / GitHub / Microsoft / generic; icon via prop.",
    href: "/components/social-button",
    status: "shipped",
  },
  {
    title: "Collapsible",
    description:
      "Animated expand-collapse section — header + body, chevron rotation, controlled state.",
    href: "/components/collapsible",
    status: "shipped",
  },
  {
    title: "ExternalLink",
    description:
      "Tappable link that opens a URL in the platform browser. Router-agnostic; falls back to Linking.",
    href: "/components/external-link",
    status: "shipped",
  },
  {
    title: "Select",
    description:
      "Single-choice picker — trigger + centered modal card, generic value type, zero peer deps.",
    href: "/components/select",
    status: "shipped",
  },
  {
    title: "SelectNative",
    description:
      "Native single-choice picker via @expo/ui — SwiftUI Menu on iOS, Compose DropdownMenu on Android.",
    href: "/components/select-native",
    status: "shipped",
  },
  {
    title: "SelectBottomSheet",
    description:
      "Single-choice picker with native bottom sheet — composes our BottomSheet (via @expo/ui). Same peer as SelectNative / DatePicker.",
    href: "/components/select-bottom-sheet",
    status: "shipped",
  },
  {
    title: "SegmentedControl",
    description:
      "Native horizontal segmented picker via @expo/ui — UISegmentedControl on iOS, Material 3 SegmentedButton on Android.",
    href: "/components/segmented-control",
    status: "shipped",
  },
  {
    title: "DatePicker",
    description:
      "Native date / time / datetime picker via @expo/ui — inline modal on iOS, Material 3 dialog on Android, browser <input> on web.",
    href: "/components/date-picker",
    status: "shipped",
  },
  {
    title: "DateRangePicker",
    description:
      "Start / end date range with auto-clamping. Composes two DatePickers; vertical or horizontal layout; date + datetime modes.",
    href: "/components/date-range-picker",
    status: "shipped",
  },
  {
    title: "BottomSheet",
    description:
      "Modal bottom sheet via @expo/ui — SwiftUI on iOS, Material 3 on Android, HTML dialog on web. Ref-controlled with snap points.",
    href: "/components/bottom-sheet",
    status: "shipped",
  },
  {
    title: "ImagePickerSheet",
    description:
      "Bottom-sheet image picker via expo-image-picker. Camera / gallery / cancel action rows. Ref-controlled, permission-aware.",
    href: "/components/image-picker-sheet",
    status: "shipped",
  },
];

export default function ComponentsHome() {
  return (
    <Screen
      title="ui-kraken components"
      subtitle="Tap a component to open its live demo. Use the theme toggle in the header to flip between light, dark, and system."
    >
      <View style={styles.list}>
        {COMPONENTS.map((item) => (
          <ComponentRow key={item.title} item={item} />
        ))}
      </View>
    </Screen>
  );
}

function ComponentRow({ item }: { item: ComponentItem }) {
  const { activeTheme } = useUIKit();
  const isDark = activeTheme === "dark";
  const shipped = item.status === "shipped";
  const cardBg = isDark ? "#111827" : "#F9FAFB";
  const borderColor = isDark ? "#1F2937" : "#E5E7EB";
  const titleColor = shipped ? (isDark ? "#F5F5F7" : "#0B0B0F") : isDark ? "#4B5563" : "#9CA3AF";
  const descriptionColor = isDark ? "#9CA3AF" : "#6B7280";

  const content = (
    <View style={[styles.row, { backgroundColor: cardBg, borderColor }]}>
      <View style={styles.rowText}>
        <Text style={[styles.rowTitle, { color: titleColor }]}>{item.title}</Text>
        <Text style={[styles.rowDescription, { color: descriptionColor }]}>{item.description}</Text>
      </View>
      <Text style={[styles.rowStatus, { color: shipped ? "#10B981" : descriptionColor }]}>
        {shipped ? "Ready" : "Planned"}
      </Text>
    </View>
  );

  if (!shipped) {
    return <View style={styles.rowWrapper}>{content}</View>;
  }

  return (
    <Link href={item.href} asChild>
      <Pressable style={styles.rowWrapper} accessibilityRole="button">
        {content}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 12,
  },
  rowWrapper: {
    borderRadius: 12,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  rowText: {
    flex: 1,
    gap: 4,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  rowDescription: {
    fontSize: 13,
  },
  rowStatus: {
    fontSize: 12,
    fontWeight: "600",
  },
});
