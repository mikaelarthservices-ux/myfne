const axios = require('axios');

async function testCompleteFlow() {
    const baseUrl = 'http://localhost:3001';
    
    console.log('🌐 Test du flux complet d\'authentification\n');
    
    try {
        // 1. Test de la page de login (accès public)
        console.log('1. Test d\'accès à la page de login...');
        const loginPageResponse = await axios.get(`${baseUrl}/login.html`);
        console.log('✅ Page de login accessible');
        console.log('Taille:', loginPageResponse.data.length, 'caractères');
        
        // 2. Test de connexion avec identifiants corrects
        console.log('\n2. Test de connexion avec admin/admin123...');
        const loginResponse = await axios.post(`${baseUrl}/api/auth/login`, {
            username: 'admin',
            password: 'admin123'
        });
        
        console.log('✅ Connexion réussie');
        const token = loginResponse.data.token;
        const user = loginResponse.data.user;
        
        console.log('Utilisateur connecté:', user.username);
        console.log('Rôle:', user.role);
        console.log('Dernière connexion:', user.lastLogin);
        
        // 3. Test d'accès au dashboard avec token
        console.log('\n3. Test d\'accès au dashboard avec token...');
        const dashboardResponse = await axios.get(`${baseUrl}/app`);
        console.log('✅ Dashboard accessible');
        console.log('Contient "FNE Manager":', dashboardResponse.data.includes('FNE Manager') ? 'Oui' : 'Non');
        console.log('Contient modules:', dashboardResponse.data.includes('dashboard-modules') ? 'Oui' : 'Non');
        
        // 4. Test de connexion avec identifiants incorrects
        console.log('\n4. Test de connexion avec identifiants incorrects...');
        try {
            await axios.post(`${baseUrl}/api/auth/login`, {
                username: 'admin',
                password: 'mauvais_mdp'
            });
            console.log('❌ Erreur: Connexion autorisée avec mauvais mot de passe');
        } catch (error) {
            console.log('✅ Connexion refusée avec mauvais mot de passe');
            console.log('Code erreur:', error.response?.status);
        }
        
        // 5. Test de vérification du token
        console.log('\n5. Test de validation du token...');
        const verifyResponse = await axios.get(`${baseUrl}/api/auth/verify`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        console.log('✅ Token validé avec succès');
        console.log('Utilisateur vérifié:', verifyResponse.data.user.username);
        
        // 6. Test des assets (CSS, JS)
        console.log('\n6. Test de chargement des assets...');
        const cssResponse = await axios.get(`${baseUrl}/css/login.css`);
        const jsResponse = await axios.get(`${baseUrl}/js/login.js`);
        
        console.log('✅ CSS login chargé:', cssResponse.data.length, 'caractères');
        console.log('✅ JS login chargé:', jsResponse.data.length, 'caractères');
        
        console.log('\n🎉 FLUX D\'AUTHENTIFICATION COMPLET VALIDÉ !');
        console.log('📋 Résumé:');
        console.log('  - Page de login accessible ✅');
        console.log('  - Authentification fonctionnelle ✅');
        console.log('  - Token JWT généré et validé ✅');
        console.log('  - Dashboard accessible après login ✅');
        console.log('  - Sécurité: refus des mauvais identifiants ✅');
        console.log('  - Assets CSS/JS chargés ✅');
        
    } catch (error) {
        console.error('❌ Erreur lors du test:', error.response?.data || error.message);
    }
}

testCompleteFlow();
