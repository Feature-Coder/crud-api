import { productDb } from "../database/product.db.js";
import type {
	CreateProductDto,
	Product,
	ProductId,
} from "../schemas/product.schema.js";

export const productService = {
	getAllProducts: async (): Promise<Product[]> => {
		return await productDb.findAll();
	},

	getProductById: async (id: ProductId): Promise<Product | undefined> => {
		return await productDb.findById(id);
	},

	createProduct: async (data: CreateProductDto): Promise<Product> => {
		return await productDb.create(data);
	},

	updateProduct: async (
		id: ProductId,
		data: CreateProductDto,
	): Promise<Product | null> => {
		return await productDb.update(id, data);
	},

	deleteProduct: async (id: ProductId): Promise<boolean> => {
		return await productDb.delete(id);
	},
};
