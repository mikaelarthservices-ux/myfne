# 🚀 Déploiement Rapide - FNE Manager

## 🎯 Option 1: VPS Simple (RECOMMANDÉ)

### 1. Prérequis
```bash
# Serveur Ubuntu 20.04+
# 1 GB RAM minimum, 2 GB recommandé
# 10 GB espace disque
```

### 2. Configuration Serveur (5 minutes)
```bash
# Se connecter au serveur
ssh root@your-server-ip

# Mettre à jour le système
apt update && apt upgrade -y

# Installer Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt-get install -y nodejs

# Installer MySQL
apt install mysql-server -y
mysql_secure_installation

# Installer PM2
npm install -g pm2

# Créer utilisateur
adduser fnemanager
usermod -aG sudo fnemanager
```

### 3. Déploiement Application (2 minutes)
```bash
# Passer à l'utilisateur fnemanager
su - fnemanager

# Cloner le projet
git clone https://github.com/mikaelarthservices-ux/myfne.git
cd myfne

# Installer dépendances
npm install --production

# Configurer environnement
cp .env.production .env
nano .env  # Éditer avec vos paramètres

# Configurer base de données
mysql -u root -p
CREATE DATABASE fne_manager;
CREATE USER 'fne_user'@'localhost' IDENTIFIED BY 'votre_mot_de_passe';
GRANT ALL PRIVILEGES ON fne_manager.* TO 'fne_user'@'localhost';
FLUSH PRIVILEGES;
exit

# Migrer la base de données
npm run db:migrate

# Démarrer avec PM2
pm2 start ecosystem.config.js --env production
pm2 startup
pm2 save
```

### 4. Configuration NGINX (2 minutes)
```bash
# Installer NGINX
sudo apt install nginx -y

# Créer configuration
sudo nano /etc/nginx/sites-available/fne-manager

# Contenu:
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Activer le site
sudo ln -s /etc/nginx/sites-available/fne-manager /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 5. SSL avec Let's Encrypt (1 minute)
```bash
# Installer Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtenir certificat SSL
sudo certbot --nginx -d your-domain.com

# Auto-renouvellement
echo "0 12 * * * /usr/bin/certbot renew --quiet" | sudo crontab -
```

## 🎯 Option 2: Heroku (Ultra Rapide)

### 1. Prérequis
```bash
# Installer Heroku CLI
# Avoir un compte Heroku
```

### 2. Déploiement (2 minutes)
```bash
# Dans le dossier du projet
heroku login
heroku create fne-manager-ci

# Ajouter base de données
heroku addons:create cleardb:ignite

# Configurer variables
heroku config:set NODE_ENV=production
heroku config:set FNE_API_URL=https://fne-api.dgi.ci

# Déployer
git push heroku main

# Ouvrir l'application
heroku open
```

## 🎯 Option 3: Railway (Moderne)

### 1. Déploiement (1 minute)
```bash
# Aller sur railway.app
# Connecter votre repo GitHub
# Cliquer "Deploy"
# C'est tout ! 🎉
```

## 📋 Checklist Post-Déploiement

- [ ] Application accessible sur votre domaine
- [ ] APIs fonctionnelles (`/api/companies`)
- [ ] Base de données connectée
- [ ] SSL activé (cadenas vert)
- [ ] Logs PM2 normaux (`pm2 logs`)

## 🔧 Commandes Utiles

```bash
# Voir les logs
pm2 logs fne-manager

# Redémarrer l'application
pm2 restart fne-manager

# Vérifier le statut
pm2 status

# Mise à jour du code
git pull origin main
npm install --production
pm2 restart fne-manager
```

## 💰 Coûts Estimés

| Option | Coût/Mois | Temps Setup | Complexité |
|--------|-----------|-------------|------------|
| **DigitalOcean VPS** | $5-10 | 10 min | ⭐⭐⭐ |
| **Heroku** | $7-25 | 2 min | ⭐ |
| **Railway** | $5-15 | 1 min | ⭐ |

## 🆘 Problèmes Courants

### Application ne démarre pas
```bash
# Vérifier les logs
pm2 logs fne-manager

# Vérifier la configuration
cat .env

# Tester manuellement
npm start
```

### Base de données inaccessible
```bash
# Tester la connexion
mysql -u fne_user -p fne_manager

# Vérifier les permissions
SHOW GRANTS FOR 'fne_user'@'localhost';
```

### NGINX erreur 502
```bash
# Vérifier que Node.js tourne
pm2 status

# Vérifier la configuration NGINX
sudo nginx -t
```

**🎯 Quelle option préférez-vous pour votre déploiement ?**
