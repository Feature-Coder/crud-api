import Fastify from "fastify";
import "dotenv/config";
import { productRoutes } from "./routes/product.routes";

const server = Fastify({
	logger: true,
});

const PORT = Number(process.env.PORT) || 4000;
const HOST = process.env.HOST || "0.0.0.0";

server.register(productRoutes, { prefix: "/api/products" });

server.get("/", async () => {
	return { status: "OK", version: "1.0.0" };
});

const start = async () => {
	try {
		await server.listen({ port: PORT, host: HOST });
	} catch (err) {
		server.log.error(err);
		process.exit(1);
	}
};

start();
