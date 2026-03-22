import type { FastifyReply } from "fastify";
import type { z } from "zod";

export function validate<T extends z.ZodTypeAny>(
	schema: T,
	data: unknown,
	reply: FastifyReply,
): z.infer<T> | null {
	const result = schema.safeParse(data);

	if (!result.success) {
		const errors = result.error.issues.map((issue) => ({
			path: issue.path.join("."),
			message: issue.message,
		}));

		reply.status(400).send({
			message: "Validation failed",
			errors,
		});
		return null;
	}

	return result.data;
}
