import Fastify, { type FastifyServerOptions } from "fastify";
import { productRoutes } from "./routes/product.routes.js";

export const buildApp = (opts: FastifyServerOptions = {}) => {
	const app = Fastify(opts);

	app.register(productRoutes, { prefix: "/api/products" });

	// Кастомный обработчик для несуществующих роутов (404)
	app.setNotFoundHandler(async (_request, reply) => {
		return reply.status(404).send({ message: "Ресурс не найден" });
	});

	// Глобальный перехватчик ошибок сервера (500)
	app.setErrorHandler(async (error, _request, reply) => {
		app.log.error(error);
		return reply.status(500).send({ message: "Внутренняя ошибка сервера" });
	});

	app.get("/", async () => {
		return { status: "OK", version: "1.0.0" };
	});

	return app;
};
