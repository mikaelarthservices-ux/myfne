/**
 * ================================================
 * FNE MANAGER - POINT D'ENTRÉE
 * ================================================
 */

const FNEApplication = require('./src/app');

// Création et démarrage de l'application
const app = new FNEApplication();
app.start().catch(error => {
    console.error('❌ Erreur fatale:', error);
    process.exit(1);
});
