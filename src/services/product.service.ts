import { productDb } from "../database/product.db.js";
import type {
	CreateProductDto,
	Product,
	ProductId,
} from "../schemas/product.schema.js";

export const productService = {
	getAllProducts: (): Product[] => {
		return productDb.findAll();
	},

	getProductById: (id: ProductId): Product | undefined => {
		return productDb.findById(id);
	},

	createProduct: (data: CreateProductDto): Product => {
		return productDb.create(data);
	},

	updateProduct: (id: ProductId, data: CreateProductDto): Product | null => {
		return productDb.update(id, data);
	},

	deleteProduct: (id: ProductId): boolean => {
		return productDb.delete(id);
	},
};
