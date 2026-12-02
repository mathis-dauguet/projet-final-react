import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Dialog } from "@/components/admin/Dialog";
import { FavoriteNote } from "@/components/FavoriteNote";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { COLORS, FONTS } from "@/constants/theme";
import { useFavorites } from "@/hooks/useFavorites";
import type { Media } from "@/models/media";

// Icône sur la carte d'un média : ouvre une modale pour écrire la note du favori
export function FavoriteNoteButton({ media }: { media: Media }) {
  const { isFavorite, isPending, noteOf, toggleFavorite } = useFavorites();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const favorite = isFavorite(media);
  const hasNote = favorite && noteOf(media) !== "";

  const addToFavorites = async () => {
    setError("");
    try {
      await toggleFavorite(media);
    } catch {
      setError("Impossible d'ajouter ce média aux favoris.");
    }
  };

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={hasNote ? "Modifier ma note" : "Ajouter une note"}
      >
        <Icon name="note" size={22} color={hasNote ? COLORS.accent : COLORS.muted} />
      </Pressable>

      {open && (
        <Dialog visible title="Ma note" onClose={() => setOpen(false)}>
          <Text style={styles.media} numberOfLines={2}>
            {media.name}
          </Text>
          {!favorite && (
            <View style={styles.add}>
              <Button
                label="Ajouter aux favoris"
                variant="secondary"
                onPress={addToFavorites}
                loading={isPending(media)}
              />
              {error !== "" && <Text style={styles.error}>{error}</Text>}
            </View>
          )}
          <FavoriteNote media={media} onSaved={() => setOpen(false)} />
          <Button label="Fermer" variant="ghost" onPress={() => setOpen(false)} style={styles.close} />
        </Dialog>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  media: { color: COLORS.text, fontFamily: FONTS.semibold },
  add: { gap: 6, alignItems: "flex-start" },
  error: { color: COLORS.danger, fontSize: 13, fontFamily: FONTS.regular },
  close: { alignSelf: "flex-end" },
});
