// Import graisse par graisse : seules ces 5 polices sont embarquées dans le build (pas toutes les graisses du paquet)
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";
import { SpaceGrotesk_600SemiBold } from "@expo-google-fonts/space-grotesk/600SemiBold";
import { SpaceGrotesk_700Bold } from "@expo-google-fonts/space-grotesk/700Bold";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import Head from "expo-router/head";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { HeaderActions } from "@/components/HeaderActions";
import { Logo } from "@/components/Logo";
import { COLORS, FONTS } from "@/constants/theme";
import { AuthProvider } from "@/context/AuthContext";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { useAuth } from "@/hooks/useAuth";

export default function RootLayout() {
  // Polices de l'app (voir FONTS dans le thème). En cas d'échec de chargement, l'app s'affiche avec la police système.
  const [fontsLoaded, fontsError] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
  });

  if (!fontsLoaded && !fontsError) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <AuthProvider>
      <FavoritesProvider>
        <Head>
          <title>Cosmos Gallery</title>
        </Head>
        <StatusBar style="light" />
        <RootStack />
      </FavoritesProvider>
    </AuthProvider>
  );
}

function RootStack() {
  const { user, isAdmin, initializing } = useAuth();

  if (initializing) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const spaceOptions = {
    title: "Espace utilisateur",
    headerTitle: () => <Logo />,
    headerRight: () => (
      <View style={styles.headerRight}>
        <HeaderActions />
      </View>
    ),
  };

  return (
    <Stack
      screenOptions={{
        title: "Cosmos Gallery",
        headerStyle: { backgroundColor: COLORS.surface },
        headerTintColor: COLORS.text,
        headerTitleStyle: { fontFamily: FONTS.title },
        headerShadowVisible: false,
        headerBackVisible: false,
        headerLeft: () => null,
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: "Catalogue", headerTitle: () => <Logo /> }} />
      <Stack.Protected guard={user !== null}>
        <Stack.Screen name="(user)" options={spaceOptions} />
      </Stack.Protected>
      <Stack.Protected guard={isAdmin}>
        <Stack.Screen name="admin" options={{ ...spaceOptions, title: "Administration" }} />
      </Stack.Protected>
      <Stack.Protected guard={user === null}>
        <Stack.Screen name="(auth)/sign-in" options={{ title: "Connexion", headerTitle: () => <Logo /> }} />
        <Stack.Screen name="(auth)/sign-up" options={{ title: "Inscription", headerTitle: () => <Logo /> }} />
      </Stack.Protected>
    </Stack>
  );
}

const styles = StyleSheet.create({
  headerRight: { marginRight: 12 },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.background },
});
