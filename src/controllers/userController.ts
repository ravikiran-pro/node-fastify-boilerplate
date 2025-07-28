import { FastifyRequest, FastifyReply } from "fastify";
import { userService } from "../services/userService";

export const userController = {
  // GET /api/v1/users
  async getUsers(request: FastifyRequest, reply: FastifyReply) {
    try {
      const users = await userService.getAllUsers();
      return reply.send({ success: true, data: users });
    } catch (error) {
      return reply.status(500).send({ success: false, error: "Failed to fetch users" });
    }
  },

  // GET /api/v1/users/:id
  async getUserById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      const user = await userService.getUserById(id);
      
      if (!user) {
        return reply.status(404).send({ success: false, error: "User not found" });
      }
      
      return reply.send({ success: true, data: user });
    } catch (error) {
      return reply.status(500).send({ success: false, error: "Failed to fetch user" });
    }
  },

  // POST /api/v1/users
  async createUser(request: FastifyRequest<{ Body: { name: string; email: string } }>, reply: FastifyReply) {
    try {
      const { name, email } = request.body;
      const newUser = await userService.createUser({ name, email });
      return reply.status(201).send({ success: true, data: newUser });
    } catch (error) {
      return reply.status(400).send({ success: false, error: "Failed to create user" });
    }
  },

  // PUT /api/v1/users/:id
  async updateUser(
    request: FastifyRequest<{ 
      Params: { id: string }; 
      Body: { name?: string; email?: string } 
    }>, 
    reply: FastifyReply
  ) {
    try {
      const { id } = request.params;
      const updateData = request.body;
      const updatedUser = await userService.updateUser(id, updateData);
      
      if (!updatedUser) {
        return reply.status(404).send({ success: false, error: "User not found" });
      }
      
      return reply.send({ success: true, data: updatedUser });
    } catch (error) {
      return reply.status(400).send({ success: false, error: "Failed to update user" });
    }
  },

  // DELETE /api/v1/users/:id
  async deleteUser(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      const deleted = await userService.deleteUser(id);
      
      if (!deleted) {
        return reply.status(404).send({ success: false, error: "User not found" });
      }
      
      return reply.send({ success: true, message: "User deleted successfully" });
    } catch (error) {
      return reply.status(500).send({ success: false, error: "Failed to delete user" });
    }
  },
}; 