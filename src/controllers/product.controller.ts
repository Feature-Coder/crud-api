import type { FastifyReply, FastifyRequest } from "fastify";
import { productDb } from "../database/product.db";
import { ProductIdSchema, ProductSchema } from "../schemas/product.schema";

export const productController = {
	getAll: async (_request: FastifyRequest, reply: FastifyReply) => {
		const products = productDb.findAll();
		return reply.send(products);
	},

	getById: async (request: FastifyRequest, reply: FastifyReply) => {
		const { id } = request.params as { id: string };

		if (!ProductIdSchema.safeParse(id).success) {
			return reply.status(400).send({ message: "Invalid UUID format" });
		}

		const product = productDb.findById(id);
		if (!product) {
			return reply.status(404).send({ message: "Product not found" });
		}

		return reply.send(product);
	},

	create: async (request: FastifyRequest, reply: FastifyReply) => {
		const result = ProductSchema.safeParse(request.body);

		if (!result.success) {
			return reply.status(400).send({
				message: "Validation failed",
				errors: result.error.format(),
			});
		}

		const newProduct = productDb.create(result.data);
		return reply.status(201).send(newProduct);
	},

	update: async (request: FastifyRequest, reply: FastifyReply) => {
		const { id } = request.params as { id: string };

		if (!ProductIdSchema.safeParse(id).success) {
			return reply.status(400).send({ message: "Invalid ID format" });
		}

		const result = ProductSchema.safeParse(request.body);
		if (!result.success) {
			return reply
				.status(400)
				.send({ message: "Invalid data", errors: result.error.format() });
		}

		const updated = productDb.update(id, result.data);
		if (!updated) {
			return reply.status(404).send({ message: "Product not found" });
		}

		return reply.send(updated);
	},

	delete: async (request: FastifyRequest, reply: FastifyReply) => {
		const { id } = request.params as { id: string };

		if (!ProductIdSchema.safeParse(id).success) {
			return reply.status(400).send({ message: "Invalid ID format" });
		}

		const isDeleted = productDb.delete(id);
		if (!isDeleted) {
			return reply.status(404).send({ message: "Product not found" });
		}

		return reply.status(204).send();
	},
};
