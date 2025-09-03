// Script pour créer l'utilisateur admin
const bcrypt = require('bcryptjs');
const { User, Company } = require('./src/database/database');

async function createAdminUser() {
  try {
    console.log('🔄 Vérification de l\'utilisateur admin...');
    
    // Vérifier si l'utilisateur admin existe
    const existingUser = await User.findOne({
      where: { username: 'admin' }
    });
    
    if (existingUser) {
      console.log('✅ L\'utilisateur admin existe déjà');
      return;
    }
    
    // Créer une entreprise par défaut si nécessaire
    let company = await Company.findOne();
    if (!company) {
      company = await Company.create({
        ncc: 'CI-00000001',
        company_name: 'Entreprise par défaut',
        email: 'admin@example.com',
        phone: '+225 00 00 00 00',
        address: 'Abidjan, Côte d\'Ivoire',
        city: 'Abidjan',
        country: 'Côte d\'Ivoire'
      });
      console.log('✅ Entreprise par défaut créée');
    }
    
    // Hacher le mot de passe
    const hashedPassword = await bcrypt.hash('password123', 12);
    
    // Créer l'utilisateur admin
    const adminUser = await User.create({
      username: 'admin',
      email: 'admin@example.com',
      password: hashedPassword,
      full_name: 'Administrateur',
      role: 'admin',
      company_id: company.id,
      is_active: true
    });
    
    console.log('✅ Utilisateur admin créé avec succès:');
    console.log('   Username: admin');
    console.log('   Email: admin@example.com');
    console.log('   Password: password123');
    console.log('   Role: admin');
    
  } catch (error) {
    console.error('❌ Erreur lors de la création de l\'utilisateur admin:', error);
  } finally {
    process.exit(0);
  }
}

// Exécuter le script
createAdminUser();
