import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { Icon } from "@/components/ui/Icon";
import { COLORS, FONTS, RADIUS } from "@/constants/theme";

interface Props extends Omit<TextInputProps, "secureTextEntry"> {
  label: string;
  // Règles affichées sous le champ, cochées au fur et à mesure de la saisie
  rules?: { label: string; test: (password: string) => boolean }[];
}

export function PasswordField({ label, rules, value = "", style, ...inputProps }: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.field}>
        <TextInput
          placeholderTextColor={COLORS.muted}
          style={[styles.input, style]}
          value={value}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          {...inputProps}
        />
        <Pressable
          onPress={() => setVisible((current) => !current)}
          style={styles.toggle}
          accessibilityRole="button"
          accessibilityLabel={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        >
          <Icon name={visible ? "eyeOff" : "eye"} size={20} color={COLORS.muted} />
        </Pressable>
      </View>
      {rules && (
        <View style={styles.rules}>
          {rules.map((rule) => {
            const ok = rule.test(value);
            return (
              <Text key={rule.label} style={[styles.rule, ok && styles.ruleOk]}>
                {ok ? "✓" : "•"} {rule.label}
              </Text>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 6 },
  label: { color: COLORS.muted, fontSize: 12, fontFamily: FONTS.regular },
  field: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
  },
  input: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
    fontFamily: FONTS.regular,
  },
  toggle: { paddingHorizontal: 12, paddingVertical: 8 },
  rules: { gap: 2 },
  rule: { color: COLORS.muted, fontSize: 12, fontFamily: FONTS.regular },
  ruleOk: { color: COLORS.text },
});
