# FNE API Proxy

This is a Node.js proxy server for interfacing with the FNE (Facture Normalisée Électronique) API in Côte d'Ivoire.

## Features

- Proxy for signing sales invoices, purchase slips, and credit notes
- Forwards requests to FNE test/production API with authentication
- Simple web interface for testing API calls
- Handles JSON requests and responses

## Getting Started

1. Install dependencies: `npm install`
2. Run the server: `npm start`
3. Open the interface: Visit `http://localhost:3000` in your browser
4. For development: `npm run dev`

## Web Interface

The web interface provides:
- Form to sign invoices (sales/purchase)
- Form to process refunds
- API key input
- JSON data input areas
- Response display

## API Endpoints

### POST /sign
Signs a sales invoice or purchase slip.

**Request Body:** JSON as per FNE API specification (see FNE-procedureapi.md)

**Headers:**
- Authorization: Bearer <API_KEY>
- Content-Type: application/json

### POST /refund/:id
Creates a credit note for an existing invoice.

**Request Body:** JSON with items array

**Headers:**
- Authorization: Bearer <API_KEY>
- Content-Type: application/json

## Configuration

- Test URL: http://54.247.95.108/ws
- Production URL: To be provided by DGI after validation

## Documentation

Refer to FNE-procedureapi.md for detailed API specifications and procedures.
