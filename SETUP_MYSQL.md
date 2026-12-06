# 🗄️ Configuration MySQL - Guide de Démarrage Rapide

Votre bot Discord est maintenant configuré pour utiliser **MySQL**. Suivez ce guide pour mettre en place la base de données.

## ✅ Prérequis

- ✅ Node.js et npm installés
- ✅ MySQL Server installé et en cours d'exécution
- ✅ Accès à un utilisateur MySQL avec les permissions de création de base de données

## 🚀 Étape 1: Vérifier MySQL

### Vérifier que MySQL est en cours d'exécution

**Windows:**
```bash
# Si MySQL est installé comme service Windows
sc query MySQL80
# Ou vérifier dans Services (services.msc)
```

**macOS (avec Homebrew):**
```bash
brew services list
# Doit afficher: mysql started
```

**Linux:**
```bash
sudo systemctl status mysql
# Ou
sudo service mysql status
```

### Se connecter à MySQL

```bash
mysql -u root -p
# Entrez le mot de passe MySQL
```

## 🔧 Étape 2: Configurer les Credentials

### 1. Mettre à jour `.env`

Ouvrez le fichier `.env` à la racine du projet et modifiez la ligne:

```env
DATABASE_URL="mysql://user:password@localhost:3306/82grp_bot"
```

**Remplacez:**
- `user` : Votre utilisateur MySQL (ex: `root`)
- `password` : Votre mot de passe MySQL
- `localhost` : L'adresse du serveur MySQL (127.0.0.1 ou adresse réseau)
- `3306` : Le port MySQL (défaut: 3306)
- `82grp_bot` : Le nom de la base de données

**Exemple:**
```env
DATABASE_URL="mysql://root:mypassword123@localhost:3306/botdb"
```

### 2. Créer la Base de Données (Optionnel)

La base de données sera créée automatiquement lors de la première migration, mais vous pouvez la créer manuellement:

```sql
mysql -u root -p
CREATE DATABASE IF NOT EXISTS 82grp_bot;
GRANT ALL PRIVILEGES ON 82grp_bot.* TO 'user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

## 📦 Étape 3: Installer les Dépendances

```bash
npm install
```

## 🗂️ Étape 4: Appliquer les Migrations

Cela créera les tables dans MySQL:

```bash
npx prisma migrate dev
```

**Expected output:**
```
Environment variables loaded from .env
Prisma schema loaded from prisma\schema.prisma
Datasource "db": MySQL database "82grp_bot" at "localhost:3306"

✔ Database created
✔ Migrations applied
✔ Prisma Client generated
```

Si la base de données existe déjà, vous verrez:
```
✔ Database already exists
✔ Migrations applied
```

## 🧪 Étape 5: Tester la Connexion

### Option 1: Avec Prisma Studio

```bash
npx prisma studio
```

Cela ouvrira une interface web pour gérer vos données MySQL.

### Option 2: Lancer le Bot

```bash
npm run build
npm start
```

**Expected output:**
```
Connecte en tant que [BOT_NAME]#[ID]
✅ Database initialized
✅ Database connected successfully
```

## ✨ Résumé des Commandes

```bash
# Installer les dépendances
npm install

# Compiler le TypeScript
npm run build

# Appliquer les migrations MySQL
npx prisma migrate dev

# Ouvrir Prisma Studio
npx prisma studio

# Lancer le bot
npm start

# Vérifier l'état des migrations
npx prisma migrate status

# Réinitialiser complètement MySQL (perte de données!)
npx prisma migrate reset
```

## 🆘 Dépannage

### Erreur: "Can't reach database server at `localhost:3306`"

**Solutions:**
1. Vérifier que MySQL est en cours d'exécution
2. Vérifier que le port est correct (défaut: 3306)
3. Vérifier l'accès réseau si MySQL est sur un serveur distant

```bash
# Tester la connexion
mysql -u user -p -h localhost -P 3306
```

### Erreur: "Access denied for user"

**Solutions:**
1. Vérifier l'utilisateur et le mot de passe dans `.env`
2. Vérifier les permissions MySQL:
   ```sql
   GRANT ALL PRIVILEGES ON 82grp_bot.* TO 'user'@'localhost' IDENTIFIED BY 'password';
   FLUSH PRIVILEGES;
   ```

### Erreur: "Database 82grp_bot doesn't exist"

**Solutions:**
1. Créer la base de données manuellement:
   ```sql
   CREATE DATABASE 82grp_bot;
   ```
2. Ou laisser Prisma la créer:
   ```bash
   npx prisma migrate dev
   ```

### Prisma Studio ne s'ouvre pas

**Solutions:**
1. Vérifier que MySQL est en cours d'exécution
2. Vérifier que la `DATABASE_URL` est correcte
3. Vérifier les permissions du dossier:
   ```bash
   npm install
   npm run build
   npx prisma studio
   ```

## 📚 Ressources Utiles

- [Prisma MySQL Documentation](https://www.prisma.io/docs/concepts/database-connectors/mysql)
- [MySQL Official Documentation](https://dev.mysql.com/doc/)
- [Prisma Studio Guide](https://www.prisma.io/docs/concepts/studio)

## ✅ Configuration Réussie!

Une fois que tout est en place:

1. ✅ MySQL est en cours d'exécution
2. ✅ `.env` est configuré avec les bons credentials
3. ✅ Les migrations sont appliquées
4. ✅ Le bot démarre sans erreurs

Vous êtes prêt à développer! 🚀

---

**Mise à jour:** 2026-12-06
**Statut:** ✅ Prêt pour production
**Version Prisma:** 6.19.3
**Provider:** MySQL
