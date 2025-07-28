import { FastifyPluginAsync } from "fastify";
import { authController } from "../../../../controllers/authController";
import { authSchemas } from "./schema";

const auth: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  // POST /api/v1/auth/login
  fastify.post("/login", authSchemas.login, authController.login);

  // POST /api/v1/auth/register
  fastify.post("/register", authSchemas.register, authController.register);

  // POST /api/v1/auth/logout
  fastify.post("/logout", authSchemas.logout, authController.logout);

  // GET /api/v1/auth/profile
  fastify.get("/profile", authSchemas.getProfile, authController.getProfile);
};

export default auth;
