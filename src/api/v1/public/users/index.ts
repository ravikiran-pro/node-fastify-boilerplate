import { FastifyPluginAsync } from "fastify";
import { userController } from "../../../../controllers/userController";
import { userSchemas } from "./schema";

const users: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  // GET /api/v1/users - Get all users
  fastify.get("/", userSchemas.getUsers, userController.getUsers);

  // GET /api/v1/users/:id - Get user by ID
  fastify.get("/:id", userSchemas.getUserById, userController.getUserById);

  // POST /api/v1/users - Create a new user
  fastify.post("/", userSchemas.createUser, userController.createUser);

  // PUT /api/v1/users/:id - Update a user
  fastify.put("/:id", userSchemas.updateUser, userController.updateUser);

  // DELETE /api/v1/users/:id - Delete a user
  fastify.delete("/:id", userSchemas.deleteUser, userController.deleteUser);
};

export default users; 