import { createFileRoute } from "@tanstack/react-router";
import { requestSchema } from "@/lib/responsible-ai";
export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let input: unknown;
        try {
          input = await request.json();
        } catch {
          return Response.json({ error: "Solicitud inválida." }, { status: 400 });
        }
        const parsed = requestSchema.safeParse(input);
        if (!parsed.success)
          return Response.json(
            { error: "Revisa la pregunta y la longitud de la conversación." },
            { status: 400 },
          );
        const { aiResponse } = await import("@/lib/ai.server");
        return aiResponse(parsed.data);
      },
    },
  },
});
