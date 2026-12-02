// Mot de passe d'un nouveau compte : mêmes règles que la politique de mots de passe Firebase Auth
// (console → Authentication → Paramètres → Règles relatives aux mots de passe)

export const PASSWORD_RULES = [
  { label: "8 caractères minimum", test: (password: string) => password.length >= 8 },
  { label: "Une majuscule", test: (password: string) => /[A-Z]/.test(password) },
  { label: "Un caractère spécial (! ? @ # …)", test: (password: string) => /[^A-Za-z0-9]/.test(password) },
];

export function isPasswordValid(password: string): boolean {
  return PASSWORD_RULES.every((rule) => rule.test(password));
}
