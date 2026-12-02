import Head from "expo-router/head";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { RolePicker } from "@/components/admin/RolePicker";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { COLORS, RADIUS } from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";
import { ROLE_LABELS, SIGN_UP_ROLES, type SignUpRole } from "@/models/user";
import { authErrorMessage, signOut } from "@/services/auth-service";
import { updateOwnProfile } from "@/services/users-service";

const NAME_MIN = 2;
const NAME_MAX = 50;

export default function AccountScreen() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  // Un admin ne change pas son propre rôle : seuls user et photographer sont modifiables ici
  const canChangeRole = user?.role === "user" || user?.role === "photographer";
  const [role, setRole] = useState<SignUpRole>(user?.role === "photographer" ? "photographer" : "user");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  if (!user) return null;

  const trimmed = name.trim();
  const changed = trimmed !== user.name || (canChangeRole && role !== user.role);

  const save = async () => {
    if (trimmed.length < NAME_MIN || trimmed.length > NAME_MAX) {
      setMessage({ text: `Le nom doit contenir entre ${NAME_MIN} et ${NAME_MAX} caractères.`, error: true });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      await updateOwnProfile(user.uid, { name: trimmed, ...(canChangeRole && { role }) });
      setMessage({ text: "Modifications enregistrées.", error: false });
    } catch (err) {
      setMessage({ text: authErrorMessage(err), error: true });
    } finally {
      setSaving(false);
    }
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
  title: { color: COLORS.text, fontSize: 26, fontWeight: "800" },
  info: { gap: 4 },
  label: { fontSize: 13, color: COLORS.muted },
  email: { fontSize: 17, fontWeight: "700", color: COLORS.text },
  hint: { fontSize: 12, color: COLORS.muted },
  error: { color: COLORS.danger },
  success: { color: COLORS.text, fontWeight: "600" },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
});
