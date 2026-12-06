# 🗄️ Base de Données MySQL - Configuration et Utilisation

## 📋 Vue d'ensemble

Le bot utilise **Prisma v6** comme ORM (Object-Relational Mapping) pour gérer les interactions avec une base de données **MySQL**. Prisma facilite le développement avec une excellente expérience développeur et des migrations automatiques.

## 🗄️ Schéma de la Base de Données

### Modèle disponible :

#### **UserAction**
Enregistre les actions effectuées par les utilisateurs Discord.
- `id` : Identifiant unique (auto-généré)
- `action` : Type d'action (string)
- `date` : Date et heure de l'action (DateTime, défaut: maintenant)
- `userId` : ID Discord de l'utilisateur (string)
- `quantité` : Quantité associée à l'action (entier)

## 🚀 Commandes Utiles

### Développement

```bash
# Lancer le bot
npm start

# Compiler le TypeScript
npm run build

# Créer une nouvelle migration MySQL
npx prisma migrate dev --name <nom_migration>

# Synchroniser le schéma avec la BD MySQL
npx prisma db push

# Accéder à Prisma Studio (interface web de gestion)
npx prisma studio

# Réinitialiser complètement la base de données MySQL (⚠️ perte de données)
npx prisma migrate reset

# Vérifier l'état des migrations
npx prisma migrate status
```

## 🔧 Configuration MySQL

### Variables d'environnement (.env)

```env
DATABASE_URL="mysql://user:password@localhost:3306/82grp_bot"
```

**Format:**
```
mysql://USERNAME:PASSWORD@HOST:PORT/DATABASE_NAME
```

**Exemple avec Prisma Postgres:**
```
mysql://admin:mypassword@127.0.0.1:3306/bot_database
```

## 💻 Utilisation dans le Code

### Importer Prisma Client

```typescript
import { prisma } from '../generated/prisma';
```

### Exemples d'utilisation

#### Enregistrer une action utilisateur
```typescript
await prisma.userAction.create({
  data: {
    action: 'command_executed',
    userId: '123456789', // Discord ID
    quantité: 1,
    date: new Date()
  }
});
```

#### Récupérer les actions d'un utilisateur
```typescript
const actions = await prisma.userAction.findMany({
  where: { userId: '123456789' },
  orderBy: { date: 'desc' }
});
```

#### Compter les actions d'un type
```typescript
const count = await prisma.userAction.count({
  where: { 
    action: 'specific_action',
    userId: '123456789'
  }
});
```

#### Mettre à jour une action
```typescript
await prisma.userAction.update({
  where: { id: 'action_id' },
  data: { quantité: 5 }
});
```

#### Supprimer les anciennes actions (> 30 jours)
```typescript
const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
await prisma.userAction.deleteMany({
  where: { date: { lt: thirtyDaysAgo } }
});
```

## 📁 Structure des Fichiers

```
prisma/
├── schema.prisma          # Définition du schéma de la BD
├── migrations/            # Historique des migrations
└── dev.db                 # Base de données SQLite (développement)

src/
├── lib/
│   ├── db.ts              # Connexion et gestion de Prisma
│   └── services.ts        # Services métier pour accéder aux données
└── app.ts                 # Point d'entrée (intégration BD)
```

## 🔄 Workflow de Migration

1. **Modifier** `prisma/schema.prisma` pour ajouter/modifier le modèle
2. **Créer une migration** : `npx prisma migrate dev --name <description>` 
3. **Vérifier** `prisma/migrations/` pour voir le SQL généré
4. **Compiler** : `npm run build`
5. **Lancer** le bot : `npm start`

## 🛡️ Bonnes Pratiques

- ✅ Toujours utiliser `prisma` pour accéder aux données
- ✅ Ne jamais modifier la BD directement (utiliser les migrations)
- ✅ Vérifier les migrations avant de les appliquer
- ✅ Gérer les erreurs de connexion BD dans les commandes
- ✅ Utiliser les transactions Prisma pour les opérations complexes
- ✅ Fermer la connexion à l'arrêt du bot
- ❌ Ne pas commiter les migrations en cours de développement sans tester
- ❌ Ne pas stocker de données sensibles en plain text

## 🆘 Dépannage

### Erreur: "Can't reach database server"
- Vérifier que MySQL est en cours d'exécution
- Vérifier que la `DATABASE_URL` dans `.env` est correcte
- Vérifier que le serveur MySQL est accessible sur le host/port spécifié
- Vérifier les credentials (utilisateur/mot de passe)

### Erreur de connexion à MySQL
- Vérifier que l'utilisateur MySQL existe et a les permissions
- Vérifier que la base de données `82grp_bot` existe
- Vérifier que le port MySQL (défaut: 3306) est correct
- Vérifier la syntaxe: `mysql://user:password@host:port/database`

### Les migrations ne s'appliquent pas
```bash
# Vérifier l'état
npx prisma migrate status

# Réinitialiser si nécessaire (perte de données!)
npx prisma migrate reset

# Ou synchroniser directement
npx prisma db push
```

### Prisma Studio ne s'ouvre pas
```bash
# S'assurer que MySQL est en cours d'exécution
# Puis lancer
npx prisma studio
```

## 📚 Documentation Officielle

- [Prisma Documentation](https://www.prisma.io/docs/)
- [Prisma Schema Reference](https://www.prisma.io/docs/reference/api-reference/prisma-schema-reference)
- [Prisma Client API](https://www.prisma.io/docs/reference/api-reference/prisma-client-reference)
