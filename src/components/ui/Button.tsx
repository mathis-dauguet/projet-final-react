import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from "react-native";
import { COLORS, FONTS, RADIUS } from "@/constants/theme";

// accent : action mise en avant (Publier), dans l'orange des favoris
export type ButtonVariant = "primary" | "accent" | "secondary" | "danger" | "ghost";

interface Props {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({ label, onPress, variant = "primary", disabled, loading, style }: Props) {
  // Survol à la souris (web) : chaque variante a sa couleur de survol
  const [hovered, setHovered] = useState(false);
  const inactive = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        hovered && !inactive && hoverStyles[variant],
        (pressed || disabled) && styles.dimmed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={COLORS.text} />
      ) : (
        <Text style={[styles.label, variant === "ghost" && !hovered && styles.ghostLabel]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  primary: { backgroundColor: COLORS.primary },
  accent: { backgroundColor: COLORS.accent },
  secondary: { backgroundColor: COLORS.surfaceAlt, borderColor: COLORS.border },
  danger: { backgroundColor: COLORS.danger },
  ghost: { backgroundColor: "transparent", borderColor: COLORS.border },
  dimmed: { opacity: 0.7 },
  label: { color: COLORS.text, fontSize: 14, fontFamily: FONTS.semibold },
  ghostLabel: { color: COLORS.muted },
});

const hoverStyles = StyleSheet.create({
  primary: { backgroundColor: "#2563eb" },
  accent: { backgroundColor: "#e0341b" },
  secondary: { borderColor: COLORS.muted },
  danger: { backgroundColor: "#dc2626" },
  // Annuler / Retour : fond légèrement éclairé et texte en blanc
  ghost: { backgroundColor: COLORS.surfaceAlt, borderColor: COLORS.muted },
});
