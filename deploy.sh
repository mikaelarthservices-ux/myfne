#!/bin/bash

# ============================================================================
# Script de Déploiement FNE Manager
# Usage: ./deploy.sh [environment]
# ============================================================================

set -e

ENVIRONMENT=${1:-production}
APP_NAME="fne-manager"
DEPLOY_USER="fnemanager"
SERVER_HOST="your-server-ip-here"
DEPLOY_PATH="/var/www/fne-manager"

echo "🚀 Déploiement FNE Manager - Environnement: $ENVIRONMENT"

# ============================================================================
# 1. VÉRIFICATIONS PRÉ-DÉPLOIEMENT
# ============================================================================
echo "📋 Vérifications pré-déploiement..."

# Vérifier que Git est propre
if [[ -n $(git status --porcelain) ]]; then
  echo "❌ Des fichiers non commités détectés. Commitez d'abord."
  exit 1
fi

# Vérifier les tests
echo "🧪 Exécution des tests..."
npm test

# Vérifier la configuration
if [[ ! -f ".env.$ENVIRONMENT" ]]; then
  echo "❌ Fichier .env.$ENVIRONMENT manquant"
  exit 1
fi

# ============================================================================
# 2. BUILD ET PRÉPARATION
# ============================================================================
echo "🔨 Préparation du déploiement..."

# Créer un tag de version
VERSION=$(date +%Y%m%d-%H%M%S)
git tag "deploy-$VERSION"

# Archiver le code
tar -czf "fne-manager-$VERSION.tar.gz" \
  --exclude=node_modules \
  --exclude=.git \
  --exclude=logs \
  --exclude="*.log" \
  .

# ============================================================================
# 3. DÉPLOIEMENT SUR LE SERVEUR
# ============================================================================
echo "📤 Déploiement sur le serveur..."

# Copier l'archive
scp "fne-manager-$VERSION.tar.gz" $DEPLOY_USER@$SERVER_HOST:/tmp/

# Exécuter le déploiement sur le serveur
ssh $DEPLOY_USER@$SERVER_HOST << EOF
  set -e
  
  echo "📥 Extraction de l'archive..."
  cd $DEPLOY_PATH
  
  # Backup de la version actuelle
  if [[ -d current ]]; then
    mv current backup-$(date +%Y%m%d-%H%M%S)
  fi
  
  # Créer le nouveau répertoire
  mkdir -p current
  cd current
  
  # Extraire la nouvelle version
  tar -xzf /tmp/fne-manager-$VERSION.tar.gz
  
  echo "📦 Installation des dépendances..."
  npm ci --only=production
  
  echo "⚙️ Configuration de l'environnement..."
  cp .env.$ENVIRONMENT .env
  
  echo "🗄️ Migration de la base de données..."
  npm run db:migrate
  
  echo "🔄 Redémarrage de l'application..."
  pm2 restart $APP_NAME || pm2 start ecosystem.config.js --env $ENVIRONMENT
  
  echo "🧹 Nettoyage..."
  rm /tmp/fne-manager-$VERSION.tar.gz
  
  echo "✅ Déploiement terminé!"
EOF

# ============================================================================
# 4. VÉRIFICATIONS POST-DÉPLOIEMENT
# ============================================================================
echo "🔍 Vérifications post-déploiement..."

# Attendre que l'application démarre
sleep 10

# Vérifier la santé de l'application
HEALTH_CHECK=$(curl -s -o /dev/null -w "%{http_code}" http://$SERVER_HOST/health)
if [[ "$HEALTH_CHECK" == "200" ]]; then
  echo "✅ Application déployée avec succès!"
else
  echo "❌ Échec du health check (HTTP $HEALTH_CHECK)"
  exit 1
fi

# Nettoyage local
rm "fne-manager-$VERSION.tar.gz"

echo "🎉 Déploiement terminé avec succès!"
echo "🌐 Application accessible sur: http://$SERVER_HOST"
echo "📊 Logs: ssh $DEPLOY_USER@$SERVER_HOST 'pm2 logs $APP_NAME'"
