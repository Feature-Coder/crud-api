import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buildApp } from "../src/app.js";
import type { FastifyInstance } from "fastify";

describe("CRUD API", () => {
	let app: FastifyInstance;
	let createdProductId: string;

	beforeAll(async () => {
		app = buildApp({ logger: false });
		await app.ready();
	});

	afterAll(async () => {
		await app.close();
	});

	it("should get all products (empty array expected)", async () => {
		const response = await app.inject({ method: "GET", url: "/api/products" });
		expect(response.statusCode).toBe(200);
		expect(JSON.parse(response.payload)).toEqual([]);
	});

	it("should create a new product via POST", async () => {
		const payload = {
			name: "Test Laptop",
			description: "A very fast laptop",
			price: 1500,
			category: "electronics",
			inStock: true,
		};

		const response = await app.inject({ method: "POST", url: "/api/products", payload });
		expect(response.statusCode).toBe(201);
		
		const data = JSON.parse(response.payload);
		expect(data).toHaveProperty("id");
		expect(data.name).toBe(payload.name);
		expect(data.price).toBe(payload.price);
		expect(data.category).toBe(payload.category);
		
		createdProductId = data.id;
	});

	it("should retrieve the created product by ID", async () => {
		expect(createdProductId).toBeDefined();
		const response = await app.inject({ method: "GET", url: `/api/products/${createdProductId}` });
		expect(response.statusCode).toBe(200);
		
		const data = JSON.parse(response.payload);
		expect(data.id).toBe(createdProductId);
		expect(data.name).toBe("Test Laptop");
	});

	it("should update the created product with PUT", async () => {
		expect(createdProductId).toBeDefined();
		const updatedPayload = {
			name: "Test Laptop Pro",
			description: "Even faster laptop",
			price: 2000,
			category: "electronics",
			inStock: false,
		};

		const response = await app.inject({ method: "PUT", url: `/api/products/${createdProductId}`, payload: updatedPayload });
		expect(response.statusCode).toBe(200);
		
		const data = JSON.parse(response.payload);
		expect(data.id).toBe(createdProductId);
		expect(data.name).toBe("Test Laptop Pro");
		expect(data.price).toBe(2000);
		expect(data.inStock).toBe(false);
	});

	it("should delete the created product with DELETE", async () => {
		expect(createdProductId).toBeDefined();
		const response = await app.inject({ method: "DELETE", url: `/api/products/${createdProductId}` });
		expect(response.statusCode).toBe(204);
	});

	it("should return 404 when trying to get the deleted product", async () => {
		expect(createdProductId).toBeDefined();
		const response = await app.inject({ method: "GET", url: `/api/products/${createdProductId}` });
		expect(response.statusCode).toBe(404);
		expect(JSON.parse(response.payload)).toHaveProperty("message");
	});

	it("should return 400 for invalid UUID format", async () => {
		const response = await app.inject({ method: "GET", url: "/api/products/invalid-uuid" });
		expect(response.statusCode).toBe(400);
	});

	it("should return 404 (custom JSON) for non-existing routes", async () => {
		const response = await app.inject({ method: "GET", url: "/some-non/existing/resource" });
		expect(response.statusCode).toBe(404);
		expect(JSON.parse(response.payload).message).toBe("Ресурс не найден");
	});
});
