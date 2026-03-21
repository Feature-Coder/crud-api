import type { FastifyInstance } from "fastify";
import { productDb } from "../database/product.db";
import { ProductIdSchema, ProductSchema } from "../schemas/product.schema";

export async function productRoutes(fastify: FastifyInstance) {
	// GET all products
	fastify.get("/", async (_request, reply) => {
		const products = productDb.findAll();
		return reply.send(products);
	});

	// GET product by ID
	fastify.get("/:id", async (request, reply) => {
		const { id } = request.params as { id: string };

		const idValidation = ProductIdSchema.safeParse(id);
		if (!idValidation.success) {
			return reply.status(400).send({ message: "Invalid UUID format" });
		}

		const product = productDb.findById(id);
		if (!product) {
			return reply.status(404).send({ message: "Product not found" });
		}

		return reply.send(product);
	});

	// POST new product
	fastify.post("/", async (request, reply) => {
		const result = ProductSchema.safeParse(request.body);

		if (!result.success) {
			return reply.status(400).send({
				message: "Validation failed",
				errors: result.error.format(),
			});
		}

		const newProduct = productDb.create(result.data);
		return reply.status(201).send(newProduct);
	});

	// PUT (update) product
	fastify.put("/:id", async (request, reply) => {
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
	});

	// DELETE product
	fastify.delete("/:id", async (request, reply) => {
		const { id } = request.params as { id: string };

		if (!ProductIdSchema.safeParse(id).success) {
			return reply.status(400).send({ message: "Invalid ID format" });
		}

		const isDeleted = productDb.delete(id);
		if (!isDeleted) {
			return reply.status(404).send({ message: "Product not found" });
		}

		return reply.status(204).send();
	});
}
