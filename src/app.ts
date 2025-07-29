import Fastify from "fastify";
import autoload from "@fastify/autoload";
import { join } from "path";
import { env } from "./config/env";
import { healthCheck } from "./middlewares";
// import { startGrpcServer } from "./grpc/server";

// Import routes directly
import routes from "./api/v1";

const fastify = Fastify({
  logger: {
    level: env.LOG_LEVEL,
    transport: {
      target: "pino-pretty",
      options: {
        colorize: true,
      },
    },
  },
});

// Register plugins
fastify.register(autoload, {
    dir: join(__dirname, "plugins"),
  ignorePattern: /.*(test|spec).ts/,
  });

// Register API routes with proper prefix
fastify.register(routes, { prefix: "/api/v1" });

// Health check endpoint
fastify.get("/health", healthCheck);

// Root endpoint
fastify.get("/", async (request, reply) => {
  return { root: true };
});

// Start both HTTP and gRPC servers
const start = async () => {
  try {
    // Start HTTP server
    await fastify.listen({ port: env.PORT, host: env.HOST });
    console.log(`🚀 HTTP server running on http://${env.HOST}:${env.PORT}`);
    console.log(`📚 Swagger documentation available at http://${env.HOST}:${env.PORT}/docs`);
    
    // Start gRPC server
    // startGrpcServer(env.GRPC_PORT);
    console.log(`🔌 gRPC server running on port ${env.GRPC_PORT}`);
    
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
