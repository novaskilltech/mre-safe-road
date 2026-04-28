# MRE SafeRoad – Architecture & Functional Blueprint

Application mobile pour MRE voyageant en voiture Europe ↔ Maroc. Objectif : préparation de voyage, accompagnement sécurité, assistant IA routier, check-lists et procédures d’urgence.

## 1) Cible & principes UX
- Public : familles/couples/groupes (France, Espagne, Belgique, Pays-Bas, Italie → Maroc). Niveau digital variable.
- Guiding UX : lisible en voiture, grosses cibles tactiles, mode sombre par défaut, pas d’encombrement.
- Tonalité IA : claire, directe, bienveillante, centrée prévention et repos. Refuse tout conseil illégal ou dangereux.

## 2) Stack proposée
- Client : React Native (Expo, TypeScript), React Navigation, Zustand/Redux Toolkit pour l’état, React Query pour la data.
- Backend léger : Node/Express (TypeScript) ou NestJS, Postgres (ou Supabase si BaaS), Auth (email/OAuth/Apple/Google).
- Notifications : Expo Notifications / Firebase Cloud Messaging pour Android, APNs pour iOS. Programmation locale pour J-7, J-3, J-1 et rappels en route.
- IA : proxy serveur sécurisé (pas de clé en client). Fournisseur type OpenAI/Anthropic/Azure OpenAI. Moderation et post-traitement côté serveur.

## 3) Navigation & écrans
- **Accueil** : intro courte + 4 boutons : Préparer mon voyage / Assistant IA SafeRoad / Check-list sécurité / Urgence – Que faire si…
- **Préparer mon voyage** (formulaire + plan généré) : pays départ, date, nb passagers, type véhicule → plan affichant documents, points de contrôle, conseils de repos/hydratation.
- **Check-list sécurité** : listes interactives (équipement obligatoire, vérifications mécaniques). Cases à cocher, persistance par profil/véhicule, reset rapide.
- **Assistant IA SafeRoad** : chat type messagerie, bulles, suggestions rapides (voir prompts ci-dessous), filtres de contexte (jour/nuit, enfants, météo, bateau).
- **Que faire si… (urgence)** : gros boutons : Accident / Panne / Conflit-contrôle / Fatigue extrême. Chaque entrée → procédure 5–7 étapes + CTA “Demander plus à l’IA”.
- **Profil** : nom/prénom, pays résidence, type(s) véhicule, préférences notifications. Historique de voyages et check-lists.
- **Historique** : voyages précédents, check-lists complétées, rappels envoyés.

## 4) UI/Design (mode sombre)
- Palette : fond #0D1117, cartes #111827, texte primaire #E5E7EB, secondaire #9CA3AF, accent principal #F5B82E (jaune sécurité), accent secondaire #1DBF73 (vert sécurité), alertes #EF4444.
- Typo suggérée : Space Grotesk ou Manrope (Google Fonts). Tailles larges (≥16pt), boutons ≥48px hauteur, contraste AAA pour CTA.
- Icones : ligne claire (Lucide/Feather) : voiture, route, check-list, alerte, chat.
- Composants clés : Card (ombre légère), PrimaryButton (accent), SecondaryButton (outline), ChecklistItem (checkbox + label + sous-texte), Tag (pills pour filtres), AlertBanner (rouge/ambre/vert).

## 5) Données & modèles (exemple Postgres)
```sql
users(id, email, first_name, last_name, country, created_at)
vehicles(id, user_id FK, label, make, model, plate, fuel_type, year)
trips(id, user_id FK, vehicle_id FK, origin_country, destination_country, departure_date, passengers, created_at)
checklists(id, user_id FK, vehicle_id FK, trip_id FK, label, items jsonb, completed_at)
notifications(id, user_id FK, trip_id FK, kind, scheduled_for, sent_at, status)
chat_sessions(id, user_id FK, trip_id FK, created_at)
chat_messages(id, session_id FK, role, content, created_at, safety_flags jsonb)
```
- Checklist `items` structure (jsonb) : `[ { id, label, note, required, checked, checked_at } ]`.

## 6) Flux fonctionnels
- Préparer voyage : formulaire → appel `POST /trip-plan` → réponse structurée (documents, contrôles véhicule, repos). Option “enregistrer comme check-list”.
- Check-list : lecture/écriture locale + sync serveur. Mode offline-first avec cache React Query.
- IA chat : front envoie `context (trip, vehicle, mode jour/nuit, langue)` + message → backend applique guardrails + prompts système → LLM → filtrage/moderation → réponse listée.
- Urgence : tap sur cas → affiche procédures locales (offline) + bouton “Demander plus à l’IA”.
- Notifications : planification locale à la création d’un voyage (J-7/J-3/J-1, pause toutes 2h pendant trajet si activé).

