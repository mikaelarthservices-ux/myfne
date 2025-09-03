const { User } = require('./src/database/database');
const bcrypt = require('bcryptjs');

async function fixUserPassword() {
  try {
    console.log('Checking and fixing user password...');
    
    // Find the admin user
    const user = await User.findOne({
      where: { username: 'admin' }
    });

    if (!user) {
      console.log('Admin user not found');
      return;
    }

    console.log('Current password field:', user.password);
    console.log('Password length:', user.password?.length || 0);

    // Hash a new password
    const newPassword = 'admin123';
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    console.log('New hashed password:', hashedPassword);
    console.log('New password length:', hashedPassword.length);

    // Update the user with the new password
    await user.update({
      password: hashedPassword
    });

    console.log('Password updated successfully!');
    console.log('Login credentials:');
    console.log('Username: admin');
    console.log('Password: admin123');

    // Test the password
    const updatedUser = await User.findOne({
      where: { username: 'admin' }
    });

    const validPassword = await bcrypt.compare(newPassword, updatedUser.password);
    console.log('Password test result:', validPassword);

  } catch (error) {
    console.error('Error:', error);
  }
}

fixUserPassword();
