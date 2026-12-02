import Head from "expo-router/head";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { RolePicker } from "@/components/admin/RolePicker";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { TextField } from "@/components/ui/TextField";
import { COLORS, FONTS, RADIUS } from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";
import { ROLE_LABELS, SIGN_UP_ROLES, type SignUpRole } from "@/models/user";
import { authErrorMessage, signOut } from "@/services/auth-service";
import { countPublishedMedias, hideMediasOfAuthor, restoreMediasOfAuthor } from "@/services/community-medias";
import { updateOwnProfile } from "@/services/users-service";

const NAME_MIN = 2;
const NAME_MAX = 50;

function medias(count: number): string {
  return `${count} média${count > 1 ? "s" : ""}`;
}

export default function AccountScreen() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  // Un admin ne change pas son propre rôle : seuls user et photographer sont modifiables ici
  const canChangeRole = user?.role === "user" || user?.role === "photographer";
  const [role, setRole] = useState<SignUpRole>(user?.role === "photographer" ? "photographer" : "user");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  // Nombre de médias à masquer, affiché dans la confirmation avant de passer Utilisateur
  const [confirmCount, setConfirmCount] = useState<number | null>(null);

  if (!user) return null;

  const trimmed = name.trim();
  const changed = trimmed !== user.name || (canChangeRole && role !== user.role);
  const leavingPhotographer = canChangeRole && user.role === "photographer" && role === "user";
  const becomingPhotographer = canChangeRole && user.role === "user" && role === "photographer";

  const apply = async () => {
    setSaving(true);
    setMessage(null);
    let hidden = 0;
    try {
      // Les médias sont masqués avant le changement de rôle : si ça échoue, le rôle ne change pas
      if (leavingPhotographer) hidden = await hideMediasOfAuthor(user.uid);
      try {
        await updateOwnProfile(user.uid, { name: trimmed, ...(canChangeRole && { role }) });
      } catch (err) {
        if (hidden > 0) await restoreMediasOfAuthor(user.uid).catch(() => undefined);
        throw err;
      }
      const restored = becomingPhotographer ? await restoreMediasOfAuthor(user.uid) : 0;

      let text = "Modifications enregistrées.";
      if (hidden > 0) text += ` ${medias(hidden)} masqué${hidden > 1 ? "s" : ""}.`;
      if (restored > 0) text += ` ${medias(restored)} de nouveau visible${restored > 1 ? "s" : ""}.`;
      setMessage({ text, error: false });
    } catch (err) {
      setMessage({ text: authErrorMessage(err), error: true });
    } finally {
      setSaving(false);
      setConfirmCount(null);
    }
  };

  const save = async () => {
    if (trimmed.length < NAME_MIN || trimmed.length > NAME_MAX) {
      setMessage({ text: `Le nom doit contenir entre ${NAME_MIN} et ${NAME_MAX} caractères.`, error: true });
      return;
    }
    if (leavingPhotographer) {
      setSaving(true);
      try {
        const count = await countPublishedMedias(user.uid);
        if (count > 0) {
          setConfirmCount(count);
          setSaving(false);
          return;
        }
      } catch (err) {
        setMessage({ text: authErrorMessage(err), error: true });
        setSaving(false);
        return;
      }
    }
    await apply();
  };

  return (
    <View style={styles.screen}>
      <Head>
        <title>Mon compte · Cosmos Gallery</title>
      </Head>
      <View style={styles.card}>
        <Text style={styles.title}>Mon compte</Text>
        <View style={styles.info}>
          <Text style={styles.label}>Connecté en tant que</Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>

        <TextField label="Nom" value={name} onChangeText={setName} maxLength={NAME_MAX} autoComplete="name" />

        {canChangeRole ? (
          <View style={styles.info}>
            <RolePicker value={role} onChange={(value) => setRole(value as SignUpRole)} roles={SIGN_UP_ROLES} />
            <Text style={styles.hint}>Un compte Photographe peut publier ses propres médias.</Text>
          </View>
        ) : (
          <View style={styles.info}>
            <Text style={styles.label}>Rôle</Text>
            <Text style={styles.email}>{ROLE_LABELS[user.role]}</Text>
          </View>
        )}

        {message && <Text style={message.error ? styles.error : styles.success}>{message.text}</Text>}

        <View style={styles.actions}>
          <Button label="Enregistrer" onPress={save} loading={saving} disabled={!changed} />
          <Button label="Se déconnecter" variant="danger" onPress={signOut} />
        </View>
      </View>

      <ConfirmModal
        visible={confirmCount !== null}
        title="Passer en compte Utilisateur ?"
        message={
          (confirmCount ?? 0) > 1
            ? `Vous avez ${medias(confirmCount ?? 0)} publiés. Ils seront masqués du catalogue et de votre profil, et réapparaîtront si vous redevenez Photographe.`
            : "Vous avez 1 média publié. Il sera masqué du catalogue et de votre profil, et réapparaîtra si vous redevenez Photographe."
        }
        confirmLabel="Passer en Utilisateur"
        danger
        loading={saving}
        onConfirm={apply}
        onCancel={() => setConfirmCount(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background, padding: 16, paddingTop: 32 },
  card: {
    width: "100%",
    maxWidth: 520,
    padding: 24,
    gap: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
  },
  title: { color: COLORS.text, fontSize: 26, fontFamily: FONTS.title },
  info: { gap: 4 },
  label: { fontSize: 13, color: COLORS.muted, fontFamily: FONTS.regular },
  email: { fontSize: 17, color: COLORS.text, fontFamily: FONTS.bold },
  hint: { fontSize: 12, color: COLORS.muted, fontFamily: FONTS.regular },
  error: { color: COLORS.danger, fontFamily: FONTS.regular },
  success: { color: COLORS.text, fontFamily: FONTS.semibold },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
});
