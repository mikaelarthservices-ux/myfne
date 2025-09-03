const axios = require('axios');

async function testAuth() {
    const baseUrl = 'http://localhost:3001';
    
    console.log('🔐 Test d\'authentification FNE\n');
    
    try {
        // 1. Test de connexion
        console.log('1. Test de connexion admin...');
        const loginResponse = await axios.post(`${baseUrl}/api/auth/login`, {
            username: 'admin',
            password: 'admin123'
        });
        
        console.log('✅ Connexion réussie');
        console.log('Token JWT:', loginResponse.data.token ? 'Généré' : 'Manquant');
        console.log('User data:', loginResponse.data.user);
        
        const token = loginResponse.data.token;
        
        // 2. Test de vérification du token
        console.log('\n2. Test de vérification du token...');
        const verifyResponse = await axios.get(`${baseUrl}/api/auth/verify`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        console.log('✅ Token valide');
        console.log('Données utilisateur:', verifyResponse.data);
        
        // 3. Test d'accès à une route protégée
        console.log('\n3. Test d\'accès au dashboard...');
        const appResponse = await axios.get(`${baseUrl}/app`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        console.log('✅ Accès au dashboard autorisé');
        console.log('Taille du contenu:', appResponse.data.length, 'caractères');
        
        // 4. Test d'accès sans token
        console.log('\n4. Test d\'accès sans token...');
        try {
            await axios.get(`${baseUrl}/api/auth/verify`);
            console.log('❌ Erreur: Accès autorisé sans token');
        } catch (error) {
            console.log('✅ Accès refusé sans token (comme attendu)');
        }
        
        console.log('\n🎉 Tous les tests d\'authentification sont RÉUSSIS !');
        
    } catch (error) {
        console.error('❌ Erreur lors du test:', error.response?.data || error.message);
    }
}

testAuth();
