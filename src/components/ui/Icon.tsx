import { SymbolView, type SymbolViewProps } from "expo-symbols";
import type { StyleProp, ViewStyle } from "react-native";

import { COLORS } from "@/constants/theme";

// Icônes de l'app : SF Symbols sur iOS, Material Symbols sur Android et le web (expo-symbols)
const ICONS = {
  eye: { ios: "eye", android: "visibility", web: "visibility" },
  eyeOff: { ios: "eye.slash", android: "visibility_off", web: "visibility_off" },
  account: { ios: "person.crop.circle", android: "account_circle", web: "account_circle" },
  favorites: { ios: "star", android: "star", web: "star" },
  myMedias: { ios: "photo.on.rectangle", android: "photo_library", web: "photo_library" },
  publish: { ios: "plus.circle", android: "add_circle", web: "add_circle" },
  add: { ios: "plus", android: "add", web: "add" },
  users: { ios: "person.2", android: "group", web: "group" },
  manageMedias: { ios: "square.stack", android: "perm_media", web: "perm_media" },
  play: { ios: "play.fill", android: "play_arrow", web: "play_arrow" },
  pause: { ios: "pause.fill", android: "pause", web: "pause" },
  expand: { ios: "arrow.up.left.and.arrow.down.right", android: "open_in_full", web: "open_in_full" },
  close: { ios: "xmark", android: "close", web: "close" },
  note: { ios: "square.and.pencil", android: "edit_note", web: "edit_note" },
  audio: { ios: "waveform", android: "graphic_eq", web: "graphic_eq" },
} satisfies Record<string, SymbolViewProps["name"]>;

export type IconName = keyof typeof ICONS;

interface Props {
  name: IconName;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export function Icon({ name, size = 20, color = COLORS.text, style }: Props) {
  return <SymbolView name={ICONS[name]} size={size} tintColor={color} style={style} />;
}
