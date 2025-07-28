import { FastifyPluginAsync } from "fastify";

const products: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  fastify.get("/", async (request, reply) => {
    return {
      success: true,
      data: [
        { id: 1, name: "Product 1", price: 29.99 },
        { id: 2, name: "Product 2", price: 49.99 },
        { id: 3, name: "Product 3", price: 19.99 }
      ]
    };
  });

  fastify.get("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    return {
      success: true,
      data: { id: parseInt(id), name: `Product ${id}`, price: 29.99 }
    };
  });
};

export default products; 