import { Link } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { AccountMenu } from "@/components/AccountMenu";
import { Icon } from "@/components/ui/Icon";
import { COLORS, FONTS, RADIUS } from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";

export function HeaderActions() {
  const { user } = useAuth();

  if (user) {
    return (
      <View style={styles.row}>
        {user.role === "photographer" && <PublishLink />}
        <AccountMenu />
      </View>
    );
  }

  return (
    <View style={styles.row}>
      <Link href="/sign-in" style={[styles.button, styles.ghost]}>
        Connexion
      </Link>
      <Link href="/sign-up" style={[styles.button, styles.primary]}>
        Inscription
      </Link>
    </View>
  );
}

// Bouton « Publier » des photographes, dans l'orange de l'étoile des favoris
function PublishLink() {
  const [hovered, setHovered] = useState(false);
  return (
    <Link href="/medias/new" asChild>
      <Pressable
        onHoverIn={() => setHovered(true)}
        onHoverOut={() => setHovered(false)}
        style={StyleSheet.flatten([styles.publish, hovered && styles.publishHovered])}
        accessibilityLabel="Publier un média"
      >
        <Icon name="add" size={18} color={COLORS.text} />
        <Text style={styles.publishLabel}>Publier</Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  button: {
    color: COLORS.text,
    fontSize: 14,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    overflow: "hidden",
    fontFamily: FONTS.semibold,
  },
  ghost: { borderColor: COLORS.border, color: COLORS.muted },
  primary: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  publish: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.accent,
  },
  publishHovered: { backgroundColor: "#e0341b" },
  publishLabel: { color: COLORS.text, fontSize: 14, fontFamily: FONTS.semibold },
});
