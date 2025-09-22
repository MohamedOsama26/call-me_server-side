// This file generates the OpenAPI (Swagger) specification for the API.
// The resulting JSON can be served as an endpoint for import into Postman or other tools.

const swaggerJSDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'call-me API',
      version: '1.0.0',
      description: 'API documentation for call-me project',
    },
    servers: [
      {
        url: 'http://localhost:3000/api',
      },
    ],
  },
  apis: ['./routes/*.js'], // Path to the API docs
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
