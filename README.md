
# AmiTS 2001 - INPHB

Application de gestion de l'Amicale des Techniciens Supérieurs promotion 2001 - Institut National Polytechnique Félix Houphouët-Boigny (INP-HB).

## 🎯 Description

Cette application web moderne permet la gestion complète de l'association AmiTS 2001 - INPHB, incluant :

### ✨ Fonctionnalités principales

- **👥 Gestion des membres** : Inscription, profils, statuts d'activité
- **💰 Gestion financière** : Transactions, cotisations, rapports financiers
- **📅 Événements** : Organisation et suivi des événements associatifs  
- **📄 Documents** : Stockage et partage de documents
- **🤝 Assistance** : Système de demandes d'aide entre membres
- **📧 Notifications** : Système d'emails automatisés avec branding AmiTS
- **📊 Tableaux de bord** : Statistiques et rapports détaillés
- **🔐 Authentification** : Système sécurisé avec gestion des rôles

### 🛠 Technologies utilisées

- **Frontend** : Next.js 14, React 18, TypeScript
- **UI/UX** : Tailwind CSS, Radix UI, Lucide Icons
- **Backend** : Next.js API Routes, Prisma ORM
- **Base de données** : PostgreSQL
- **Authentification** : NextAuth.js
- **Email** : Nodemailer (SMTP Hostinger)
- **Déploiement** : Optimisé pour production

### 🚀 Installation

1. Clonez le repository :
```bash
git clone https://github.com/kablan27/AmiTS2001.git
cd AmiTS2001
```

2. Installez les dépendances :
```bash
yarn install
```

3. Configurez les variables d'environnement :
```bash
cp .env.example .env.local
# Éditez .env.local avec vos configurations
```

4. Initialisez la base de données :
```bash
yarn prisma generate
yarn prisma db push
```

5. Lancez l'application :
```bash
yarn dev
```

L'application sera accessible sur `http://localhost:3000`

### 🔧 Configuration

#### Variables d'environnement requises :

```env
# Base de données
DATABASE_URL="postgresql://username:password@localhost:5432/amits2001"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# Email (Hostinger SMTP)
EMAIL_HOST="smtp.hostinger.com"
EMAIL_PORT="465"
EMAIL_USER="your-email@amits-ci.org"
EMAIL_PASS="your-email-password"
FROM_EMAIL="your-email@amits-ci.org"
FROM_NAME="AmiTS 2001 - INPHB"
```

### 👥 Équipe de développement

Développé pour l'Amicale des Techniciens Supérieurs promotion 2001 - INP-HB

### 📄 Licence

© 2025 AmiTS 2001 - INPHB. Tous droits réservés.

---

Pour toute question technique, contactez l'équipe de développement ou le bureau exécutif de l'association.
