# 🗄️ Base de Données MySQL - Référence Rapide

## ⚡ Configuration Rapide

### 1. Variable d'Environnement

Modifiez `.env`:
```env
DATABASE_URL="mysql://root:password@localhost:3306/82grp_bot"
```

### 2. Appliquer les Migrations

```bash
npx prisma migrate dev
```

### 3. Lancer le Bot

```bash
npm start
```

## 📝 Opérations Courantes

### Créer une action

```typescript
import { prisma } from '../generated/prisma';

await prisma.userAction.create({
  data: {
    action: 'command_executed',
    userId: '123456789',
    quantité: 1
  }
});
```

### Récupérer les actions d'un utilisateur

```typescript
const actions = await prisma.userAction.findMany({
  where: { userId: '123456789' },
  orderBy: { date: 'desc' },
  take: 10
});
```

### Compter les actions

```typescript
const count = await prisma.userAction.count({
  where: { userId: '123456789', action: 'command_executed' }
});
```

### Mettre à jour la quantité

```typescript
await prisma.userAction.update({
  where: { id: 'action_id' },
  data: { quantité: 5 }
});
```

### Supprimer une action

```typescript
await prisma.userAction.delete({
  where: { id: 'action_id' }
});
```

## 📝 Exemple Complet: Une Commande

```typescript
import { userService, actionService } from '../lib/services';

// Dans votre commande Discord
const user = userService.findOrCreate(interaction.user.id, interaction.user.username);
actionService.logAction(user.id, 'my_command');
await interaction.reply(`Hello ${user.username}!`);
```

## 🗂️ Fichiers Clés

| Fichier | Rôle |
|---------|------|
| `.env` | Variables d'environnement (DATABASE_URL) |
| `src/lib/db.ts` | Connexion BD et initialisation |
| `prisma/schema.prisma` | Schéma de BD (Prisma) |
| `prisma/migrations/` | Historique des migrations |

## 🎯 Workflow

1. **Configuration**: Vérifier `.env` avec l'URL MySQL
2. **Migrations**: `npx prisma migrate dev`
3. **Démarrage**: Bot appelle `connectDatabase()` automatiquement
4. **Utilisation**: Utilisez `prisma.userAction` dans vos commandes
5. **Arrêt**: Bot appelle `disconnectDatabase()` automatiquement

## ✅ Vérification

```bash
# S'assurer que MySQL est en cours d'exécution
# Compiler
npm run build

# Lancer le bot
npm start

# Ouvrir Prisma Studio pour inspecter les données
npx prisma studio
```

## ⚠️ Rappels MySQL

- MySQL doit être en cours d'exécution: `service mysql start` (Linux) ou démarrer via MySQL Workbench
- La base de données `82grp_bot` est créée automatiquement
- Les credentials dans `DATABASE_URL` doivent être corrects
- Port par défaut: `3306`
