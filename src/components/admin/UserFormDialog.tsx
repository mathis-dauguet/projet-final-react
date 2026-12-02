import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Dialog } from "@/components/admin/Dialog";
import { RolePicker } from "@/components/admin/RolePicker";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { TextField } from "@/components/ui/TextField";
import { isPasswordValid, PASSWORD_RULES } from "@/constants/password-rules";
import { COLORS, FONTS } from "@/constants/theme";
import type { Role, User } from "@/models/user";
import { authErrorMessage } from "@/services/auth-service";
import { hideMediasOfAuthor, restoreMediasOfAuthor } from "@/services/community-medias";
import { createUser, updateUser } from "@/services/users-service";

interface Props {
  // `null` : création, sinon modification de cet utilisateur
  user: User | null;
  // Le rôle ne peut pas être changé (soi-même ou dernier admin, RG-USR-12)
  roleLocked: boolean;
  onClose: () => void;
}

export function UserFormDialog({ user, roleLocked, onClose }: Props) {
  const editing = user !== null;
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>(user?.role ?? "user");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!name.trim()) {
      setError("Le nom est obligatoire.");
      return;
    }
    if (!editing && !isPasswordValid(password)) {
      setError("Le mot de passe ne respecte pas les règles indiquées.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      if (editing) {
        // Même règle que dans « Mon compte » : médias masqués en quittant le rôle Photographe, réaffichés au retour
        const leavingPhotographer = user.role === "photographer" && role !== "photographer";
        const becomingPhotographer = user.role !== "photographer" && role === "photographer";
        if (leavingPhotographer) await hideMediasOfAuthor(user.id);
        await updateUser(user.id, { name, role });
        if (becomingPhotographer) await restoreMediasOfAuthor(user.id);
      } else {
        await createUser({ email, password, name, role });
      }
      onClose();
    } catch (e) {
      setError(authErrorMessage(e));
      setSaving(false);
    }
  };

  return (
    <Dialog visible title={editing ? "Modifier l'utilisateur" : "Nouvel utilisateur"} onClose={onClose}>
      <TextField label="Nom" value={name} onChangeText={setName} placeholder="Nom affiché" />
      <TextField
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        placeholder="nom@exemple.com"
        keyboardType="email-address"
        autoCapitalize="none"
        editable={!editing}
        style={editing && styles.readonly}
      />
      {editing ? (
        <Text style={styles.hint}>L&apos;e-mail et le mot de passe sont gérés par l&apos;utilisateur.</Text>
      ) : (
        <PasswordField
          label="Mot de passe provisoire"
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          rules={PASSWORD_RULES}
        />
      )}
      <RolePicker value={role} onChange={setRole} disabled={roleLocked} />
      {roleLocked && <Text style={styles.hint}>Vous ne pouvez pas modifier ce rôle (il faut au moins un admin).</Text>}
      {user?.role === "photographer" && role !== "photographer" && (
        <Text style={styles.hint}>Ses médias publiés seront masqués, et réapparaîtront s&apos;il redevient Photographe.</Text>
      )}
      {error !== "" && <Text style={styles.error}>{error}</Text>}
      <View style={styles.actions}>
        <Button label="Annuler" variant="ghost" onPress={onClose} />
        <Button label={editing ? "Enregistrer" : "Créer"} onPress={submit} loading={saving} />
      </View>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  readonly: { opacity: 0.6 },
  hint: { color: COLORS.muted, fontSize: 12, fontFamily: FONTS.regular },
  error: { color: COLORS.danger, fontFamily: FONTS.regular },
  actions: { flexDirection: "row", justifyContent: "flex-end", gap: 8, marginTop: 4 },
});
