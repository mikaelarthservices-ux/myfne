const { User } = require('./src/database/database');
const bcrypt = require('bcryptjs');

async function testUserLogin() {
  try {
    console.log('Testing user login...');
    
    // Try to find a user
    const user = await User.findOne({
      where: {
        username: 'admin',
        isActive: true
      }
    });

    if (!user) {
      console.log('User not found');
      return;
    }

    console.log('User found:', {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      hasPassword: !!user.password
    });

    // Test password comparison
    const validPassword = await bcrypt.compare('admin123', user.password);
    console.log('Password valid:', validPassword);

    // Try a different password
    const wrongPassword = await bcrypt.compare('wrongpassword', user.password);
    console.log('Wrong password test:', wrongPassword);

  } catch (error) {
    console.error('Error during test:', error);
  }
}

testUserLogin();
