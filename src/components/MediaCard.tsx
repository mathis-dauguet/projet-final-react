import { Image } from "expo-image";
import { Link } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { FavoriteButton } from "@/components/FavoriteButton";
import { FavoriteNoteButton } from "@/components/FavoriteNoteButton";
import { MediaViewer } from "@/components/MediaViewer";
import { Icon } from "@/components/ui/Icon";
import { COLORS, FONTS, RADIUS } from "@/constants/theme";
import { useFavorites } from "@/hooks/useFavorites";
import { TYPE_LABELS, type Media } from "@/models/media";

// Réexporté ici pour les écrans qui l'importaient depuis MediaCard
export { TYPE_LABELS };

const DATE_FORMAT = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" });

interface Props {
  media: Media;
  variant: "grid" | "list";
}

export function MediaCard({ media, variant }: Props) {
  const { canFavorite } = useFavorites();
  const isList = variant === "list";
  const thumbnailStyle = isList ? styles.thumbnailList : styles.thumbnailGrid;
  const [viewerOpen, setViewerOpen] = useState(false);

  return (
    <View style={[styles.card, isList && styles.cardList]}>
      {/* Un appui sur la vignette ouvre la visionneuse (image agrandie, lecture vidéo ou audio) */}
      <Pressable
        onPress={() => setViewerOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={media.type === "image" ? "Agrandir l'image" : "Lire le média"}
      >
        {media.thumbnail ? (
          <Image source={media.thumbnail} style={thumbnailStyle} contentFit="cover" transition={200} />
        ) : (
          <View style={[thumbnailStyle, styles.placeholder]}>
            <Text style={styles.placeholderText}>{TYPE_LABELS[media.type]}</Text>
          </View>
        )}
        <View style={[styles.viewBadge, isList && styles.viewBadgeList]}>
          <Icon name={media.type === "image" ? "expand" : "play"} size={isList ? 16 : 20} color={COLORS.text} />
        </View>
      </Pressable>
      {viewerOpen && <MediaViewer media={media} onClose={() => setViewerOpen(false)} />}
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, !isList && styles.titleGrid]} numberOfLines={2}>
            {media.name}
          </Text>
          {canFavorite && (
            <View style={styles.actions}>
              <FavoriteNoteButton media={media} />
              <FavoriteButton media={media} />
            </View>
          )}
        </View>
        {media.source === "user" && media.author_id ? (
          <Link
            href={{ pathname: "/photographers/[id]", params: { id: media.author_id } }}
            style={[styles.credit, styles.authorLink]}
            numberOfLines={1}
          >
            Photographe de la communauté
          </Link>
        ) : (
          <Text style={styles.credit} numberOfLines={1}>
            {media.credit ?? TYPE_LABELS[media.type]}
          </Text>
        )}
        <Text style={styles.date}>
          {DATE_FORMAT.format(media.created_at)} · {TYPE_LABELS[media.type]}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardList: {
    flexDirection: "row",
    alignItems: "center",
  },
  thumbnailGrid: {
    width: "100%",
    aspectRatio: 310 / 190,
  },
  thumbnailList: {
    width: 96,
    height: 96,
  },
  viewBadge: {
    position: "absolute",
    right: 8,
    bottom: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },
  viewBadgeList: {
    right: 4,
    bottom: 4,
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  placeholder: {
    backgroundColor: COLORS.placeholder,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    color: COLORS.text,
    fontFamily: FONTS.semibold,
  },
  body: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 4,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  title: {
    flex: 1,
    color: COLORS.text,
    fontSize: 15,
    lineHeight: 20,
    fontFamily: FONTS.semibold,
  },
  titleGrid: {
    minHeight: 40, // toujours 2 lignes réservées : cartes de même hauteur dans la grille
  },
  credit: {
    color: COLORS.muted,
    fontSize: 13,
    fontFamily: FONTS.regular,
  },
  authorLink: {
    color: COLORS.primary,
  },
  date: {
    color: COLORS.muted,
    fontSize: 12,
    opacity: 0.8,
    fontFamily: FONTS.regular,
  },
});