## 7) API esquisse (backend)
- `POST /auth/login` / `POST /auth/register`
- `GET/POST /profile`, `GET/POST /vehicles`
- `POST /trips` (créer) ; `GET /trips/:id`
- `POST /trip-plan` (génère plan depuis formulaire)
- `POST /checklists` ; `PATCH /checklists/:id` (toggle items)
- `POST /chat/session` ; `POST /chat/message` (stream optionnel)
- `POST /notifications/schedule` (enregistre rappels serveur si besoin)

## 8) Prompts IA (système)
```
Rôle : Coach sécurité routière pour MRE (Europe ↔ Maroc).
Toujours : sécurité > rapidité, pauses régulières, respect du code, aucune tolérance pour conduite illégale/dangereuse.
Style : titres + listes claires, étapes concrètes, ton bienveillant mais ferme.
Ce que tu refuses : conseils médicaux/juridiques personnalisés, manœuvres illégales, contournements de règles, interventions mécaniques risquées.
Si question juridique/médicale précise : inviter à contacter autorités ou médecin.
Toujours rappeler la prudence, le repos, et proposer de s’arrêter en sécurité avant toute action.
```
- Prompts suggérés (boutons rapides) :  
  - “Aide-moi à préparer mon trajet de nuit”  
  - “Quels conseils pour voyager avec des enfants ?”  
  - “Que faire en cas de panne sur l’autoroute ?”  
  - “Comment rester vigilant pendant un long trajet ?”  

## 9) Contenus (exemples prêts à afficher)
- Préparer voyage → documents : carte grise, assurance valide, contrôle technique, passeports, billets bateau, attestations assistance, carte verte, permis int./UE, assurance rapatriement si dispo.
- Contrôles véhicule : pneus (usure/pression y compris roue secours), freins, feux, essuie-glaces/lave-glace, huile, liquide refroidissement, cric + clé, trousse secours, triangle, gilets, extincteur (si requis), câble batterie.
- Repos/hydratation : pause toutes 2h ou 200 km, changer de conducteur si possible, s’hydrater toutes 30–45 min, éviter repas lourds, si somnolence : s’arrêter, si besoin micro-sieste 15–20 min.
- “Que faire si…” (procédure type panne autoroute) :
  1) Avertir (warnings, gilet, sortir côté passager).  
  2) Se placer derrière glissière.  
  3) Appeler assistance/112/190 selon pays, donner localisation (borne, GPS).  
  4) Ne jamais traverser autoroute.  
  5) Installer triangle si autorisé/sécurisé.  
  6) Attendre hors voie en sécurité.  
  7) Ne pas tenter de réparation lourde sur bande d’arrêt d’urgence.  

## 10) Notifications recommandées
- J-7 : “Vérifie assurance, CT, billets bateau, passeports.”
- J-3 : “Pression pneus, niveaux, kit sécurité, documents imprimés/numériques.”
- J-1 : “Repos suffisant, charge téléphone, appli offline, prévoir eau/snacks.”
- Pendant trajet (toutes 2h) : “Pause sécurité : hydrate-toi, étirements 5 min.”
- Fatigue détectée (bouton dédié) : proposer pause immédiate + zone sûre la plus proche (si données dispo).

## 11) Sécurité & conformité
- Clé IA uniquement côté serveur. Tokens courts, rotation possible.
- Stocker minimal : profils, véhicules, historique check-lists; pas de données sensibles inutiles.
- Offline : conserver procédures d’urgence et check-lists dans l’app.
- Observabilité : logs serveur (PII minimisés), traçabilité requêtes IA avec filtres de sécurité appliqués.

## 12) Roadmap priorisée (v1)
1) Shell app React Native (navigation + thèmes + écrans statiques).  
2) Préparer voyage (form + génération serveur mockée).  
3) Check-list locale persistée (AsyncStorage) + sync.  
4) Écran urgence + contenus offline.  
5) Chat IA avec guardrails serveur + streaming.  
6) Auth + profils + véhicules.  
7) Notifications programmées + réglages.  

## 13) Tests & qualité
- Front : unit (Jest/RTL) pour composants (ChecklistItem, TripForm), tests E2E Detox pour flux critiques (préparer voyage, cocher check-list, envoyer message IA).
- Backend : tests API (Vitest/Jest supertest), linters (ESLint, Prettier), Schemas Zod/JOI sur entrées.

## 14) Livrables présents
- Plan d’architecture, navigation, design, modèles data, prompts IA, procédures et notifications pour lancer “MRE SafeRoad” en prod mobile Android/iOS.
