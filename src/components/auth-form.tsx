import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { RolePicker } from "@/components/admin/RolePicker";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { TextField } from "@/components/ui/TextField";
import { isPasswordValid, PASSWORD_RULES } from "@/constants/password-rules";
import { COLORS, FONTS } from "@/constants/theme";
import { SIGN_UP_ROLES, type SignUpRole } from "@/models/user";
import { authErrorMessage } from "@/services/auth-service";

type AuthFormProps = {
  submitLabel: string;
  onSubmit: (email: string, password: string, name: string, role: SignUpRole) => Promise<void>;
  withName?: boolean;
  withRole?: boolean;
  // Inscription : affiche et vérifie les règles du mot de passe (pas à la connexion, pour les anciens comptes)
  withPasswordRules?: boolean;
};

export function AuthForm({
  submitLabel,
  onSubmit,
  withName = false,
  withRole = false,
  withPasswordRules = false,
}: AuthFormProps) {
  const [name, setName] = useState("");
  const [role, setRole] = useState<SignUpRole>("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async () => {
    setError("");
    if (withPasswordRules && !isPasswordValid(password)) {
      setError("Le mot de passe ne respecte pas les règles indiquées.");
      return;
    }
    setSending(true);
    try {
      await onSubmit(email.trim(), password, name.trim(), role);
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={styles.form}>
      {withName && (
        <TextField label="Nom" value={name} onChangeText={setName} placeholder="Votre nom" autoComplete="name" />
      )}
      <TextField
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        placeholder="nom@exemple.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <PasswordField
        label="Mot de passe"
        value={password}
        onChangeText={setPassword}
        placeholder="••••••••"
        onSubmitEditing={submit}
        rules={withPasswordRules ? PASSWORD_RULES : undefined}
      />
      {withRole && (
        <RolePicker value={role} onChange={(value) => setRole(value as SignUpRole)} roles={SIGN_UP_ROLES} />
      )}
      {error !== "" && <Text style={styles.error}>{error}</Text>}
      <Button label={submitLabel} onPress={submit} loading={sending} style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 16 },
  error: { color: COLORS.danger, fontFamily: FONTS.regular },
  button: { paddingVertical: 12, marginTop: 4 },
});
