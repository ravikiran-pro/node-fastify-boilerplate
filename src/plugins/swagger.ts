// import fp from "fastify-plugin";
// import swagger from "@fastify/swagger";
// import swaggerUi from "@fastify/swagger-ui";
// import { env } from "../config/env";

// export default fp(async (fastify) => {
//   fastify.register(swagger, {
//     openapi: {
//       info: {
//         title: env.SWAGGER_TITLE,
//         description: env.SWAGGER_DESCRIPTION,
//         version: env.SWAGGER_VERSION,
//       },
//     },
//   });
//   fastify.register(swaggerUi, {
//     routePrefix: "/docs",
//     uiConfig: {
//       docExpansion: "list",
//       deepLinking: false,
//     },
//   });
// }); 