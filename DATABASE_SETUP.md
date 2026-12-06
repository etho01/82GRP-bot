# 🗄️ Configuration Base de Données MySQL - Guide Complet

Votre bot Discord dispose maintenant d'une **base de données MySQL complètement intégrée** avec Prisma ORM!

## ✅ Statut de l'Installation

- ✅ **Base de données MySQL** configurée
- ✅ **Prisma v6 ORM** intégré
- ✅ **Schéma de base de données** créé et prêt
- ✅ **TypeScript** correctement typé
- ✅ **Migrations** automatiques pour MySQL

## 📊 Modèle de Données

### **UserAction** - Actions enregistrées
```
id          : Identifiant unique (auto-généré, VARCHAR)
action      : Type d'action (VARCHAR)
date        : Date et heure de l'action (DATETIME)
userId      : ID Discord de l'utilisateur (VARCHAR)
quantité    : Quantité associée à l'action (INT)
```

**Exemple:**
- Action: `"message_sent"`, UserId: `"123456789"`, Quantité: `1`, Date: `2026-12-06T14:30:07`
- Action: `"command_executed"`, UserId: `"987654321"`, Quantité: `1`, Date: `2026-12-06T14:35:00`

## 🔧 Prérequis

Avant de commencer, assurez-vous d'avoir:
- ✅ **MySQL Server** installé et en cours d'exécution (v5.7+ ou v8.0+)
- ✅ Un **utilisateur MySQL** avec les permissions
- ✅ Une **base de données** créée (ou elle sera créée automatiquement)

### Installation rapide de MySQL

**Sur Windows (avec MySQL Community Server):**
```bash
# MySQL s'installe généralement sur localhost:3306
# Utilisateur par défaut: root
# Mot de passe: défini durant l'installation
```

**Sur macOS (avec Homebrew):**
```bash
brew install mysql
brew services start mysql
```

**Sur Linux (Ubuntu/Debian):**
```bash
sudo apt-get install mysql-server
sudo systemctl start mysql
```

## ⚙️ Configuration de la Connexion

### 1. Modifier le fichier `.env`

```env
DATABASE_URL="mysql://user:password@localhost:3306/82grp_bot"
```

**Remplacez:**
- `user` : Votre utilisateur MySQL (ex: `root`)
- `password` : Votre mot de passe MySQL
- `localhost` : L'adresse du serveur MySQL
- `3306` : Le port MySQL (défaut: 3306)
- `82grp_bot` : Le nom de la base de données

### 2. Créer la base de données MySQL (optionnel)

```sql
CREATE DATABASE IF NOT EXISTS 82grp_bot;
```

### 3. Appliquer les migrations

```bash
npx prisma migrate dev
```

Cela créera automatiquement les tables dans MySQL.

### Opérations de Base

```typescript
import { prisma } from '../generated/prisma';

// CREATE - Créer une action
await prisma.userAction.create({
  data: {
    action: 'command_executed',
    userId: '123456789',
    quantité: 1
    // date est défini automatiquement à maintenant
  }
});

// READ - Récupérer une action
const action = await prisma.userAction.findUnique({
  where: { id: 'action_id' }
});

// READ - Récupérer plusieurs actions
const actions = await prisma.userAction.findMany({
  where: { userId: '123456789' },
  orderBy: { date: 'desc' },
  take: 10 // Limiter à 10 résultats
});

// UPDATE - Mettre à jour une action
await prisma.userAction.update({
  where: { id: 'action_id' },
  data: { quantité: 5 }
});

// DELETE - Supprimer une action
await prisma.userAction.delete({
  where: { id: 'action_id' }
});

// COUNT - Compter les actions
const count = await prisma.userAction.count({
  where: { userId: '123456789' }
});
```

## 🚀 Utilisation dans une Commande

