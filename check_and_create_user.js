const { User, Company, sequelize } = require('./src/database/database');
const bcrypt = require('bcryptjs');

async function checkAndCreateUser() {
  try {
    // Check if users exist
    const userCount = await User.count();
    console.log(`Number of users in database: ${userCount}`);

    if (userCount === 0) {
      console.log('No users found. Creating admin user...');
      
      // First check if companies exist
      const companyCount = await Company.count();
      console.log(`Number of companies in database: ${companyCount}`);
      
      let companyId = 1;
      if (companyCount === 0) {
        console.log('No companies found. Creating default company...');
        const company = await Company.create({
          ncc: 'DEF001',
          companyName: 'Default Company',
          email: 'default@company.com',
          phone: '+225 01 02 03 04 05',
          address: 'Abidjan, Côte d\'Ivoire',
          city: 'Abidjan',
          country: 'Côte d\'Ivoire',
          isActive: true
        });
        companyId = company.id;
        console.log(`Created company with ID: ${companyId}`);
      }

      // Hash password
      const hashedPassword = await bcrypt.hash('admin123', 12);
      
      // Create admin user
      const user = await User.create({
        username: 'admin',
        email: 'admin@fne-manager.com',
        password: hashedPassword,
        fullName: 'Administrator',
        role: 'admin',
        companyId: companyId,
        isActive: true
      });

      console.log(`Created admin user with ID: ${user.id}`);
      console.log('Login credentials:');
      console.log('Username: admin');
      console.log('Password: admin123');
    } else {
      console.log('Users already exist in database');
      
      // List existing users
      const users = await User.findAll({
        attributes: ['id', 'username', 'email', 'role', 'isActive']
      });
      console.log('Existing users:');
      console.table(users.map(u => u.toJSON()));
    }

    await sequelize.close();
  } catch (error) {
    console.error('Error:', error);
    await sequelize.close();
  }
}

checkAndCreateUser();
