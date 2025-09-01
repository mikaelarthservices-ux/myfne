// Test Script pour validation améliorée

const axios = require('axios');

const payload = {
  invoiceType: 'sale',
  template: 'B2B', // Should require clientNcc
  paymentMethod: 'cash',
  isRne: false,
  clientCompanyName: 'Test',
  clientPhone: '123',
  clientEmail: 'invalid-email', // Invalid
  pointOfSale: 'POS',
  establishment: 'EST',
  items: [{
    taxes: ['INVALID_TAX'], // Invalid tax
    description: 'Test',
    quantity: 0, // Invalid quantity
    amount: -100 // Invalid amount
  }]
};

axios.post('http://127.0.0.1:3000/sign', payload, {
  headers: { 'Authorization': 'Bearer test', 'Content-Type': 'application/json' }
}).catch(err => {
  console.log('Validation errors detected:');
  console.log(JSON.stringify(err.response.data, null, 2));
});
