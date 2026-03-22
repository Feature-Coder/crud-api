import { randomUUID } from "node:crypto";
import type {
	CreateProductDto,
	Product,
	ProductId,
} from "../schemas/product.schema.ts";

let products: Product[] = [];

export const productDb = {
	findAll: () => products,

	findById: (id: ProductId) => products.find((p) => p.id === id),

	create: (data: CreateProductDto): Product => {
		const newProduct: Product = {
			...data,
			id: randomUUID(),
		};
		products.push(newProduct);
		return newProduct;
	},

	update: (id: ProductId, data: CreateProductDto): Product | null => {
		const index = products.findIndex((p) => p.id === id);
		if (index === -1) return null;

		products[index] = { ...data, id };
		return products[index];
	},

	delete: (id: ProductId): boolean => {
		const initialLength = products.length;
		products = products.filter((p) => p.id !== id);
		return products.length !== initialLength;
	},
};
