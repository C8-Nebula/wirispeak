import { z } from "zod";
import type { AIRequest, Reply } from "./responsible-ai";
const source = z.object({ title: z.string(), url: z.string().url() });
const eventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("delta"), text: z.string() }),
  z.object({ type: z.literal("status"), text: z.string() }),
  z.object({ type: z.literal("source"), source }),
  z.object({ type: z.literal("protected") }),
  z.object({
    type: z.literal("done"),
    reply: z.object({ text: z.string(), sources: z.array(source), warning: z.boolean() }),
  }),
  z.object({ type: z.literal("error"), message: z.string() }),
]);
export async function askAI(
  input: AIRequest,
  onText?: (s: string) => void,
  onStatus?: (s: string) => void,
): Promise<Reply> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok || !response.body)
    throw new Error(
      "No se pudo enviar la consulta. Revisa la conexión o la longitud del historial.",
    );
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "",
    text = "",
    result: Reply | undefined;
  function process(line: string) {
    if (!line.trim()) return;
    const event = eventSchema.parse(JSON.parse(line));
    if (event.type === "error") throw new Error(event.message);
    if (event.type === "delta") {
      text += event.text;
      onText?.(text);
    }
    if (event.type === "status") onStatus?.(event.text);
    if (event.type === "done") {
      result = event.reply;
      onText?.(event.reply.text);
    }
  }
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      buffer += decoder.decode(chunk.value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) process(line);
    }
    buffer += decoder.decode();
    process(buffer);
  } finally {
    reader.releaseLock();
  }
  if (!result) throw new Error("La conexión se interrumpió. No se verificó la respuesta completa.");
  return result;
}
