import { router } from "expo-router";
import Head from "expo-router/head";
import { useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";

import { MediaFilePreview } from "@/components/MediaFilePreview";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { MEDIA_NAME_MAX } from "@/constants/media-rules";
import { COLORS, FONTS, RADIUS } from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";
import { pickFile, pickFromGallery, publishMedia, type PickedFile } from "@/services/media-upload";

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Une erreur est survenue. Réessayez.";
}

export default function NewMediaScreen() {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [file, setFile] = useState<PickedFile | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const choose = async (picker: () => Promise<PickedFile | null>) => {
    setError(null);
    try {
      const picked = await picker();
      if (picked) setFile(picked);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const publish = async () => {
    if (!file) return;
    setPublishing(true);
    setError(null);
    try {
      await publishMedia(name, file);
      router.replace("/medias");
    } catch (err) {
      setError(errorMessage(err));
      setPublishing(false);
    }
  };

  if (user?.role !== "photographer") {
    return (
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Publier un média</Text>
          <Text style={styles.subtitle}>Seuls les comptes photographes peuvent publier des médias.</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Head>
        <title>Publier un média · Cosmos Gallery</title>
      </Head>
      <View style={styles.card}>
        <View style={styles.hero}>
          <Text style={styles.title}>Publier un média</Text>
          <Text style={styles.subtitle}>Image (JPEG, PNG, WebP, 10 Mo), vidéo (MP4, 100 Mo) ou son (MP3, M4A, 20 Mo).</Text>
        </View>

        <TextField
          label={`Titre (${name.trim().length}/${MEDIA_NAME_MAX})`}
          value={name}
          onChangeText={setName}
          maxLength={MEDIA_NAME_MAX}
          placeholder="Lever de Lune sur la mer"
        />

        <View style={styles.pickers}>
          <Button label="Choisir un fichier" variant="secondary" onPress={() => choose(pickFile)} />
          {Platform.OS !== "web" && (
            <Button label="Depuis la galerie" variant="secondary" onPress={() => choose(pickFromGallery)} />
          )}
        </View>

        {file && (
          <MediaFilePreview
            imageUri={file.type === "image" ? file.uri : null}
            type={file.type}
            name={file.name}
            size={file.size}
          />
        )}

        {error && <Text style={styles.error}>{error}</Text>}

        <Button
          label="Publier"
          variant="accent"
          onPress={publish}
          loading={publishing}
          disabled={!file || name.trim().length === 0}
          style={styles.publish}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingTop: 32 },
  card: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    padding: 24,
    gap: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
  },
  hero: { gap: 6 },
  title: { color: COLORS.text, fontSize: 26, fontFamily: FONTS.title },
  subtitle: { color: COLORS.muted, fontSize: 14, fontFamily: FONTS.regular },
  pickers: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  error: { color: COLORS.danger, fontFamily: FONTS.regular },
  publish: { alignSelf: "flex-start", paddingHorizontal: 24 },
});
