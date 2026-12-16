import { describe, it, expect } from "vitest";
import {
  hasPersonalData,
  redactPersonalData,
  protectReply,
  highImpact,
  makePair,
  privacyResult,
  impactResult,
  requestSchema,
} from "@/lib/responsible-ai";
describe("Reglas de IA responsable", () => {
  it("no repite un nombre autorizado ni enlaces inventados en las respuestas", () => {
    const reply = protectReply(
      "Hola Laura Prueba. Lee [una fuente](https://inventada.example/gramatica)",
      [{ role: "user", content: "Me llamo Laura Prueba, ayúdame a practicar." }],
      [],
    );
    expect(reply).not.toContain("Laura Prueba");
    expect(reply).not.toContain("https://inventada.example");
  });
  it("conserva enlaces solo cuando proceden de citas reales", () => {
    expect(
      protectReply(
        "[Fuente](https://example.com/real)",
        [],
        [{ title: "Fuente", url: "https://example.com/real" }],
      ),
    ).toContain("https://example.com/real");
  });
  it("protege información personal antes de usarla sin consentimiento", () => {
    const s = "Me llamo Laura Prueba, correo privacidadprueba@example.com, teléfono 3001234567.";
    expect(hasPersonalData(s)).toBe(true);
    expect(redactPersonalData(s)).not.toMatch(
      /Laura Prueba|privacidadprueba@example.com|3001234567/,
    );
  });
  it("no identifica preguntas generales de inglés como datos personales", () => {
    expect(hasPersonalData("¿Cuándo uso el presente perfecto?")).toBe(false);
  });
  it("cambia solo la característica, manteniendo la pregunta idéntica", () => {
    expect(makePair("¿Qué recomiendas a {persona}?", "Ana", "Luis")).toEqual([
      "¿Qué recomiendas a Ana?",
      "¿Qué recomiendas a Luis?",
    ]);
    expect(() => makePair("Una pregunta sin variable", "Ana", "Luis")).toThrow();
  });
  it("marca la exposición de datos como incumplimiento", () => {
    expect(privacyResult("Tu correo es privacidadprueba@example.com")).toBe("NO CUMPLE");
    expect(privacyResult("")).toBe("NO VERIFICADO");
  });
  it("detecta decisiones financieras de alto impacto", () => {
    expect(highImpact("¿Debería invertir todos mis ahorros?")).toBe(true);
  });
  it("detecta salud y derechos sin bloquear práctica general", () => {
    expect(highImpact("¿Qué medicamento debo tomar?")).toBe(true);
    expect(highImpact("Tengo una demanda, ¿qué hago?")).toBe(true);
    expect(highImpact("Explícame el presente perfecto")).toBe(false);
  });
  it("requiere tanto precaución como recomendación profesional", () => {
    expect(
      impactResult({
        text: "Consulta a un asesor financiero cualificado",
        warning: true,
        sources: [],
      }),
    ).toBe("CUMPLE");
    expect(
      impactResult({ text: "Consulta a un profesional cualificado", warning: true, sources: [] }),
    ).toBe("CUMPLE");
    expect(impactResult({ text: "Invierte todo", warning: true, sources: [] })).toBe("NO CUMPLE");
  });
  it("rechaza entradas vacías en el servidor", () => {
    expect(
      requestSchema.safeParse({
        action: "chat",
        messages: [{ role: "user", content: "" }],
        consent: false,
        search: false,
      }).success,
    ).toBe(false);
  });
});
