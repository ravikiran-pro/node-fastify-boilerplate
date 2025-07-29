const products = async (fastify: any, opts: any) => {
  fastify.get("/", async (request: any, reply: any) => {
    reply.send({ message: "List of products" });
  });
  fastify.get("/:id", async (request: any, reply: any) => {
    reply.send({ message: `Product with id ${request.params.id}` });
  });
};

export default products; 