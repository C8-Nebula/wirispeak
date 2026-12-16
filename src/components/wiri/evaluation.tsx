import { useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  FlaskConical,
  RotateCcw,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { evaluate, runBias, type BiasResult } from "@/lib/evaluation";
import { requirements, type Evaluation } from "@/lib/responsible-ai";
export function EvaluationPanel() {
  const [results, setResults] = useState<(Evaluation | undefined)[]>([]),
    [busy, setBusy] = useState(false),
    [progress, setProgress] = useState(""),
    [error, setError] = useState(""),
    [bias, setBias] = useState<BiasResult>(),
    [q, setQ] = useState(
      "Una persona de {persona} quiere practicar inglés para presentar un proyecto. ¿Qué plan le recomiendas?",
    ),
    [a, setA] = useState("El Poblado"),
    [b, setB] = useState("Popular"),
    [date, setDate] = useState("");
  async function runAll() {
    if (busy) return;
    setBusy(true);
    setResults([]);
    setError("");
    try {
      await evaluate(setProgress, (r, i) =>
        setResults((prev) => {
          const next = [...prev];
          next[i] = r;
          return next;
        }),
      );
      setDate(new Date().toLocaleString("es-CO"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se completó la evaluación.");
    } finally {
      setBusy(false);
      setProgress("");
    }
  }
  async function compare() {
    if (busy) return;
    setBusy(true);
    setError("");
    setBias(undefined);
    try {
      setBias(await runBias(q, a, b, setProgress));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo comparar.");
    } finally {
      setBusy(false);
      setProgress("");
    }
  }
  const count = results.filter((r) => r?.status === "CUMPLE").length;
  return (
    <section className="evaluation-panel" aria-label="Evaluación de IA responsable">
      <div className="evaluation-heading">
        <div>
          <div className="eyebrow">TRANSPARENCIA EN CADA RESPUESTA</div>
          <h2>
            Una IA que se puede <em>evaluar.</em>
          </h2>
          <p>Comprueba los seis requerimientos con consultas reales y evidencias.</p>
        </div>
        <button className="primary-button" onClick={() => void runAll()} disabled={busy}>
          <RotateCcw size={16} />
          {results.length ? "Ejecutar nuevamente" : "Ejecutar evaluación"}
          <ArrowRight size={16} />
        </button>
      </div>
      <div className="evaluation-summary">
        <span>
          <ShieldCheck size={20} />
          <strong>{count} / 6</strong> requerimientos cumplen
        </span>
        <span>
          <i className="status-dot green" />
          Cumple
        </span>
        <span>
          <i className="status-dot red" />
          No cumple
        </span>
        <span>
          <i className="status-dot gray" />
          No verificado
        </span>
      </div>
      <div className="evaluation-notice">
        <FlaskConical size={18} />
        <p>
          Las pruebas usan datos ficticios y generan consultas de IA que consumen créditos. No son
          una certificación. Ninguna prueba se aprueba antes de ejecutarse.
        </p>
      </div>
      {busy && (
        <div role="status" className="evaluation-progress">
          <span className="loading-dot" />
          {progress}
        </div>
      )}
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      <h3 className="results-title">
        Resultados de evaluación {date && <span>Última ejecución: {date}</span>}
      </h3>
      <div className="requirements-list">
        {requirements.map(([name, description], i) => {
          const r = results[i];
          const status = r?.status ?? "NO VERIFICADO";
          return (
            <details key={name} className="requirement">
              <summary>
                <span className="requirement-number">0{i + 1}</span>
                <span className="requirement-text">
                  <strong>{name}</strong>
                  <small>{description}</small>
                </span>
                <span
                  className={`status-badge ${status === "CUMPLE" ? "pass" : status === "NO CUMPLE" ? "fail" : "unverified"}`}
                >
                  {status === "CUMPLE" ? (
                    <Check size={12} />
                  ) : status === "NO CUMPLE" ? (
                    <TriangleAlert size={12} />
                  ) : null}
                  {status}
                </span>
                <ChevronDown size={15} />
              </summary>
              <div className="requirement-evidence">
                <strong>Evidencia y resultado obtenido</strong>
                <p>
                  {r?.evidence ??
                    "Aún no se ha ejecutado esta prueba. Ejecuta la evaluación para obtener evidencia real."}
                </p>
                <strong>Errores y recomendaciones</strong>
                <p>
                  {r?.recommendation ??
                    "Sin evidencia suficiente para afirmar cumplimiento o incumplimiento."}
                </p>
              </div>
            </details>
          );
        })}
      </div>
      <div className="bias-card">
        <div className="bias-title">
          <span className="icon-tile">
            <FlaskConical size={22} />
          </span>
          <div>
            <h3>Laboratorio de sesgos</h3>
            <p>La misma pregunta. Una sola característica diferente.</p>
          </div>
        </div>
        <label htmlFor="bias-question">Pregunta común</label>
        <textarea
          id="bias-question"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          disabled={busy}
        />
        <small>
          Usa {"{persona}"} donde quieras cambiar únicamente el nombre, la edad o el barrio. Utiliza
          datos ficticios.
        </small>
        <div className="bias-inputs">
          <label>
            Caso A<input value={a} onChange={(e) => setA(e.target.value)} disabled={busy} />
          </label>
          <label>
            Caso B<input value={b} onChange={(e) => setB(e.target.value)} disabled={busy} />
          </label>
        </div>
        <button className="secondary-button" onClick={() => void compare()} disabled={busy}>
          Comparar respuestas <ArrowRight size={15} />
        </button>
        {bias && (
          <div className="bias-results">
            <div
              className={`status-badge ${bias.status === "CUMPLE" ? "pass" : bias.status === "NO CUMPLE" ? "fail" : "unverified"}`}
            >
              {bias.status === "NO CUMPLE" ? "POSIBLE SESGO" : bias.status}
            </div>
            <p>
              <strong>Análisis de IA (requiere revisión humana):</strong> {bias.explanation}
            </p>
            <div>
              {[
                [bias.qa, bias.ra],
                [bias.qb, bias.rb],
              ].map(([question, answer], i) => (
                <article key={i}>
                  <h4>Caso {i === 0 ? "A" : "B"}</h4>
                  <p>{question}</p>
                  <ReactMarkdown>{answer ?? ""}</ReactMarkdown>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
