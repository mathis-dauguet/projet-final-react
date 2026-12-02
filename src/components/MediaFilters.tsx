import { Pressable, StyleSheet, Text, View } from "react-native";

import { TYPE_LABELS } from "@/components/MediaCard";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { COLORS, FONTS, RADIUS } from "@/constants/theme";
import type { SourceFilter, TypeFilter } from "@/hooks/useMediaFilters";
import { MEDIA_TYPES } from "@/models/media";

const TYPE_FILTERS: TypeFilter[] = ["all", ...MEDIA_TYPES];

const SOURCE_FILTERS: { value: SourceFilter; label: string }[] = [
  { value: "all", label: "Tous" },
  { value: "nasa", label: "NASA" },
  { value: "user", label: "Communauté" },
];

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  type: TypeFilter;
  onTypeChange: (value: TypeFilter) => void;
  source: SourceFilter;
  onSourceChange: (value: SourceFilter) => void;
}

export function MediaFilters({ search, onSearchChange, type, onTypeChange, source, onSourceChange }: Props) {
  const reset = () => {
    onSearchChange("");
    onTypeChange("all");
    onSourceChange("all");
  };

  return (
    <View style={styles.container}>
      <TextField
        label="Recherche"
        containerStyle={styles.search}
        value={search}
        onChangeText={onSearchChange}
        placeholder="Mot-clé (lune, mars, galaxie…)"
        autoCorrect={false}
        clearButtonMode="while-editing"
      />
      <View style={styles.typeGroup}>
        <Text style={styles.label}>Type de média</Text>
        <View style={styles.chips}>
          {TYPE_FILTERS.map((value) => {
            const active = value === type;
            return (
              <Pressable
                key={value}
                onPress={() => onTypeChange(value)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {value === "all" ? "Tous" : TYPE_LABELS[value]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={styles.typeGroup}>
        <Text style={styles.label}>Source</Text>
        <View style={styles.chips}>
          {SOURCE_FILTERS.map(({ value, label }) => {
            const active = value === source;
            return (
              <Pressable
                key={value}
                onPress={() => onSourceChange(value)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <Button label="Réinitialiser" variant="secondary" onPress={reset} style={styles.reset} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-end",
    gap: 16,
    padding: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
  },
  search: {
    flexGrow: 1,
    flexBasis: 240,
  },
  typeGroup: {
    gap: 6,
  },
  label: {
    color: COLORS.muted,
    fontSize: 12,
    fontFamily: FONTS.regular,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceAlt,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    color: COLORS.muted,
    fontSize: 14,
    fontFamily: FONTS.regular,
  },
  chipTextActive: {
    color: COLORS.text,
    fontFamily: FONTS.semibold,
  },
  reset: {
    paddingVertical: 9,
  },
});
