# 🍺 La Torgnole - Application de Jeu à Boire

## 📋 Vue d'ensemble du projet

**La Torgnole** est une application web mobile interactive pour jouer à un jeu à boire convivial avec des amis. L'application propose une série de défis, questions et challenges basés sur la difficulté sélectionnée, avec une interface épurée et neon.

**Technologie**: HTML5 + CSS3 + JavaScript vanilla (ES6+)
**Plateforme**: Application web responsive (viewport mobile: 375×812px)
**Accès**: http://localhost:8000 (Python HTTP server)
**Localisation**: Français (France)

---

## 🎮 Architecture de l'Application

### Structure des Fichiers
```
la-torgnole/
├── index.html          # Markup des 5 écrans
├── styles.css          # Système de design complet (neon, mobile frame, animations)
├── app.js              # Moteur de jeu et gestion d'état (class GameApp)
├── questions.js        # Base de données de questions (~120 questions actuelles)
└── README.md           # Ce fichier
```

### Les 5 Écrans

#### **Écran 1 - Accueil (Welcome)**
- Logo "La Torgnole" avec effet neon rose
- **Défi Principal**: "TORGNOLE SI : tu portes quelque chose de rose"
- **Défis Bonus**: Options secondaires (Chante une chanson / Fais un mime)
- Bouton pour continuer vers la sélection de difficulté
- Bouton speaker 🔊 pour entendre le défi lu à haute voix (TTS)

#### **Écran 2 - Sélection de Difficulté**
- 3 boutons de difficulté avec emojis:
  - **FACILE** (😊) - Torgnoles: 1-2
  - **MOYEN** (😐) - Torgnoles: 3
  - **DIFFICILE** (😰) - Torgnoles: 4+
- Navigation: Retour / Continuer
- Couleurs: Cyan (facile), Orange (moyen), Rose/Red (difficile)

#### **Écran 3 - Ajout de Joueurs**
- Champ de saisie avec le clavier natif du téléphone
- Limite: 10 joueurs maximum
- Chaque joueur reçoit un emoji de genre aléatoire (👨/👩)
- Affichage numéroté avec bouton de suppression (×)
- Navigation: Retour / Démarrer le jeu

#### **Écran 4 - Jeu en Cours**
- **Info Joueur Actuel**: Nom, difficulté sélectionnée
- **Compteur Questions**: "X / 10"
- **Carte de Défi**: 
  - Type de question (BOIS / DÉFI / PRÉFÈRE / VOTE / RÈGLE)
  - Texte du défi avec placeholders remplacés
  - Options/bonus affichées sous forme de liste cochée
- Bouton speaker 🔊 pour lire la question complète
- Bouton "SUIVANT →" pour passer au joueur suivant
- Système de cycle: les joueurs alternent jusqu'à 10 questions complètes

#### **Écran 5 - Fin du Jeu**
- Résumé avec statistiques:
  - Nombre de joueurs
  - Nombre de tours joués
  - Niveau de difficulté
- Message de célébration
- Bouton "RECOMMENCER" pour nouvelle partie

---

## 🎯 Système de Difficulté

### Règles de Torgnoles par Niveau

Les torgnoles sont **multipliées ou divisées** selon la difficulté:

| Difficulté | Niveau | Torgnoles de Base | Formule | Exemple |
|----------|--------|-------------------|---------|---------|
| FACILE   | 1      | 1-2               | ÷ 1     | 2 torgnoles → 2 torgnoles |
| MOYEN    | 2      | 3                 | × 1     | 3 torgnoles → 3 torgnoles |
| DIFFICILE| 3      | 4+                | × 1.5   | 4 torgnoles → 6 torgnoles |

**Implémentation en JavaScript** (app.js):
```javascript
getQuestionsByDifficulty(difficulty) {
    const difficultyMap = {
        'facile': 1,
        'moyen': 2,
        'difficile': 3
    };
    const targetDifficulty = difficultyMap[difficulty];
    return QUESTIONS.filter(q => q.difficulty === targetDifficulty);
}
```

### Système de Remplacement de Torgnoles

Dans les questions, le placeholder `{TORGNOLES}` est remplacé dynamiquement:
```javascript
const torgnoleCount = question.baseTorgnoles;
const torgnoleText = torgnoleCount === 1 ? '1 torgnole' : `${torgnoleCount} torgnoles`;
questionText = questionText.replace(/{TORGNOLES}/g, torgnoleText);
```
✅ Gestion correcte du pluriel français (1 = singulier, 2+ = pluriel)

---

## 🎨 Design Visual

### Palette de Couleurs

```css
--primary-pink: #FF1493        /* Couleur principale - glows, accents */
--secondary-cyan: #00CED1      /* Bordures, glows secondaires */
--accent-green: #00FF41        /* Coches, accents positifs */
--accent-orange: #FF8C00       /* Bouton moyen (difficulté) */
--accent-red: #FF0040          /* Bouton difficile */
--bg-dark: #0a0014             /* Fond très sombre */
--text-white: #FFFFFF          /* Texte principal */
--text-gray: #B0B0B0           /* Texte secondaire */
```

