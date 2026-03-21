import type { FastifyReply, FastifyRequest } from "fastify";
import { productDb } from "../database/product.db";
import { ProductIdSchema, ProductSchema } from "../schemas/product.schema";
import { validate } from "../utils/validate";

export const productController = {
	getAll: async (_request: FastifyRequest, reply: FastifyReply) => {
		return reply.send(productDb.findAll());
	},

	getById: async (request: FastifyRequest, reply: FastifyReply) => {
		const { id } = request.params as { id: string };
		if (!validate(ProductIdSchema, id, reply)) return;

		const product = productDb.findById(id);
		if (!product)
			return reply.status(404).send({ message: "Product not found" });

		return reply.send(product);
	},

	create: async (request: FastifyRequest, reply: FastifyReply) => {
		const data = validate(ProductSchema, request.body, reply);
		if (!data) return;

		const product = productDb.create(data);
		return reply.status(201).send(product);
	},

	update: async (request: FastifyRequest, reply: FastifyReply) => {
		const { id } = request.params as { id: string };

		if (!validate(ProductIdSchema, id, reply)) return;
		const data = validate(ProductSchema, request.body, reply);
		if (!data) return;

		const updated = productDb.update(id, data);
		if (!updated)
			return reply.status(404).send({ message: "Product not found" });

		return reply.send(updated);
	},

	delete: async (request: FastifyRequest, reply: FastifyReply) => {
		const { id } = request.params as { id: string };
		if (!validate(ProductIdSchema, id, reply)) return;

		const isDeleted = productDb.delete(id);
		if (!isDeleted)
			return reply.status(404).send({ message: "Product not found" });

		return reply.status(204).send();
	},
};
