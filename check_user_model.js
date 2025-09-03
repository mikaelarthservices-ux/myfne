/**
 * Script pour vérifier la structure exacte du modèle User
 */

const { sequelize, User } = require('./src/database/database');

async function checkUserModel() {
  try {
    console.log('=== VÉRIFICATION MODÈLE USER ===');
    
    // 1. Vérifier la structure de la table
    const tableInfo = await sequelize.getQueryInterface().describeTable('users');
    console.log('\n📋 Structure de la table users:');
    console.log(JSON.stringify(tableInfo, null, 2));
    
    // 2. Vérifier les attributs du modèle
    console.log('\n📋 Attributs du modèle User:');
    console.log(Object.keys(User.getTableName ? User.rawAttributes : User.attributes));
    
    // 3. Vérifier le mapping des champs
    console.log('\n📋 Mapping des champs:');
    const attributes = User.rawAttributes || User.attributes;
    Object.entries(attributes).forEach(([key, value]) => {
      const fieldName = value.field || key;
      console.log(`  ${key} -> ${fieldName}`);
    });
    
    // 4. Test de requête
    console.log('\n📋 Test de requête:');
    const userCount = await User.count();
    console.log(`Nombre d'utilisateurs: ${userCount}`);
    
    if (userCount > 0) {
      const firstUser = await User.findOne();
      console.log('Premier utilisateur trouvé:');
      console.log(`  ID: ${firstUser.id}`);
      console.log(`  Username: ${firstUser.username}`);
      console.log(`  Email: ${firstUser.email}`);
      console.log(`  Has password: ${!!firstUser.password}`);
    }
    
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await sequelize.close();
  }
}

checkUserModel();
