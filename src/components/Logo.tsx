import { Image } from "expo-image";
import { Link } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";
import { COLORS, FONTS } from "@/constants/theme";

export function Logo() {
  return (
    <Link href="/" asChild>
      <Pressable accessibilityLabel="Retour au catalogue" style={styles.row}>
        <Image source={require("@/assets/favicon.png")} style={styles.logo} contentFit="contain" accessibilityIgnoresInvertColors />
        <Text style={styles.name}>Cosmos Gallery</Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { width: 32, height: 32 },
  name: { color: COLORS.text, fontSize: 18, fontFamily: FONTS.title },
});
