const { User } = require('../src/database/database.js');
const bcrypt = require('bcryptjs');

async function checkAndCreateUsers() {
    try {
        console.log('🔍 Vérification des utilisateurs...');
        
        // Vérifier si les utilisateurs existent
        const adminUser = await User.findOne({ where: { username: 'admin' } });
        const demoUser = await User.findOne({ where: { username: 'demo' } });
        
        console.log('Admin user:', adminUser ? 'EXISTS' : 'NOT FOUND');
        console.log('Demo user:', demoUser ? 'EXISTS' : 'NOT FOUND');
        
        // Créer l'utilisateur admin s'il n'existe pas
        if (!adminUser) {
            console.log('📝 Création de l\'utilisateur admin...');
            const hashedPassword = await bcrypt.hash('admin123', 10);
            await User.create({
                username: 'admin',
                email: 'admin@fne-manager.ci',
                password: hashedPassword,
                fullName: 'Administrateur FNE',
                role: 'admin',
                companyId: 1
            });
            console.log('✅ Utilisateur admin créé');
        }
        
        // Créer l'utilisateur demo s'il n'existe pas
        if (!demoUser) {
            console.log('📝 Création de l\'utilisateur demo...');
            const hashedPassword = await bcrypt.hash('demo123', 10);
            await User.create({
                username: 'demo',
                email: 'demo@fne-manager.ci',
                password: hashedPassword,
                fullName: 'Utilisateur Démo',
                role: 'user',
                companyId: 1
            });
            console.log('✅ Utilisateur demo créé');
        }
        
        // Lister tous les utilisateurs
        const allUsers = await User.findAll({
            attributes: ['id', 'username', 'email', 'fullName', 'role']
        });
        
        console.log('\n👥 Utilisateurs disponibles:');
        allUsers.forEach(user => {
            console.log(`- ${user.username} (${user.fullName}) - Role: ${user.role}`);
        });
        
        console.log('\n🔐 Comptes de test:');
        console.log('Admin: admin / admin123');
        console.log('Démo: demo / demo123');
        
    } catch (error) {
        console.error('❌ Erreur:', error.message);
    }
    
    process.exit(0);
}

checkAndCreateUsers();
