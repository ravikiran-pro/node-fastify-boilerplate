import { FastifyPluginAsync } from "fastify";

const admin: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  fastify.get("/", async (request, reply) => {
    return {
      success: true,
      data: {
        message: "Admin dashboard",
        stats: {
          users: 150,
          products: 45,
          orders: 89
        }
      }
    };
  });

  fastify.get("/users", async (request, reply) => {
    return {
      success: true,
      data: [
        { id: 1, name: "Admin User", role: "admin" },
        { id: 2, name: "Moderator", role: "moderator" }
      ]
    };
  });
};

export default admin; 