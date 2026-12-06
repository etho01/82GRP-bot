# 🎯 Prochaines Étapes - Après la Configuration de la BD

Maintenant que votre base de données est configurée, voici ce que vous pouvez faire:

## 1️⃣ Intégrer dans Vos Commandes

Ajoutez cet import en haut de vos fichiers de commandes:
```typescript
import { userService, actionService, logService } from '../lib/services';
```

Puis utilisez les services:
```typescript
const user = userService.findOrCreate(interaction.user.id, interaction.user.username);
actionService.logAction(user.id, 'command_name');
```

## 2️⃣ Créer des Commandes Utiles

Voici quelques idées de commandes pour exploiter la BD:

### Commande `/profile`
```typescript
const user = userService.findById(user_id);
const actions = actionService.getActionsByUser(user.id);
// Afficher le profil de l'utilisateur et ses actions
```

### Commande `/stats`
```typescript
const totalUsers = userService.getAll().length;
const totalActions = actionService.getAllActions().length;
// Afficher les statistiques du bot
```

### Commande `/admin-logs`
```typescript
const logs = logService.getAllLogs();
// Afficher les logs système
```

## 3️⃣ Ajouter des Champs Personnalisés

Vous pouvez étendre le schéma en modifiant `prisma/schema.prisma`:

```prisma
model User {
  // ... champs existants
  level: Int @default(1)
  experience: Int @default(0)
  reputation: Int @default(0)
  badges: String? // JSON string
}
```

Puis:
```bash
npm run db:migrate
```

## 4️⃣ Ajouter du Logging Automatique

Dans l'événement `InteractionCreate`:
```typescript
client.on(Events.InteractionCreate, async (interaction) => {
  const user = userService.findOrCreate(interaction.user.id, interaction.user.username);
  
  if (interaction.isChatInputCommand()) {
    // Enregistrer automatiquement chaque commande
    logService.createLog(user.id, 'command', `/${interaction.commandName}`);
  }
  // ... rest du code
});
```

## 5️⃣ Créer des Statistiques

Exemple de fonction pour obtenir les stats d'un utilisateur:
```typescript
export function getUserStats(userId: string) {
  const user = userService.findById(userId);
  const actions = actionService.getActionsByUser(userId);
  const logs = logService.getLogsByUser(userId);
  
  return {
    user,
    totalActions: actions.length,
    totalLogs: logs.length,
    lastAction: actions[0]?.action,
    joinedAt: user?.createdAt,
  };
}
```

## 6️⃣ Ajouter des Limitations

Exemple: Limiter les commandes:
```typescript
function canExecuteCommand(userId: string, maxPerHour: number): boolean {
  const hour = new Date(Date.now() - 60 * 60 * 1000);
  const recentActions = actionService.getActionsByUser(userId)
    .filter(a => new Date(a.createdAt) > hour).length;
  
  return recentActions < maxPerHour;
}
```

## 7️⃣ Sauvegarder/Restaurer la BD

### Sauvegarder
```bash
# Copier le fichier prisma/dev.db ailleurs
cp prisma/dev.db backup.db
```

### Restaurer
```bash
# Copier depuis la sauvegarde
cp backup.db prisma/dev.db
```

## 8️⃣ Migrer vers PostgreSQL (Optional)

Si vous voulez une BD plus puissante:

1. Installer PostgreSQL
2. Modifier `.env`:
   ```
   DATABASE_URL="postgresql://user:password@localhost:5432/bot_db"
   ```
3. Regénérer le client:
   ```bash
   npm run db:reset
   ```

## 9️⃣ Ajouter des Transactions (Advanced)

Pour les opérations complexes:
```typescript
// Utiliser la BD directement pour les transactions
// (voir src/lib/db.ts pour des exemples)
```

## 🔟 Mettre en Production

1. **Sauvegarder votre BD**: `cp prisma/dev.db backup.db`
2. **Compiler**: `npm run build`
3. **Déployer**: Copier le dossier compilé sur votre serveur
4. **Lancer**: `npm start`

## 📚 Ressources

- [DATABASE_QUICK_REF.md](./DATABASE_QUICK_REF.md) - Référence rapide
- [DATABASE_SETUP.md](./DATABASE_SETUP.md) - Guide complet
- [src/lib/example-usage.ts](./src/lib/example-usage.ts) - Exemple de code
- [src/lib/test-db.ts](./src/lib/test-db.ts) - Tests de la BD

## 💡 Bonnes Pratiques

✅ Toujours vérifier que l'utilisateur existe
✅ Enregistrer les actions importantes
✅ Gérer les erreurs correctement
✅ Faire régulièrement des sauvegardes
✅ Utiliser des noms explicites pour les actions

## ❓ Questions Courantes

**Q: Peux-je ajouter des champs à mes modèles?**
A: Oui! Modifiez `prisma/schema.prisma` puis lancez `npm run db:migrate`

**Q: Comment accéder à la BD en direct?**
A: Utilisez toujours les services. Ne pas modifier directement la BD.

**Q: Puis-je changer le chemin de la BD?**
A: Oui, modifiez `DATABASE_URL` dans `.env`

**Q: Comment sauvegarder mes données?**
A: Copiez le fichier `prisma/dev.db` ailleurs régulièrement.

---

🎉 **Bon développement avec votre base de données!**
