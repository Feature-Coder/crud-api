import type { FastifyReply, FastifyRequest } from "fastify";
import { ProductIdSchema, ProductSchema } from "../schemas/product.schema.js";
import { productService } from "../services/product.service.js";
import { validate } from "../utils/validate.js";

export const productController = {
	getAll: async (_request: FastifyRequest, reply: FastifyReply) => {
		const products = await productService.getAllProducts();
		return reply.send(products);
	},

	getById: async (request: FastifyRequest, reply: FastifyReply) => {
		const { id } = request.params as { id: string };
		if (!validate(ProductIdSchema, id, reply)) return;

		const product = await productService.getProductById(id);
		if (!product)
			return reply.status(404).send({ message: "Product not found" });

		return reply.send(product);
	},

	create: async (request: FastifyRequest, reply: FastifyReply) => {
		const data = validate(ProductSchema, request.body, reply);
		if (!data) return;

		const product = await productService.createProduct(data);
		return reply.status(201).send(product);
	},

	update: async (request: FastifyRequest, reply: FastifyReply) => {
		const { id } = request.params as { id: string };

		if (!validate(ProductIdSchema, id, reply)) return;
		const data = validate(ProductSchema, request.body, reply);
		if (!data) return;

		const updated = await productService.updateProduct(id, data);
		if (!updated)
			return reply.status(404).send({ message: "Product not found" });

		return reply.send(updated);
	},

	delete: async (request: FastifyRequest, reply: FastifyReply) => {
		const { id } = request.params as { id: string };
		if (!validate(ProductIdSchema, id, reply)) return;

		const isDeleted = await productService.deleteProduct(id);
		if (!isDeleted)
			return reply.status(404).send({ message: "Product not found" });

		return reply.status(204).send();
	},
};
