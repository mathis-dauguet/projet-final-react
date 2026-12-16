import { router, type Href } from "expo-router";
import { useRef, useState, type ComponentRef, type ReactNode } from "react";
import { Dimensions, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS, FONTS, RADIUS } from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";
import { useFavorites } from "@/hooks/useFavorites";
import { ROLE_LABELS } from "@/models/user";
import { signOut } from "@/services/auth-service";

interface Anchor {
  top: number;
  right: number;
}

// Initiale affichée dans l'avatar : celle du nom, sinon de l'e-mail
function initial(name: string, email: string): string {
  return (name.trim() || email).charAt(0).toUpperCase() || "?";
}

export function AccountMenu() {
  const { user, isAdmin } = useAuth();
  const { favorites, canFavorite } = useFavorites();
  const buttonRef = useRef<ComponentRef<typeof Pressable>>(null);
  const [anchor, setAnchor] = useState<Anchor | null>(null);

  const open = () => {
    buttonRef.current?.measureInWindow((x, y, width, height) => {
      const windowWidth = Dimensions.get("window").width;
      setAnchor({ top: y + height + 6, right: windowWidth - (x + width) });
    });
  };
  const close = () => setAnchor(null);

  const go = (href: Href) => {
    close();
    router.push(href);
  };

  return (
    <>
      <Pressable
        ref={buttonRef}
        onPress={open}
        style={styles.button}
        accessibilityRole="button"
        accessibilityLabel="Menu du compte"
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarLabel}>{initial(user?.name ?? "", user?.email ?? "")}</Text>
        </View>
        <Text style={styles.caret}>{anchor ? "▴" : "▾"}</Text>
      </Pressable>

      <Modal visible={anchor !== null} transparent animationType="fade" onRequestClose={close}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} />
        {anchor && (
          <View style={[styles.menu, anchor]}>
            <View style={styles.identity}>
              <Text style={styles.identityName} numberOfLines={1}>
                {user?.name || user?.email}
              </Text>
              <Text style={styles.identityRole}>{user ? ROLE_LABELS[user.role] : ""}</Text>
            </View>
            <View style={styles.divider} />
            {canFavorite && (
              <MenuItem onPress={() => go("/favoris")}>
                <Text style={styles.star}>★ </Text>
                <Text style={styles.itemLabel}>Mes favoris</Text>
                <Text style={styles.count}>{favorites.length}</Text>
              </MenuItem>
            )}
            <MenuItem onPress={() => go("/account")}>
              <Text style={styles.itemLabel}>Mon compte</Text>
            </MenuItem>
            {user?.role === "photographer" && (
              <MenuItem onPress={() => go("/medias")}>
                <Text style={styles.itemLabel}>Mes médias</Text>
              </MenuItem>
            )}
            {isAdmin && (
              <>
                <MenuItem onPress={() => go("/admin/users")}>
                  <Text style={styles.itemLabel}>Gérer les utilisateurs</Text>
                </MenuItem>
                <MenuItem onPress={() => go("/admin/medias")}>
                  <Text style={styles.itemLabel}>Gérer les médias</Text>
                </MenuItem>
              </>
            )}
            <View style={styles.divider} />
            <MenuItem
              onPress={() => {
                close();
                signOut();
              }}
            >
              <Text style={[styles.itemLabel, styles.danger]}>Se déconnecter</Text>
            </MenuItem>
          </View>
        )}
      </Modal>
    </>
  );
}

function MenuItem({ onPress, children }: { onPress: () => void; children: ReactNode }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 2,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
  },
  avatarLabel: { color: COLORS.text, fontSize: 15, fontFamily: FONTS.bold },
  caret: { color: COLORS.muted, fontSize: 11, fontFamily: FONTS.regular },
  identity: { paddingVertical: 8, paddingHorizontal: 14, gap: 2 },
  identityName: { color: COLORS.text, fontSize: 14, fontFamily: FONTS.bold },
  identityRole: { color: COLORS.muted, fontSize: 12, fontFamily: FONTS.regular },
  menu: {
    position: "absolute",
    minWidth: 200,
    paddingVertical: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  itemPressed: { backgroundColor: COLORS.surfaceAlt },
  itemLabel: { flex: 1, color: COLORS.text, fontSize: 14, fontFamily: FONTS.regular },
  star: { color: COLORS.accent, fontFamily: FONTS.regular },
  count: {
    color: COLORS.muted,
    fontSize: 12,
    backgroundColor: COLORS.surfaceAlt,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: "hidden",
    fontFamily: FONTS.semibold,
  },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 6 },
  danger: { color: COLORS.danger },
});
