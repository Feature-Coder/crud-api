import Fastify from "fastify";
import "dotenv/config";

const fastify = Fastify({ logger: true });

const PORT = Number(process.env.PORT) || 4000;

fastify.get("/", async () => {
  return { hello: "world" };
});

fastify.listen({ port: PORT });
