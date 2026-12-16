# Firestore : rôles, règles de sécurité et index

## Où sont les rôles ?

Firebase n'a pas de menu « Rôles » : le rôle est un **champ de nos données**, dans Firestore.

```
users                       ← collection des profils
 └─ {uid}                   ← un document par compte (son ID = l'UID Firebase Auth)
     ├─ email, name
     ├─ role                ← "user", "photographer" ou "admin"
     ├─ created_at, updated_at
     └─ deleted_at          ← null, ou date de suppression (compte désactivé)
```

- Console Firebase → **Firestore** → onglet **Données** → `users`.
- L'UID d'un compte se trouve dans **Sécurité → Authentication → Users**.
- À l'inscription, on choisit `user` ou `photographer`. Le rôle `admin` n'est donné que par un admin, depuis `/admin/users`.
- **Le premier admin se crée à la main** : dans la console, ouvrir son document `users/{uid}` et mettre `role` à `admin`.
- Un compte créé avant l'ajout des rôles reçoit un profil `user` à sa prochaine connexion.

## À quoi sert `firestore.rules` ?

Firestore applique **uniquement les règles publiées dans la console**. Le fichier [`firestore.rules`](../firestore.rules) du dépôt est la **version de référence** de ces règles :

- il est versionné dans Git (historique, retour en arrière) ;
- il est relu dans les PR, comme le code ;
- tout le monde sait ce qui doit être en ligne.

L'app cache les boutons qu'un rôle ne peut pas utiliser, mais ce sont **ces règles qui bloquent réellement l'accès** : n'importe qui peut appeler Firestore sans passer par l'app.

| Collection | Lecture | Écriture |
|---|---|---|
| `users/{uid}` | Le propriétaire, ou un admin | Création de son profil en `user` ou `photographer` ; le propriétaire modifie son nom et passe de `user` à `photographer` (ou l'inverse) ; l'admin modifie nom, rôle et suppression |
| `users/{uid}/favorites` | Le propriétaire | Le propriétaire, sauf un admin (il peut seulement supprimer) ; contenu vérifié (note ≤ 500 caractères) |
| `medias/{id}` | Tout le monde (médias non supprimés) ; l'auteur et les admins voient aussi les supprimés | Création par un photographe ; modification et suppression logique par l'auteur ou un admin ; restauration par un admin ; l'auteur redevenu photographe réaffiche ses médias masqués par son passage en Utilisateur (`deleted_reason: "role_change"`) |

**Règle d'équipe** : on modifie **d'abord le fichier**, on le fait relire dans une PR, **puis** on le publie. Jamais l'inverse, sinon le fichier et la console ne correspondent plus.

## Les index

Firestore exige un **index composé** pour les requêtes qui filtrent sur un champ et trient sur un autre (ex. les médias d'un auteur, non supprimés, triés par date). Ils sont listés dans [`firestore.indexes.json`](../firestore.indexes.json).

Si un index manque, Firestore renvoie une erreur avec un lien qui crée l'index prérempli dans la console. Il est prêt en une à deux minutes.

## Publier les règles et les index

### Par copier-coller (règles seulement)

Console Firebase → **Firestore** → onglet **Règles** → coller tout le contenu de `firestore.rules` → **Publier**.

Avant, copier ce qui est en ligne pour pouvoir revenir en arrière.

### En ligne de commande (règles et index)

Le fichier [`firebase.json`](../firebase.json) indique à l'outil où trouver les deux fichiers.

Première fois, se connecter (`--no-localhost` sous WSL : ouvrir le lien affiché dans le navigateur, puis recoller le code) :

```bash
npx firebase-tools login --no-localhost
```

Publier (l'identifiant du projet est la valeur de `EXPO_PUBLIC_FIREBASE_PROJECT_ID`) :

```bash
npx firebase-tools deploy --only firestore --project <id-du-projet>
```

| Option | Publie |
|---|---|
| `--only firestore` | Les règles et les index |
| `--only firestore:rules` | Les règles seulement |
| `--only firestore:indexes` | Les index seulement |

- Le compte Google utilisé doit être propriétaire ou éditeur du projet (console → ⚙ Paramètres → **Utilisateurs et autorisations**).
- La publication **remplace** les règles en ligne.
- Si l'outil propose de supprimer des index qui ne sont pas dans le fichier (créés avec les liens d'erreur), répondre **non**.
- Fonctionne avec le forfait Spark (gratuit).
