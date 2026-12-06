# 📋 Changements - Migration vers MySQL avec Prisma

## 🆕 Configuration MySQL

### Schéma Prisma Mise à Jour
- ✅ Changement du provider de `sqlite` à `mysql`
- ✅ Toujours une seule table: `UserAction`

### Variables d'Environnement
- `.env` : Mise à jour de `DATABASE_URL` pour MySQL
- Format: `mysql://user:password@host:port/database`

## 📊 Modèle de Données

### UserAction (user_actions)
- Stocke les actions effectuées par les utilisateurs Discord
- Champs: `id`, `action`, `date`, `userId`, `quantité`
- Type: Table MySQL relationnelle

**Structure SQL:**
```sql
CREATE TABLE user_actions (
  id VARCHAR(191) PRIMARY KEY,
  action VARCHAR(191) NOT NULL,
  date DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  userId VARCHAR(191) NOT NULL,
  quantité INT NOT NULL
);
```

## 🚀 Comment Utiliser avec MySQL

### Configuration Initiale

1. **Installer MySQL** (si ce n'est pas fait)
   - Windows: [MySQL Community Server](https://dev.mysql.com/downloads/mysql/)
   - macOS: `brew install mysql && brew services start mysql`
   - Linux: `sudo apt-get install mysql-server`

2. **Mettre à jour `.env`**
   ```env
   DATABASE_URL="mysql://root:password@localhost:3306/82grp_bot"
   ```

3. **Appliquer les migrations**
   ```bash
   npx prisma migrate dev
   ```

4. **Lancer le bot**
   ```bash
   npm start
   ```

### Dans une Commande

```typescript
import { prisma } from '../generated/prisma';

// Créer une action
await prisma.userAction.create({
  data: {
    action: 'command_executed',
    userId: interaction.user.id,
    quantité: 1
  }
});

// Récupérer les actions d'un utilisateur
const actions = await prisma.userAction.findMany({
  where: { userId: interaction.user.id },
  orderBy: { date: 'desc' },
  take: 10
});
```

## ✅ Vérification

Statut de la migration MySQL:
- ✅ Schema Prisma migré vers MySQL
- ✅ Compilation TypeScript réussie
- ✅ Configuration `.env` prêt (à adapter avec vos credentials)
- ✅ Prisma Client généré
- ✅ Prêt pour déploiement

## 📝 Prochaines Étapes

1. **Configurer MySQL** sur votre serveur
2. **Mettre à jour `.env`** avec les credentials corrects
3. **Lancer la migration** : `npx prisma migrate dev`
4. **Démarrer le bot** : `npm start`
5. **Inspecter les données** : `npx prisma studio`
