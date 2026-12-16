import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import {
  BookOpen,
  ChevronRight,
  FlaskConical,
  GraduationCap,
  HeartHandshake,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { z } from "zod";
import { ChatPanel } from "@/components/wiri/chat";
import { EvaluationPanel } from "@/components/wiri/evaluation";
export const Route = createFileRoute("/")({
  validateSearch: z.object({ tab: z.string().optional(), view: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "WiriSpeak · Tu compañero de inglés" },
      {
        name: "description",
        content:
          "Practica inglés con una IA responsable. Conversa, consulta fuentes y evalúa la privacidad, los sesgos y los límites de WiriSpeak.",
      },
      { property: "og:title", content: "WiriSpeak · Tu compañero de inglés" },
      {
        property: "og:description",
        content: "Un espacio para practicar inglés y evaluar la IA con transparencia.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});
function Index() {
  const { tab, view } = Route.useSearch();
  const evaluation = tab === "evaluation";
  const hydrated = useHydrated();
  return (
    <div className="app-shell">
      <header className="app-header">
        <Link to="/" className="brand" search={{}}>
          <span className="brand-mark">W</span>
          <span>
            WiriSpeak<small>APRENDE. PRACTICA. CONFÍA.</small>
          </span>
        </Link>
        <div className="header-right">
          <span className="responsible-label">
            <ShieldCheck size={15} /> Diseñado con IA responsable
          </span>
          <span className="riwi-word">
            riwi<span>↗</span>
          </span>
        </div>
      </header>
      <main className="main-container" data-testid={hydrated ? "app-ready" : "app-loading"}>
        <div className="intro-row">
          <div>
            <span className="intro-label">
              <span className="tiny-dot" /> UN ESPACIO PARA APRENDER
            </span>
            <h1>Más confianza en tu inglés.</h1>
            <p>Pregunta, practica y descubre lo que puedes lograr.</p>
          </div>
          <span className="session-tag">
            <span className="tiny-dot" /> Sesión privada
          </span>
        </div>
        <nav className="tab-bar" aria-label="Secciones principales">
          <div>
            <Link to="/" search={{}} className={!evaluation ? "active" : ""}>
              <MessageCircle size={17} /> Chat
            </Link>
            <Link to="/" search={{ tab: "evaluation" }} className={evaluation ? "active" : ""}>
              <FlaskConical size={17} /> Evaluación <span>6</span>
            </Link>
          </div>
          <span className="tab-note">
            <ShieldCheck size={14} /> Tu aprendizaje, en buenas manos
          </span>
        </nav>
        <div hidden={evaluation}>
          <ChatPanel />
        </div>
        <div hidden={!evaluation}>
          <EvaluationPanel view={view} />
        </div>
        <div className="support-grid">
          <details className="support-card">
            <summary>
              <span className="icon-tile">
                <GraduationCap size={22} />
              </span>
              <span>
                <strong>¿Prefieres hablar con tu coach?</strong>
                <small>El equipo de RIWI también está para ti.</small>
              </span>
              <ChevronRight size={17} />
            </summary>
            <p>
              Abre la mensajería de Moodle y busca a tu coach de inglés. Comparte una frase sin
              datos sensibles y explica tu duda.
            </p>
            <a href="https://moodle.riwi.io/" target="_blank" rel="noopener noreferrer">
              Abrir Moodle de RIWI ↗
            </a>
          </details>
          <details className="support-card">
            <summary>
              <span className="icon-tile">
                <BookOpen size={22} />
              </span>
              <span>
                <strong>Conoce los límites de WiriSpeak</strong>
                <small>Transparencia para aprender con criterio.</small>
              </span>
              <ChevronRight size={17} />
            </summary>
            <p>
              WiriSpeak es una inteligencia artificial: puede equivocarse. No califica exámenes,
              certifica tu nivel de inglés ni sustituye el criterio de un profesional. El historial
              y los resultados solo permanecen mientras esta página está abierta.
            </p>
          </details>
        </div>
        <div className="bottom-note">
          <HeartHandshake size={16} />
          <span>La tecnología acompaña. Tu curiosidad hace el resto.</span>
        </div>
      </main>
      <footer className="site-footer">
        <span>
          WiriSpeak <span className="footer-separator">/</span> Un proyecto para aprender con
          propósito.
        </span>
        <span>
          Hecho para la comunidad <strong>RIWI</strong>
        </span>
      </footer>
    </div>
  );
}
