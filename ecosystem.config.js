module.exports = {
  apps: [
    {
      name: 'fne-manager',
      script: 'server.js',
      instances: 'max', // Utilise tous les CPU disponibles
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'development',
        PORT: 3000
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000
      },
      // Logs
      log_file: './logs/app.log',
      out_file: './logs/out.log',
      error_file: './logs/error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      
      // Redémarrage automatique
      watch: false,
      max_memory_restart: '500M',
      restart_delay: 4000,
      
      // Gestion des erreurs
      min_uptime: '10s',
      max_restarts: 10,
      
      // Variables d'environnement
      env_file: '.env.production'
    }
  ],

  deploy: {
    production: {
      user: 'fnemanager',
      host: 'your-server-ip',
      ref: 'origin/main',
      repo: 'https://github.com/mikaelarthservices-ux/myfne.git',
      path: '/var/www/fne-manager',
      'pre-deploy-local': '',
      'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env production',
      'pre-setup': '',
      env: {
        NODE_ENV: 'production'
      }
    }
  }
};
