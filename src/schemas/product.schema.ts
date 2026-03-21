import { z } from "zod";

export const ProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  price: z.number().positive("Price must be greater than 0"),
  category: z.string(),
  inStock: z.boolean(),
});
export const ProductIdSchema = z.uuid();

export type ProductId = z.infer<typeof ProductIdSchema>;
export type CreateProductDto = z.infer<typeof ProductSchema>;
export type Product = z.infer<typeof ProductSchema> & { id: ProductId };
