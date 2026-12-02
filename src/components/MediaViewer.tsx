import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { Image } from "expo-image";
import { useVideoPlayer, VideoView } from "expo-video";
import { useEffect, useState } from "react";
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { Icon } from "@/components/ui/Icon";
import { COLORS, RADIUS } from "@/constants/theme";
import { TYPE_LABELS, type Media } from "@/models/media";
import { getPlayableUrl } from "@/services/nasa";

interface Props {
  media: Media;
  onClose: () => void;
}

// Visionneuse plein écran : image agrandie, lecteur vidéo ou lecteur audio
export function MediaViewer({ media, onClose }: Props) {
  const [nasaSource, setNasaSource] = useState<{ id: string; url: string | null; error: string | null } | null>(null);

  // Médias NASA : on cherche une version lisible du fichier (l'original peut être un .tif ou une liste de fichiers)
  useEffect(() => {
    if (media.source === "user") return;
    const controller = new AbortController();
    getPlayableUrl(media.id, media.type, controller.signal)
      .then((url) => setNasaSource({ id: media.id, url, error: null }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setNasaSource({ id: media.id, url: null, error: err instanceof Error ? err.message : "Impossible de charger ce média." });
      });
    return () => controller.abort();
  }, [media]);

  // Médias de la communauté : le fichier envoyé est déjà lisible
  const source =
    media.source === "user"
      ? { url: media.path, error: null }
      : nasaSource?.id === media.id
        ? nasaSource
        : null;

  return (
    <Modal visible animationType="fade" onRequestClose={onClose} supportedOrientations={["portrait", "landscape"]}>
      <View style={styles.screen}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title} numberOfLines={2}>
              {media.name}
            </Text>
            <Text style={styles.meta} numberOfLines={1}>
              {TYPE_LABELS[media.type]}
              {media.credit ? ` · ${media.credit}` : ""}
            </Text>
          </View>
          <Pressable onPress={onClose} style={styles.close} accessibilityRole="button" accessibilityLabel="Fermer">
            <Icon name="close" size={26} color={COLORS.text} />
          </Pressable>
        </View>

        <View style={styles.body}>
          {!source ? (
            <ActivityIndicator size="large" color={COLORS.primary} />
          ) : source.error || !source.url ? (
            <Text style={styles.error}>{source.error ?? "Impossible de charger ce média."}</Text>
          ) : media.type === "image" ? (
            <Image source={source.url} style={styles.fill} contentFit="contain" transition={200} />
          ) : media.type === "video" ? (
            <VideoPlayer url={source.url} />
          ) : (
            <AudioPlayer url={source.url} cover={media.thumbnail} />
          )}
        </View>
      </View>
    </Modal>
  );
}

function VideoPlayer({ url }: { url: string }) {
  const player = useVideoPlayer(url, (p) => p.play());
  return (
    <VideoView
      player={player}
      style={styles.fill}
      contentFit="contain"
      nativeControls
      fullscreenOptions={{ enable: true }}
    />
  );
}

function formatTime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function AudioPlayer({ url, cover }: { url: string; cover: string | null }) {
  const player = useAudioPlayer(url);
  const status = useAudioPlayerStatus(player);

  const toggle = () => {
    if (status.playing) {
      player.pause();
      return;
    }
    // À la fin du son, on repart du début
    if (status.duration > 0 && status.currentTime >= status.duration) player.seekTo(0);
    player.play();
  };

  return (
    <View style={styles.audio}>
      {cover ? (
        <Image source={cover} style={styles.cover} contentFit="cover" />
      ) : (
        <View style={[styles.cover, styles.coverPlaceholder]}>
          <Icon name="audio" size={64} color={COLORS.text} />
        </View>
      )}
      <Pressable
        onPress={toggle}
        style={styles.playButton}
        accessibilityRole="button"
        accessibilityLabel={status.playing ? "Pause" : "Lecture"}
      >
        <Icon name={status.playing ? "pause" : "play"} size={36} color={COLORS.text} />
      </Pressable>
      <Text style={styles.time}>
        {formatTime(status.currentTime)} / {status.duration > 0 ? formatTime(status.duration) : "--:--"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#000" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerText: { flex: 1, gap: 2 },
  title: { color: COLORS.text, fontSize: 17, fontWeight: "700" },
  meta: { color: COLORS.muted, fontSize: 13 },
  close: { padding: 6, borderRadius: RADIUS.sm },
  body: { flex: 1, alignItems: "center", justifyContent: "center" },
  fill: { width: "100%", height: "100%" },
  error: { color: COLORS.danger, padding: 24, textAlign: "center" },
  audio: { alignItems: "center", gap: 20, padding: 24 },
  cover: { width: 260, height: 260, borderRadius: RADIUS.lg },
  coverPlaceholder: { backgroundColor: COLORS.placeholder, alignItems: "center", justifyContent: "center" },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.accent,
  },
  time: { color: COLORS.muted, fontSize: 14, fontVariant: ["tabular-nums"] },
});
