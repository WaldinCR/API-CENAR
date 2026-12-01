
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "ApiCenar API",
            version: "1.0.0",
            description: "API REST para la plataforma ApiCenar"
        },
        servers: [
            {
                url: "http://localhost:3000",
                description: "Development Server"
            },
            {
                url: "http://localhost:3001",
                description: "QA Server"
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            }
        }
    },
    apis: ["./src/routes/*.js", "./src/routes/**/*.js"]
};

const swaggerSpec = swaggerJsdoc(options);

export const setupSwagger = (app) => {
    app.use(
        "/api-docs",
        swaggerUi.serve,
        swaggerUi.setup(swaggerSpec)
    );
};

export default swaggerSpec;