### Cadre Mobile iPhone

**Dimensions**: 375px × 812px (simule iPhone 11/12)
- Border-radius: 40px (coins arrondis)
- Notch en haut: 150px × 25px (barre noire)
- Barre d'accueil en bas: 130px × 5px
- Box-shadow multicouche pour effet 3D
- Padding: 12px autour du contenu

```css
.mobile-frame {
    width: 375px;
    height: 812px;
    border-radius: 40px;
    box-shadow: 0 0 60px rgba(255, 20, 147, 0.5), 
                0 0 100px rgba(0, 206, 209, 0.3),
                inset 0 0 20px rgba(0, 0, 0, 0.8);
}
```

### Effet de Mousse de Bière (Foam)

SVG positionnée en haut de chaque écran avec bulles roses/cyan:
- Bulles radiales avec gradients (rose et cyan)
- Positionnées à différentes hauteurs pour effet naturel
- Filter: `drop-shadow(0 0 10px rgba(255, 20, 147, 0.3))`
- Hauteur: 120px, répétée au-dessus de chaque challenge-card

### Glows Neon

Tous les éléments majeurs utilisent des box-shadows multicouches:
- Challenge cards: Cyan glow + Pink glow + inset glow
- Boutons: Glow au survol
- Logo: Drop-shadow rose
- Texte important: text-shadow pour effet luminescent

### Animations

1. **Gradient d'arrière-plan**: Rotation 360° en 15 secondes (gradientShift)
2. **Transitions écrans**: Fade in/out 0.3s ease
3. **Hover des boutons**: scale(1.05) + box-shadow accrue
4. **Hover des touches clavier**: scale(1.1) + glow intensifié

---

## 🔊 Synthèse Vocale (TTS)

### Implémentation Web Audio API

La fonctionnalité TTS utilise `window.speechSynthesis` (API native du navigateur):

```javascript
initTTS() {
    this.synth = window.speechSynthesis;
    this.voiceReady = true;
}

speakText(text) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'fr-FR';           // Français de France
    utterance.rate = 0.95;              // Vitesse légèrement ralentie (95%)
    utterance.pitch = 1;                // Tonalité normale
    utterance.volume = 1;               // Volume maximum
    this.synth.speak(utterance);
}
```

### Boutons Speaker 🔊

**Emplacements des boutons speaker**:
- Écran 1 (Accueil): Lit le défi principal
- Écran 4 (Jeu): Lit la question actuelle avec tous les remplaçages appliqués

**Comportement**:
- Un seul énoncé à la fois (annulation des chevauchements)
- Lecture en français France
- Inclut le texte formaté complet (noms aléatoires + torgnoles remplacées)

---

## 🚫 Bannissement du Mot "Bois"

### Changement Terminologique

**Ancien terme**: "BOIS SI" (référence au verbe boire)
**Nouveau terme**: "TORGNOLE SI" (plus ludique et anonyme)

### Implémentation

1. **Texte Statique** (index.html):
   ```html
   <div class="challenge-title">TORGNOLE SI :</div>
   ```

2. **Questions** (questions.js):
   - Toutes les questions utilisant "bois" ont été converties
   - Format inchangé, juste la terminologie remplacée
   - Exemple: "Je n'ai jamais..." reste le format de base

### Scope Complet

- ✅ Titre des cartes de défi
- ✅ Toutes les questions de la base de données
- ✅ Descriptions dans l'interface
- ✅ Messages end game

---

## 💾 Base de Données de Questions

### Structure des Questions

```javascript
{
    id: 1,
    type: 'bois',              // Type: bois, défi, préfère, vote, règle
    text: 'Je n\'ai jamais...', // Texte avec placeholders
    baseTorgnoles: 4,           // Nombre de torgnoles de base
    difficulty: 3,             // 1=facile, 2=moyen, 3=difficile
    bonus: ['Option 1', ...]    // Défis/options bonus (optionnel)
}
```

### Types de Questions

- **bois**: "Je n'ai jamais..." format
- **défi**: Défis d'action avec [Personne aléatoire]
- **préfère**: "Tu préfères X ou Y?"
- **vote**: "Votez pour la personne qui..."
- **règle**: Règles affectant plusieurs joueurs

### Placeholders Dynamiques

- `[Personne aléatoire]` → Remplacé par un nom de joueur aléatoire
- `{TORGNOLES}` → Remplacé par le nombre de torgnoles avec accord pluriel

### État Actuel
- **Questions implémentées**: ~120 questions
- **Prêt pour expansion**: Oui, la base est structurée pour ajouter jusqu'à 700 questions

---

## 🚀 Démarrage de l'Application

### Prérequis
- Python 3.x (pour le serveur HTTP)
- Navigateur moderne (Chrome, Firefox, Edge, Safari)

### Lancement

