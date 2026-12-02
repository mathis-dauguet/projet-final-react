import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { Image } from "expo-image";
import { useVideoPlayer, VideoView } from "expo-video";
import { useEffect, useState } from "react";
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/components/ui/Icon";
import { COLORS, FONTS, RADIUS } from "@/constants/theme";
import { TYPE_LABELS, type Media } from "@/models/media";
import { getPlayableUrl } from "@/services/nasa";

interface Props {
  media: Media;
  onClose: () => void;
}

const PANEL_MAX_WIDTH = 1100;
// Hauteur réservée à l'en-tête de la fenêtre et aux marges autour
const PANEL_CHROME = 120;

// Visionneuse : fenêtre centrée sur fond sombre, avec l'image agrandie, le lecteur vidéo ou le lecteur audio
export function MediaViewer({ media, onClose }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [closeHovered, setCloseHovered] = useState(false);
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

  // Zone d'affichage en 16/9, limitée par la hauteur de l'écran
  const panelWidth = Math.min(width - 32, PANEL_MAX_WIDTH);
  const stageHeight = Math.max(
    200,
    Math.min((panelWidth * 9) / 16, height - insets.top - insets.bottom - PANEL_CHROME),
  );

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={onClose}
      supportedOrientations={["portrait", "landscape"]}
    >
      <View style={[styles.overlay, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
        {/* Un clic à côté de la fenêtre la ferme */}
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fermer" />

        <View style={[styles.panel, { width: panelWidth }]}>
          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.title} numberOfLines={1}>
                {media.name}
              </Text>
              <Text style={styles.meta} numberOfLines={1}>
                {TYPE_LABELS[media.type]}
                {media.credit ? ` · ${media.credit}` : ""}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              onHoverIn={() => setCloseHovered(true)}
              onHoverOut={() => setCloseHovered(false)}
              style={[styles.close, closeHovered && styles.closeHovered]}
              accessibilityRole="button"
              accessibilityLabel="Fermer"
            >
              <Icon name="close" size={20} color={COLORS.text} />
            </Pressable>
          </View>

          <View style={[styles.stage, media.type === "audio" ? styles.stageAudio : { height: stageHeight }]}>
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
  overlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: "rgba(5, 6, 12, 0.88)",
  },
  panel: {
    overflow: "hidden",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerText: { flex: 1, gap: 2 },
  title: { color: COLORS.text, fontSize: 18, fontFamily: FONTS.titleSemibold },
  meta: { color: COLORS.muted, fontSize: 13, fontFamily: FONTS.regular },
  close: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.surfaceAlt,
  },
  closeHovered: { backgroundColor: COLORS.border },
  stage: { width: "100%", alignItems: "center", justifyContent: "center", backgroundColor: COLORS.background },
  stageAudio: { paddingVertical: 8 },
  fill: { width: "100%", height: "100%" },
  error: { color: COLORS.danger, padding: 24, textAlign: "center", fontFamily: FONTS.regular },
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
  time: { color: COLORS.muted, fontSize: 14, fontVariant: ["tabular-nums"], fontFamily: FONTS.regular },
});
