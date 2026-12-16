import { Link, usePathname, type Href } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Icon, type IconName } from "@/components/ui/Icon";
import { COLORS, FONTS, RADIUS } from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";
import { useFavorites } from "@/hooks/useFavorites";

type Item = { href: Href; path: string; icon: IconName; label: string; count?: number };

export function UserSidebar({ compact }: { compact: boolean }) {
  const { user, isAdmin } = useAuth();
  const { favorites, canFavorite } = useFavorites();
  const pathname = usePathname();

  const items: Item[] = [
    { href: "/account", path: "/account", icon: "account", label: "Mon compte" },
  ];
  if (canFavorite) {
    items.push({ href: "/favoris", path: "/favoris", icon: "favorites", label: "Mes favoris", count: favorites.length });
  }
  if (isAdmin) {
    items.push(
      { href: "/admin/users", path: "/admin/users", icon: "users", label: "Utilisateurs" },
      { href: "/admin/medias", path: "/admin/medias", icon: "manageMedias", label: "Médias" },
    );
  }
  if (user?.role === "photographer") {
    items.push(
      { href: "/medias", path: "/medias", icon: "myMedias", label: "Mes médias" },
      { href: "/medias/new", path: "/medias/new", icon: "publish", label: "Publier un média" },
    );
  }

  return (
    <View style={[styles.sidebar, compact && styles.sidebarCompact]}>
      {!compact && (
        <View style={styles.profile}>
          <Text style={styles.section}>{isAdmin ? "Administrateur" : "Espace utilisateur"}</Text>
          <Text style={styles.email} numberOfLines={1}>
            {user?.email}
          </Text>
        </View>
      )}
      <View style={[styles.nav, compact && styles.navCompact]}>
        {items.map((item) => (
          <SidebarItem key={item.path} item={item} active={pathname === item.path} />
        ))}
      </View>
    </View>
  );
}

function SidebarItem({ item, active }: { item: Item; active: boolean }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Link href={item.href} replace asChild>
      <Pressable
        onHoverIn={() => setHovered(true)}
        onHoverOut={() => setHovered(false)}
        style={StyleSheet.flatten([styles.item, (active || hovered) && styles.itemActive])}
      >
        <Icon name={item.icon} size={20} color={active ? COLORS.accent : COLORS.muted} />
        <Text style={[styles.label, (active || hovered) && styles.labelActive]}>{item.label}</Text>
        {item.count !== undefined && <Text style={styles.count}>{item.count}</Text>}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 240,
    padding: 16,
    gap: 24,
    backgroundColor: COLORS.surface,
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
  },
  sidebarCompact: {
    width: "100%",
    paddingVertical: 8,
    borderRightWidth: 0,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  profile: { gap: 4, paddingHorizontal: 8 },
  section: { color: COLORS.muted, fontSize: 12, textTransform: "uppercase", letterSpacing: 1, fontFamily: FONTS.regular },
  email: { color: COLORS.text, fontSize: 14, fontFamily: FONTS.semibold },
  nav: { gap: 4 },
  navCompact: { flexDirection: "row", gap: 8 },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: RADIUS.sm,
  },
  itemActive: { backgroundColor: COLORS.surfaceAlt },
  label: { color: COLORS.muted, fontSize: 14, fontFamily: FONTS.semibold },
  labelActive: { color: COLORS.text },
  count: { color: COLORS.muted, fontSize: 12, fontFamily: FONTS.regular },
});