```bash
# Naviguer vers le dossier du projet
cd c:\Users\enzow\la-torgnole

# Démarrer le serveur HTTP
python -m http.server 8000

# Accéder à l'application
# Ouvrir: http://localhost:8000 dans le navigateur
```

### Vérification

1. ✅ Écran d'accueil s'affiche avec cadre mobile iPhone
2. ✅ Mousse visible en haut de l'écran
3. ✅ Bouton speaker fonctionne (lit le défi)
4. ✅ Navigation entre les écrans fonctionnelle
5. ✅ Ajout de joueurs avec clavier virtuel
6. ✅ Jeu en cours avec questions alternant entre joueurs
7. ✅ Fin de jeu avec résumé

---

## 📝 Prochaines Étapes

### Phase 1 - Expansion de la Base de Données (HIGH PRIORITY)
- [ ] Parser la liste de 700 questions fournie
- [ ] Convertir au format JSON/Array avec structure correcte
- [ ] Répartir les questions par difficulté (easy/medium/hard)
- [ ] Valider qu'aucune question ne contient le mot "bois"
- [ ] Tester la variation de questions au-delà de 120

### Phase 2 - Amélioration du Logo
- [ ] Remplacer le texte "La Torgnole" par une image logo propre
- [ ] Implémenter un logo SVG ou PNG avec branding cohérent
- [ ] Appliquer drop-shadow rose approprié

### Phase 3 - Statistiques et Historique
- [ ] Tracker les scores par joueur (torgnoles totales par partie)
- [ ] Ajouter un écran de "Tableau des Scores"
- [ ] Sauvegarde locale (localStorage) des statistiques
- [ ] Historique des parties jouées

### Phase 4 - Modes de Jeu Additionnels
- [ ] Mode "Équipes" (division en 2-4 équipes)
- [ ] Mode "Défi Solo" (un seul joueur vs. défis)
- [ ] Mode "Rapid Fire" (15-20 questions au lieu de 10)
- [ ] Mode "Personnalisé" (sélection manuelle du nombre de questions)

### Phase 5 - Personnalisation
- [ ] Thèmes additionnels (Dark Mode déjà implanté, ajouter Light/Pastel/Neon)
- [ ] Sélection d'une voix TTS parmi plusieurs
- [ ] Vitesse de lecture ajustable
- [ ] Modifications des emojis de genre

### Phase 6 - Partage et Social
- [ ] Partage de résultats (screenshot / lien)
- [ ] Code de salle (mode multijoueur réseau - nécessite backend)
- [ ] Leaderboard global optionnel

### Phase 7 - Optimisations Techniques
- [ ] Minification CSS/JS
- [ ] Lazy loading des questions
- [ ] Progressive Web App (PWA) - installation sur téléphone
- [ ] Service Worker pour accès offline
- [ ] Responsivité tablette/desktop

### Phase 8 - Contenu Additionnel
- [ ] Pack de questions "Couple" spécialisé
- [ ] Pack de questions "Spécial Jeux de Société"
- [ ] Générateur de questions custom par les utilisateurs
- [ ] Questions saisonnières (Noël, Halloween, etc.)

---

## 🔧 Notes Techniques

### Dépendances
- Aucune dépendance externe (vanilla JS)
- Utilise les APIs natives du navigateur:
  - Web Audio API (SpeechSynthesis pour TTS)
  - CSS Grid et Flexbox pour layout
  - SVG pour graphiques (mousse, motifs de fond)

### Compatibilité Navigateur
- Chrome 80+ ✅
- Firefox 75+ ✅
- Safari 13+ ✅
- Edge 80+ ✅
- Mobile Safari (iOS) - TTS peut être limité ⚠️

### Performance
- Pas de rechargement page (SPA)
- Pas de requêtes réseau (tout local)
- Animations GPU-accélérées (transforms, opacity)
- Taille HTML: ~8KB, CSS: ~15KB, JS: ~10KB

### Limitations Connues
1. **TTS Safari iOS**: Certaines versions de Safari mobile ont un support TTS limité
2. **Voix système**: La voix française dépend du système d'exploitation
3. **Clavier virtuel**: Pas de support complet du mapping clavier physique sur mobile
4. **Écran**: Design optimisé uniquement pour 375px de largeur (testable sur DevTools)

---

## 📞 Contact pour Continuité

**Prochaine session**: Collaboration avec un ami
**Points d'entrée principaux** (pour reprendre):
1. Vérifier que le serveur Python est lancé
2. Tester chaque écran rapidement
3. Commencer par Phase 1: Expansion questions
4. Puis Phase 2: Logo personnalisé

**Fichiers à modifier en priorité**:
- `questions.js` - Ajout des 580 questions manquantes
- `index.html` - Logo et petits ajustements UI si besoin
- `styles.css` - Améliorations de design si besoin

---

**Version**: 1.0 - Production Ready (Design Phase Complete)
**Date**: 18 Août 2026
**Statut**: ✅ Moteur de jeu fonctionnel + Interface complète + TTS activé