### Exemple Simple
```typescript
import { ChatInputCommandInteraction, SlashCommandBuilder } from 'discord.js';
import { prisma } from '../generated/prisma';

export const command = {
  data: new SlashCommandBuilder()
    .setName('mycommand')
    .setDescription('Enregistre une action'),
  
  execute: async (interaction: ChatInputCommandInteraction) => {
    // Enregistrer l'action
    await prisma.userAction.create({
      data: {
        action: 'mycommand_executed',
        userId: interaction.user.id,
        quantité: 1
      }
    });

    // Répondre
    await interaction.reply(`✅ Action enregistrée!`);
  }
};
```

### Exemple Avancé: Stats Utilisateur
```typescript
import { ChatInputCommandInteraction, SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { prisma } from '../generated/prisma';

export const command = {
  data: new SlashCommandBuilder()
    .setName('stats')
    .setDescription('Affiche vos statistiques'),
  
  execute: async (interaction: ChatInputCommandInteraction) => {
    const userId = interaction.user.id;

    // Récupérer toutes les actions
    const allActions = await prisma.userAction.findMany({
      where: { userId }
    });

    // Compter par type d'action
    const actionCounts = allActions.reduce((acc, action) => {
      acc[action.action] = (acc[action.action] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Créer l'embed
    const embed = new EmbedBuilder()
      .setTitle('📊 Vos Statistiques')
      .addFields(
        { name: 'Total d\'actions', value: allActions.length.toString() },
        { name: 'Actions détaillées', value: Object.entries(actionCounts)
            .map(([action, count]) => `${action}: ${count}`)
            .join('\n') || 'Aucune action' }
      );

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
```

## 📁 Structure des Fichiers

```
src/
├── lib/
│   ├── db.ts              # Connexion à la base de données
│   └── types.ts           # Types TypeScript
├── app.ts                 # Point d'entrée (intégration BD)
├── commands/              # Vos commandes Discord
└── ...

prisma/
├── schema.prisma          # Schéma Prisma
├── migrations/            # Historique des migrations
└── dev.db                 # Base de données SQLite
```

## 🔧 Commandes Utiles

```bash
# Lancer le bot
npm start

# Compiler le TypeScript
npm run build

# Créer une nouvelle migration
npx prisma migrate dev --name <description>

# Ouvrir Prisma Studio (interface web)
npx prisma studio

# Réinitialiser la base de données
npx prisma migrate reset

# Vérifier l'état des migrations
npx prisma migrate status
```

## 🛡️ Bonnes Pratiques

✅ **À faire:**
- Toujours utiliser `prisma.userAction` pour accéder aux données
- Gérer les erreurs avec try/catch lors des opérations BD
- Utiliser les transactions pour les opérations critiques
- Fermer la connexion lors de l'arrêt du bot (automatique)
- Vérifier les migrations avant de les appliquer

❌ **À éviter:**
- Ne pas modifier la BD directement sans migrations
- Ne pas oublier d'attendre les promesses Prisma (async/await)
- Ne pas stocker de données sensibles en plain text
- Ne pas faire de boucles qui récupèrent une action à la fois (utiliser findMany)
- Ne pas supprimer les migrations après les avoir appliquées

## 🔗 Intégration avec le Bot

Le bot se connecte automatiquement à la base de données au démarrage:
1. L'événement `ClientReady` appelle `connectDatabase()`
2. La base de données est initialisée automatiquement
3. À l'arrêt du bot, `disconnectDatabase()` est appelé

## 📋 Checklist de Configuration

Avant de lancer le bot, vérifiez:

- [ ] MySQL est installé et en cours d'exécution
- [ ] Le serveur MySQL est accessible sur `localhost:3306` (ou votre host/port)
- [ ] L'utilisateur MySQL existe et a les permissions
- [ ] Le fichier `.env` a la bonne `DATABASE_URL`
- [ ] La base de données `82grp_bot` existe (créée automatiquement ou manuellement)
- [ ] Les migrations ont été appliquées: `npx prisma migrate dev`
- [ ] La compilation réussit: `npm run build`

Vérification finale:
```bash
npm start
# Doit afficher: ✅ Database initialized
#               ✅ Database connected successfully
```

---

**Bon développement! 🚀**
