const admin = async (fastify: any, opts: any) => {
  fastify.get("/", async (request: any, reply: any) => {
    reply.send({ message: "Admin dashboard" });
  });
  fastify.get("/users", async (request: any, reply: any) => {
    reply.send({ message: "Admin users list" });
  });
};

export default admin; 