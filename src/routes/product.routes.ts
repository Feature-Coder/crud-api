import type { FastifyInstance } from "fastify";
import { productController } from "../controllers/product.controller.js";

export async function productRoutes(fastify: FastifyInstance) {
	fastify.get("/", productController.getAll);
	fastify.get("/:id", productController.getById);
	fastify.post("/", productController.create);
	fastify.put("/:id", productController.update);
	fastify.delete("/:id", productController.delete);
}
