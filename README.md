# ECORIDE - Plateforme de Covoiturage Écologique

Plateforme web de covoiturage connectant conducteurs et passagers pour des trajets écoresponsables avec système de crédits interne.

### Description

EcoRide est une application web de covoiturage mettant l'accent sur l'écologie et la réduction de l'empreinte carbone. La plateforme permet aux utilisateurs de :

- Rechercher des covoiturages par itinéraire et date
- Proposer des trajets en tant que conducteur
- Réserver des places en tant que passager
- Gérer leurs crédits (monnaie interne de la plateforme)
- Valider la fin d'un trajet ou signaler un problème, puis noter le chauffeur
- Filtrer les trajets (écologique, prix, durée, note du chauffeur)
- Privilégier les véhicules écologiques (voitures électriques)

## Technologies utilisées

### Frontend
- **Framework**: [Next.js 16.1.6](https://nextjs.org/) (App Router, SSR, API Routes)
- **Language**: [TypeScript](https://www.typescriptlang.org/) (mode strict)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (utility-first, responsive)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/) + [Radix UI](https://www.radix-ui.com/)
- **State Management**: React Hooks (useState, useEffect, useContext)

### Backend
- **Runtime**: Node.js 18+
- **ORM**: [Prisma 7.3.0](https://www.prisma.io/)
- **Authentification**: JWT (JSON Web Tokens)
- **Hashing**: bcrypt (10 rounds)
- **Email**: Nodemailer (SMTP)
- **Validation**: contrôles côté serveur dans chaque route API (et côté client dans les formulaires)

### Bases de données
- **Relationnelle**: PostgreSQL 16 (Supabase ready)
- **NoSQL**: MongoDB 6 (Atlas ready)
- **Architecture hybride** :
  - PostgreSQL : Données métier (users, carpools, bookings, reviews)
  - MongoDB : Logs, notifications, statistiques temps réel

### Sécurité
- ✅ JWT signé avec expiration (7 jours), secret obligatoire
- ✅ Hashage bcrypt des mots de passe
- ✅ Validation des entrées côté serveur
- ✅ Protection SQL injection (requêtes paramétrées via Prisma)
- ✅ HTTPS en production

Le détail est dans la section [Sécurité implémentée](#sécurité-implémentée).

### DevOps & Tools
- **Versioning**: Git + GitHub
- **Déploiement**: Vercel (recommandé)
- **Linting**: ESLint
- **Code Quality**: Prettier (optionnel)

---

## Gestion de projet

### Méthodologie

**GitFlow** - Organisation avec 3 niveaux de branches :
- `main` : Branche de production stable
- `develop` : Branche de développement
- `feature/*` : Branches de fonctionnalités (ex: `feature/homepage`, `feature/auth`)

### Trello

**Trello** : [À AJOUTER - Board public avec US1-US13]

**Organisation du board** :
- Colonnes : Backlog | À faire | En cours | Terminé | Merge main
- Cartes : 13 User Stories + fonctionnalités bonus (emails, MongoDB)
- Labels : Frontend, Backend, Documentation, Sprint 1-4

---

## Installation et déploiement local

### Prérequis

- **Node.js** 18.x ou supérieur
- **npm**, yarn, pnpm ou bun
- **PostgreSQL** installé localement OU accès à une instance distante (Supabase, Neon, Railway)
- **MongoDB** installé localement OU accès à MongoDB Atlas (gratuit)

### Étapes d'installation

#### 1. Cloner le repository

```bash
git clone https://github.com/Melvin-Prr/ecoride.git
cd ecoride
```

#### 2. Installer les dépendances

```bash
npm install
# ou
yarn install
# ou
pnpm install
```

#### 3. Configurer les variables d'environnement

Copier le modèle puis remplir les valeurs :

```bash
cp .env.example .env
```

| Variable | Rôle |
|----------|------|
| `DATABASE_URL` | Connexion PostgreSQL |
| `MONGODB_URI` | Connexion MongoDB (logs et notifications) |
| `JWT_SECRET` | Secret de signature des jetons de connexion. **Obligatoire**, aucune valeur par défaut |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | Envoi des emails |
| `NEXT_PUBLIC_APP_URL` | URL publique de l'application (liens dans les emails) |

Générer un `JWT_SECRET` :

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

**Notes importantes** :
- Pour Gmail, créez un **mot de passe d'application** : [Guide Google](https://support.google.com/accounts/answer/185833)
- Ne **jamais commiter** le fichier `.env` (déjà dans `.gitignore`)

#### 4. Initialiser les bases de données

**Option A : Utiliser Prisma (recommandé)**

```bash
# Créer les tables (applique les migrations de prisma/migrations)
npm run db:migrate

# Peupler avec les données de démonstration
npm run db:seed
```

⚠️ Le seed **réinitialise toutes les données** puis recrée les comptes de test. Les trajets de démonstration sont datés à partir du jour où le seed est lancé : relancez-le avant une démonstration pour avoir des trajets à venir.

**Option B : Utiliser les scripts SQL manuels**

```bash
# Se connecter à PostgreSQL
psql -U postgres

# Exécuter le schéma
\i database/schema.sql

# Exécuter le seed
\i database/seed.sql
```

#### 5. Lancer le serveur de développement

```bash
npm run dev
# ou
yarn dev
# ou
pnpm dev
```

#### 6. Accéder à l'application

Ouvrir [http://localhost:3000](http://localhost:3000) dans votre navigateur.

---

## Scripts disponibles

```bash
npm run dev          # Démarre le serveur de développement (port 3000)
npm run build        # Compile l'application pour la production
npm start            # Démarre le serveur de production
npm run lint         # Vérifie le code avec ESLint
npm run db:migrate   # Applique les migrations (prisma migrate deploy)
npm run db:migrate:dev # Crée une nouvelle migration après une modification du schéma
npm run db:seed      # Réinitialise et remplit la base avec les données de démonstration
npm run db:studio    # Ouvre l'interface Prisma Studio (DB GUI)
```

------

## Structure de la base de données

### Architecture hybride PostgreSQL + MongoDB

**PostgreSQL** : Données métier relationnelles (6 tables)
- `users` - Utilisateurs (5 rôles : PASSENGER, DRIVER, PASSENGER_DRIVER, EMPLOYEE, ADMIN)
- `vehicles` - Véhicules des conducteurs (plaque, date de 1re immatriculation, marque, modèle, couleur, énergie, places)
- `carpools` - Trajets de covoiturage
- `bookings` - Réservations des passagers
- `reviews` - Avis et évaluations (statut : PENDING, APPROVED, REJECTED)
- `preferences` - Préférences des conducteurs (fumeur, animaux, musique, discussion, préférences personnalisées)

**MongoDB** : Données non-relationnelles (2 collections)
- `logs` - Historique détaillé des actions (timestamp, userId, action, IP, userAgent)
- `notifications` - Notifications utilisateur en temps réel

**Enums utilisés** :
- `UserRole` : PASSENGER, DRIVER, PASSENGER_DRIVER, EMPLOYEE, ADMIN
- `CarpoolStatus` : PENDING, IN_PROGRESS, COMPLETED, CANCELLED
- `BookingStatus` : PENDING, CONFIRMED, CANCELLED
- `ReviewStatus` : PENDING, APPROVED, REJECTED
- `EnergyType` : GASOLINE, DIESEL, ELECTRIC, HYBRID

---

## Comptes de test

Des comptes de test sont disponibles après l'exécution du seed (tous les mots de passe : `Password123!`) :

| Rôle | Email | Mot de passe | Crédits |
|------|-------|--------------|---------|
| 👤 **Passager** | passenger@ecoride.com | Password123! | 50 |
| 🚗 **Conducteur** | driver@ecoride.com | Password123! | 50 |
| 👔 **Employé** | employee@ecoride.com | Password123! | 100 |
| 🛡️ **Admin** | admin@ecoride.com | Password123! | 1000 |

**Fonctionnalités testables par rôle** :
- **Passager** : Rechercher et filtrer, réserver (double confirmation), annuler, valider un trajet terminé ou signaler un problème, laisser un avis. Le compte de démo a un trajet terminé à valider.
- **Conducteur** : Gérer son rôle, ses véhicules et ses préférences (profil), créer trajets, démarrer/terminer. Les crédits sont versés quand le passager valide le trajet.
- **Employé** : Valider/rejeter les avis, consulter les trajets signalés et les clôturer (le chauffeur est alors payé)
- **Admin** : Dashboard analytics, créer employés, suspendre comptes

---

## Sécurité implémentée

✅ **Authentification** :
- Mots de passe hashés avec bcrypt (10 rounds), jamais renvoyés par l'API
- Mot de passe fort exigé : 8 caractères minimum, une majuscule, un chiffre et un caractère spécial
- Jeton JWT signé, valable 7 jours. `JWT_SECRET` est obligatoire : sans lui, aucun jeton n'est émis ni accepté
- Un compte suspendu ne peut plus se connecter

✅ **Autorisation** :
- 5 rôles : passager, chauffeur, passager et chauffeur, employé, administrateur
- Chaque route API protégée vérifie le jeton, et les actions sensibles relisent le rôle en base (création de trajet, espace employé, espace admin)
- Un utilisateur ne peut agir que sur ses propres réservations, trajets et véhicules
- Le compte administrateur n'est créé que par le seed, jamais depuis l'application

✅ **Protection des données** :
- Validation des entrées côté serveur dans chaque route (formats, longueurs, bornes), en plus des contrôles dans les formulaires
- Requêtes SQL paramétrées via Prisma, y compris les requêtes brutes des statistiques (protection contre l'injection SQL)
- Affichage via React, qui échappe le contenu par défaut (protection XSS)
- Opérations sur les crédits faites dans des transactions, pour éviter les doubles paiements

✅ **Infrastructure** :
- HTTPS en production (certificat fourni par Vercel)
- Secrets dans des variables d'environnement, `.env` jamais commité (voir `.env.example`)
- Le jeton est envoyé dans l'en-tête `Authorization` et non dans un cookie, ce qui écarte les attaques CSRF

**Limites connues** :
- Pas de limitation du nombre de requêtes (rate limiting) sur la connexion
- Un jeton reste valide jusqu'à son expiration, même après une suspension du compte

---

## Contribution et workflow Git

### Méthodologie GitFlow

```
main (production - stable)
  └── develop (développement - features intégrées)
       ├── feature/homepage
       ├── feature/navigation
       ├── feature/carpool-list
       ├── feature/auth
       ├── feature/api-routes
       └── feature/mongodb
```

### Convention de commits

Messages de commit suivant **Conventional Commits** :

- `feat:` Nouvelle fonctionnalité
- `fix:` Correction de bug
- `docs:` Documentation seulement
- `style:` Formatage (sans changement de code)
- `refactor:` Refactoring (ni feat ni fix)
- `test:` Ajout/modification de tests
- `chore:` Tâches de maintenance

**Exemples** :
```bash
git commit -m "feat(US3): add carpool search and listing"
git commit -m "fix(auth): resolve JWT expiration issue"
git commit -m "docs: update README with deployment steps"
```
---

## Déploiement en production

### Application déployée

**URL de production** : _à compléter après le déploiement_

### Étapes de déploiement (Vercel + Neon + MongoDB Atlas)

1. **PostgreSQL** : créer une base sur [Neon](https://neon.tech) (ou Supabase) et copier son URL de connexion.
2. **MongoDB** : créer un cluster gratuit sur [MongoDB Atlas](https://www.mongodb.com/atlas), un utilisateur, et autoriser l'accès réseau `0.0.0.0/0` (les fonctions Vercel n'ont pas d'IP fixe).
3. **Créer les tables et les données de démonstration** depuis votre poste, avec l'URL de production :

   ```bash
   DATABASE_URL="<url-postgres-de-production>" npm run db:migrate
   DATABASE_URL="<url-postgres-de-production>" npm run db:seed
   ```

4. **Vercel** : importer le dépôt GitHub, puis dans *Settings > Environment Variables* ajouter toutes les variables de `.env.example` (`NEXT_PUBLIC_APP_URL` = l'URL Vercel du projet). Les variables doivent exister **avant** le premier build.
5. Déployer. Chaque push sur `main` redéploie automatiquement.
6. **Vérifier** : se connecter avec les comptes de test, rechercher un trajet, réserver, et ouvrir l'espace admin.

Après une modification de `prisma/schema.prisma`, créer une migration en local (`npm run db:migrate:dev`), la commiter, puis relancer `npm run db:migrate` sur la base de production.

---

## Licence

Ce projet a est développé dans le cadre d'une formation **STUDI**.
