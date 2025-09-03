# 🚀 Guide de Déploiement - FNE Manager Node.js

## 🎯 Options d'Hébergement pour Node.js

### 1. 🌟 VPS/Serveur Dédié (RECOMMANDÉ pour Production)

#### A. Providers Recommandés
- **DigitalOcean** - $5-20/mois
- **Linode** - $5-40/mois  
- **Vultr** - $2.50-10/mois
- **AWS EC2** - Variable selon usage
- **Azure VM** - Variable selon usage

#### B. Configuration Serveur
```bash
# Ubuntu 20.04+ LTS
# 1. Installer Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 2. Installer PM2 (Process Manager)
sudo npm install -g pm2

# 3. Installer MySQL
sudo apt install mysql-server

# 4. Configurer le firewall
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 22
sudo ufw enable
```

#### C. Déploiement
```bash
# 1. Cloner votre projet
git clone https://github.com/mikaelarthservices-ux/myfne.git
cd myfne

# 2. Installer les dépendances
npm install --production

# 3. Configurer l'environnement
cp .env.example .env
# Éditer .env avec vos paramètres de production

# 4. Démarrer avec PM2
pm2 start server.js --name fne-manager
pm2 startup
pm2 save
```

### 2. 🔧 Serveurs Cloud Managés

#### A. **Heroku** (Simple mais limité)
```bash
# 1. Installer Heroku CLI
# 2. Se connecter
heroku login

# 3. Créer l'app
heroku create fne-manager-ci

# 4. Configurer la base de données
heroku addons:create cleardb:ignite

# 5. Déployer
git push heroku main
```

**Coût :** $7-25/mois selon les ressources

#### B. **Railway** (Alternative moderne)
```yaml
# railway.toml
[build]
  builder = "nixpacks"

[deploy]
  startCommand = "npm start"
  healthcheckPath = "/health"
```

**Coût :** $5-20/mois

#### C. **Render** (Gratuit pour commencer)
```yaml
# render.yaml
services:
  - type: web
    name: fne-manager
    env: node
    buildCommand: npm install
    startCommand: npm start
```

### 3. 🏢 Solutions Entreprise

#### A. **AWS Elastic Beanstalk**
- Configuration automatique
- Scaling automatique
- Load balancing
- Coût : $20-100+/mois

#### B. **Docker + Kubernetes**
```dockerfile
# Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### 4. 💰 Comparaison Coûts/Mois

| Solution | Coût | Complexité | Avantages | Inconvénients |
|----------|------|------------|-----------|---------------|
| **VPS DigitalOcean** | $5-20 | ⭐⭐⭐ | Contrôle total, performant | Configuration manuelle |
| **Heroku** | $7-25 | ⭐ | Simple, rapide | Limité, cher à long terme |
| **Railway** | $5-20 | ⭐⭐ | Moderne, simple | Nouveau service |
| **AWS Beanstalk** | $20-100+ | ⭐⭐⭐⭐ | Scalable, professionnel | Complexe, cher |
| **Serveur local** | $0 | ⭐⭐⭐⭐⭐ | Gratuit | Maintenance, sécurité |

## 🛠️ Configuration Production

### 1. Variables d'Environnement (.env.production)
```env
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# Base de données
DB_HOST=your-mysql-host
DB_USER=fne_user
DB_PASSWORD=your-secure-password
DB_NAME=fne_manager

# FNE API
FNE_API_URL=https://api.fne.dgi.ci
FNE_API_KEY=your-production-key

# Sécurité
JWT_SECRET=your-super-secret-key
ENCRYPTION_KEY=your-encryption-key

# HTTPS/SSL
SSL_CERT_PATH=/path/to/certificate.crt
SSL_KEY_PATH=/path/to/private.key
```

### 2. Configuration NGINX (Reverse Proxy)
```nginx
# /etc/nginx/sites-available/fne-manager
server {
    listen 80;
    server_name fne-manager.dgi.ci;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 3. SSL/HTTPS avec Let's Encrypt
```bash
# Installer Certbot
sudo apt install certbot python3-certbot-nginx

# Obtenir le certificat
sudo certbot --nginx -d fne-manager.dgi.ci

# Auto-renouvellement
sudo crontab -e
# Ajouter : 0 12 * * * /usr/bin/certbot renew --quiet
```

## 🔐 Sécurité Production

### 1. Configuration Serveur
```bash
# Créer utilisateur non-root
sudo adduser fnemanager
sudo usermod -aG sudo fnemanager

# Sécuriser SSH
sudo nano /etc/ssh/sshd_config
# PermitRootLogin no
# PasswordAuthentication no (utiliser clés SSH)

# Firewall
sudo ufw deny 3000  # Bloquer accès direct Node.js
sudo ufw allow 'Nginx Full'
```

### 2. Monitoring et Logs
```bash
# PM2 Monitoring
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7

# Logs système
sudo journalctl -f -u nginx
tail -f /var/log/fne-manager/combined.log
```

## 📋 Checklist Déploiement

### Avant Déploiement
- [ ] Tests complets en local
- [ ] Variables d'environnement configurées
- [ ] Base de données de production prête
- [ ] Certificats SSL obtenus
- [ ] Domaine pointé vers le serveur

### Déploiement
- [ ] Code déployé sur le serveur
- [ ] Dépendances installées
- [ ] Base de données migrée
- [ ] PM2 configuré et démarré
- [ ] NGINX configuré
- [ ] SSL activé

### Post-Déploiement
- [ ] Tests fonctionnels
- [ ] Monitoring activé
- [ ] Sauvegardes programmées
- [ ] Documentation mise à jour

## 🎯 RECOMMANDATION

### Pour démarrer (Budget limité)
1. **VPS DigitalOcean** $5/mois
2. **MySQL** inclus
3. **NGINX + SSL** gratuit
4. **PM2** pour la stabilité

### Pour production (Entreprise)
1. **AWS Elastic Beanstalk** ou **Azure App Service**
2. **Base de données managée** (RDS/Azure SQL)
3. **CDN** pour les assets statiques
4. **Monitoring** professionnel

Voulez-vous que je vous aide à configurer une de ces options spécifiquement ?
