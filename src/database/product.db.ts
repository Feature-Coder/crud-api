import { randomUUID } from "node:crypto";
import type {
	CreateProductDto,
	Product,
	ProductId,
} from "../schemas/product.schema";

let products: Product[] = [];

export const productDb = {
	// Get all products from memory
	findAll: () => products,

	// Find a single product by its UUID
	findById: (id: ProductId) => products.find((p) => p.id === id),

	// Create and store a new product with a generated UUID
	create: (data: CreateProductDto): Product => {
		const newProduct: Product = {
			...data,
			id: randomUUID(),
		};
		products.push(newProduct);
		return newProduct;
	},

	// Replace an existing product by ID
	update: (id: ProductId, data: CreateProductDto): Product | null => {
		const index = products.findIndex((p) => p.id === id);
		if (index === -1) return null;

		products[index] = { ...data, id };
		return products[index];
	},

	// Remove a product from the array
	delete: (id: ProductId): boolean => {
		const initialLength = products.length;
		products = products.filter((p) => p.id !== id);
		return products.length !== initialLength;
	},
};
