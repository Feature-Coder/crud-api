import cluster from "node:cluster";
import { randomUUID } from "node:crypto";
import type {
	CreateProductDto,
	Product,
	ProductId,
} from "../schemas/product.schema.js";

type IpcAction = "findAll" | "findById" | "create" | "update" | "delete";

interface IpcRequest {
	type: "db_request";
	id: number;
	action: IpcAction;
	payload?: unknown;
}

interface IpcResponse {
	type: "db_response";
	id: number;
	result: unknown;
}

let products: Product[] = [];
let messageIdCounter = 0;

const pendingRequests = new Map<number, (value: unknown) => void>();

if (cluster.isWorker) {
	process.on("message", (msg: unknown) => {
		const response = msg as IpcResponse;
		if (
			response &&
			response.type === "db_response" &&
			pendingRequests.has(response.id)
		) {
			// biome-ignore lint/style/noNonNullAssertion: explicitly tracked by ID
			pendingRequests.get(response.id)!(response.result);
			pendingRequests.delete(response.id);
		}
	});
}

function sendToPrimary<T>(action: IpcAction, payload?: unknown): Promise<T> {
	return new Promise((resolve) => {
		const id = ++messageIdCounter;
		pendingRequests.set(id, resolve as (value: unknown) => void);

		const request: IpcRequest = { type: "db_request", id, action, payload };
		// biome-ignore lint/style/noNonNullAssertion: process is guaranteed on worker
		process.send!(request);
	});
}

export const productDb = {
	findAll: async (): Promise<Product[]> => {
		if (cluster.isWorker) return sendToPrimary("findAll");
		return products;
	},

	findById: async (id: ProductId): Promise<Product | undefined> => {
		if (cluster.isWorker) return sendToPrimary("findById", id);
		return products.find((p) => p.id === id);
	},

	create: async (data: CreateProductDto): Promise<Product> => {
		if (cluster.isWorker) return sendToPrimary("create", data);
		const newProduct: Product = { ...data, id: randomUUID() };
		products.push(newProduct);
		return newProduct;
	},

	update: async (
		id: ProductId,
		data: CreateProductDto,
	): Promise<Product | null> => {
		if (cluster.isWorker) return sendToPrimary("update", { id, data });
		const index = products.findIndex((p) => p.id === id);
		if (index === -1) return null;

		products[index] = { ...data, id };
		return products[index];
	},

	delete: async (id: ProductId): Promise<boolean> => {
		if (cluster.isWorker) return sendToPrimary("delete", id);
		const initialLength = products.length;
		products = products.filter((p) => p.id !== id);
		return products.length !== initialLength;
	},

	_handleIPC: (message: unknown, worker: import("node:cluster").Worker) => {
		const msg = message as IpcRequest;
		const sendBack = (result: unknown) => {
			const response: IpcResponse = { type: "db_response", id: msg.id, result };
			worker.send(response);
		};

		switch (msg.action) {
			case "findAll":
				return sendBack(products);
			case "findById": {
				const id = msg.payload as string;
				return sendBack(products.find((p) => p.id === id));
			}
			case "create": {
				const data = msg.payload as CreateProductDto;
				const newProduct = { ...data, id: randomUUID() };
				products.push(newProduct);
				return sendBack(newProduct);
			}
			case "update": {
				const { id, data } = msg.payload as {
					id: string;
					data: CreateProductDto;
				};
				const index = products.findIndex((p) => p.id === id);
				if (index === -1) return sendBack(null);
				products[index] = { ...data, id };
				return sendBack(products[index]);
			}
			case "delete": {
				const id = msg.payload as string;
				const initialLength = products.length;
				products = products.filter((p) => p.id !== id);
				return sendBack(products.length !== initialLength);
			}
			default: {
				const _exhaustiveCheck: never = msg.action;
				return _exhaustiveCheck;
			}
		}
	},
};
