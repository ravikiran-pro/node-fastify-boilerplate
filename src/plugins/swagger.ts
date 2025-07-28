import fp from "fastify-plugin";
import swagger from "@fastify/swagger";
import { fastifySwaggerUi } from "@fastify/swagger-ui";

export default fp(async (fastify) => {
  await fastify.register(swagger, {
    swagger: {
      info: {
        title: "Fastify TypeScript Boilerplate API",
        description: "A modern Fastify + TypeScript + gRPC ready boilerplate",
        version: "1.0.0",
      },
      host: "localhost:3000",
      schemes: ["http"],
      consumes: ["application/json"],
      produces: ["application/json"],
      tags: [
        { name: "public", description: "Public endpoints" },
        { name: "private", description: "Private endpoints" },
      ],
    },
  });

  await fastify.register(fastifySwaggerUi, {
    routePrefix: "/docs",
    uiConfig: {
      docExpansion: "list",
      deepLinking: false,
    },
    staticCSP: true,
  });
}); 