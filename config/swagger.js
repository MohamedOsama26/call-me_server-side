const swaggerAutogen = require('swagger-autogen')();

const doc = {
    info: {
        title: 'call-me App API',
        description: 'Automatically generated swagger doc',
    },
    host: 'localhost:5000',
    schemes: ['http'],
};

const outputFile = './swagger-output.json';
const endpointsFiles = ['../app.js']; // main app entry file

swaggerAutogen(outputFile, endpointsFiles, doc).then(() => {
    console.log('Swagger JSON generated!');
    // optionally start your server here
    require('../index.js');
}).catch(error => {
    console.error('Error generating Swagger JSON:', error);
    process.exit(1); // Exit process with failure
});