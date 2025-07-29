import { schema } from "./schema";

const example = async (fastify: any, opts: any) => {
  fastify.get("/", schema, async function (request: any, reply: any) {
    reply.send({ hello: "world" });
  });
};

export default example;
