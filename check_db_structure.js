const { sequelize } = require('./src/database/database');

async function checkTableStructure() {
  try {
    const [results] = await sequelize.query("DESCRIBE users");
    console.log('Table structure:');
    console.table(results);
    await sequelize.close();
  } catch (error) {
    console.error('Error:', error);
  }
}

checkTableStructure();
