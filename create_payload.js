const fs = require('fs');

// Create JSON payload
const payload = {
  username: 'admin',
  password: 'admin123'
};

fs.writeFileSync('login_payload.json', JSON.stringify(payload, null, 2));
console.log('Created login_payload.json');
console.log('Content:', JSON.stringify(payload, null, 2));
