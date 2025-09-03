const mysql = require('mysql2');
const fs = require('fs');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  multipleStatements: true
});

const sql = fs.readFileSync('c:\\Users\\HP\\myfne\\scripts\\add-auth-simple.sql', 'utf8');

connection.query(sql, (error, results) => {
  if (error) {
    console.error('❌ Erreur:', error.message);
  } else {
    console.log('✅ Tables d\'authentification créées avec succès !');
    if (results && results.length > 0) {
      const lastResult = results[results.length - 1];
      if (Array.isArray(lastResult)) {
        console.log('👥 Utilisateurs créés:');
        console.table(lastResult);
      }
    }
  }
  connection.end();
});
