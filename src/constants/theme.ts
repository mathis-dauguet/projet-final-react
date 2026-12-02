// Couleurs de la maquette (thème sombre NASA Media), à réutiliser dans toute l'app
export const COLORS = {
  background: "#05060c", // fond de page
  surface: "#161a2b", // en-tête, cartes, barre de filtres
  surfaceAlt: "#1e2337", // champs de saisie, bouton secondaire
  border: "#2a2f45",
  text: "#ffffff",
  muted: "#8b90a8", // textes secondaires (auteur, date)
  primary: "#3b82f6", // boutons bleus (Rechercher, Inscription)
  danger: "#ef4444", // bouton danger (déconnexion)
  accent: "#ff3d22", // rouge/orange du logo
  placeholder: "#3b1d6e", // fond des vignettes sans image (violet de la maquette)
};

export const RADIUS = {
  sm: 6,
  md: 8,
  lg: 12,
};

export const CONTENT_MAX_WIDTH = 1312;

// Polices de l'app, chargées au démarrage (_layout.tsx) : Space Grotesk pour les titres, Inter pour le texte.
// Une police personnalisée a un fichier par graisse : on choisit la graisse par le nom, pas avec fontWeight.
export const FONTS = {
  regular: "Inter_400Regular",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
  titleSemibold: "SpaceGrotesk_600SemiBold",
  title: "SpaceGrotesk_700Bold",
};
