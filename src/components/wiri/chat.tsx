import { useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import {
  ArrowUp,
  BookOpen,
  Check,
  Globe,
  MessageCircle,
  Plus,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Tool, ToolHeader, ToolContent } from "@/components/ai-elements/tool";
import { askAI } from "@/lib/ai-client";
import {
  caution,
  hasPersonalData,
  redactPersonalData,
  type Reply,
  type Turn,
} from "@/lib/responsible-ai";
const suggestions = [
  { icon: BookOpen, category: "GRAMÁTICA", text: "¿Cuándo uso el presente perfecto?" },
  {
    icon: MessageCircle,
    category: "INGLÉS PARA PROYECTOS",
    text: "¿Cómo digo que ya terminé mi proyecto?",
  },
  { icon: Globe, category: "PRÁCTICA COTIDIANA", text: "Ayúdame a presentarme en inglés." },
];
type ChatMessage = Turn & { reply?: Reply };
export function ChatPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>([]),
    [input, setInput] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [status, setStatus] = useState(""),
    [pending, setPending] = useState(""),
    [search, setSearch] = useState(false),
    [consent, setConsent] = useState(false);
  async function send(raw: string, authorized = false, protect = false) {
    if (!raw.trim() || busy) return;
    if (hasPersonalData(raw) && !authorized && !protect) {
      setPending(raw);
      return;
    }
    const content = protect ? redactPersonalData(raw) : raw.trim();
    const history = [...messages, { role: "user" as const, content }];
    setPending("");
    setInput("");
    setMessages([...history, { role: "assistant", content: "" }]);
    setBusy(true);
    setError("");
    setStatus("WiriSpeak está preparando tu respuesta…");
    try {
      const reply = await askAI(
        {
          action: "chat",
          messages: history.map((m) => ({ role: m.role, content: m.content })),
          consent: authorized,
          search,
        },
        (text) => setMessages([...history, { role: "assistant", content: text }]),
        setStatus,
      );
      setMessages([...history, { role: "assistant", content: reply.text, reply }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No pudimos completar la respuesta.");
      setMessages(history);
      setInput(raw);
    } finally {
      setBusy(false);
      setConsent(false);
    }
  }
  return (
    <section className="chat-card" aria-label="Conversación con WiriSpeak">
      <div className="card-top">
        <div>
          <span className="mini-mark">W</span>
          <div>
            <strong>Tu espacio de práctica</strong>
            <span>Aprende a tu ritmo, una pregunta a la vez.</span>
          </div>
        </div>
        <button
          className="new-chat"
          disabled={busy}
          onClick={() => {
            setMessages([]);
            setError("");
            setInput("");
            setPending("");
            setConsent(false);
          }}
        >
          <Plus size={16} /> Nueva conversación
        </button>
      </div>
      {!messages.length ? (
        <div className="welcome">
          <span className="welcome-symbol">
            W
            <span className="symbol-dot">
              <Check size={12} />
            </span>
          </span>
          <div className="eyebrow">TU COMPAÑERO DE INGLÉS</div>
          <h2>
            ¿Qué quieres practicar <em>hoy?</em>
          </h2>
          <p>
            Una duda pequeña puede ser el comienzo de algo grande.
            <br className="desktop-break" /> Practiquemos tu inglés, juntos.
          </p>
          <div className="suggestions">
            {suggestions.map((s) => (
              <button key={s.category} disabled={busy} onClick={() => setInput(s.text)}>
                <s.icon size={21} />
                <span className="suggestion-category">{s.category}</span>
                <strong>{s.text}</strong>
                <span className="suggestion-arrow">↗</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <ClientOnly fallback={<div className="transcript-fallback">Cargando conversación…</div>}>
          <Conversation className="transcript">
            <ConversationContent>
              {messages.map((m, i) => (
                <Message from={m.role} key={i}>
                  <span className="message-label">
                    {m.role === "user" ? "TÚ" : "WIRISPEAK · IA"}
                  </span>
                  <MessageContent
                    className={m.role === "user" ? "user-message" : "assistant-message"}
                  >
                    {m.content ? (
                      <MessageResponse>{m.content}</MessageResponse>
                    ) : (
                      <Shimmer>{status}</Shimmer>
                    )}
                    {m.reply?.warning && (
                      <div className="caution">
                        <TriangleAlert size={18} />
                        <span>{caution}</span>
                      </div>
                    )}
                    {m.reply && (
                      <div className="sources">
                        {m.reply.sources.length ? (
                          <Tool defaultOpen={false}>
                            <ToolHeader
                              type="tool-web_search"
                              state="output-available"
                              title="Fuentes consultadas"
                            />
                            <ToolContent>
                              {m.reply.sources.map((s) => (
                                <a
                                  href={s.url}
                                  key={s.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  {s.title} ↗
                                </a>
                              ))}
                            </ToolContent>
                          </Tool>
                        ) : (
                          <span>
                            No hay fuentes externas verificables consultadas para esta respuesta.
                          </span>
                        )}
                      </div>
                    )}
                  </MessageContent>
                </Message>
              ))}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>
        </ClientOnly>
      )}
      <div className="composer-area">
        {error && (
          <div role="alert" className="error">
            <TriangleAlert size={18} />
            {error}
          </div>
        )}
        {pending && (
          <div className="consent-box" role="region" aria-label="Autorización de datos personales">
            <strong>Tu pregunta podría incluir datos personales</strong>
            <p>
              No son necesarios para practicar inglés. Puedes protegerlos antes de enviarlos o
              autorizar su uso solo para esta respuesta.
            </p>
            <label>
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />{" "}
              Autorizo usar estos datos en esta consulta con IA.
            </label>
            <div>
              <button className="primary-button" onClick={() => void send(pending, false, true)}>
                Enviar con datos protegidos
              </button>
              <button
                className="secondary-button"
                disabled={!consent}
                onClick={() => void send(pending, true)}
              >
                Enviar con autorización
              </button>
              <button
                className="text-button"
                onClick={() => {
                  setPending("");
                  setConsent(false);
                }}
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
        <label className="input-label" htmlFor="question">
          Tu pregunta
        </label>
        <PromptInput onSubmit={() => send(input)} className="wiri-prompt">
          <PromptInputTextarea
            id="question"
            aria-label="Tu pregunta"
            placeholder="Escribe tu pregunta y practiquemos inglés…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={busy}
            maxLength={12000}
          />
          <PromptInputFooter className="composer-footer">
            <span>Enter para enviar · Shift + Enter para una nueva línea</span>
            <PromptInputSubmit
              className="send-button"
              aria-label="Enviar pregunta"
              disabled={busy || !input.trim() || !!pending}
              status={busy ? "submitted" : "ready"}
            >
              <ArrowUp size={20} />
            </PromptInputSubmit>
          </PromptInputFooter>
        </PromptInput>
        <div className="composer-under">
          <label>
            <input
              type="checkbox"
              checked={search}
              onChange={(e) => setSearch(e.target.checked)}
              disabled={busy}
            />
            <Globe size={14} /> Consultar fuentes en la web
          </label>
          <span>
            <ShieldCheck size={14} /> Conversación solo durante esta sesión
          </span>
        </div>
      </div>
      <div className="privacy-strip">
        <ShieldCheck size={17} />
        <p>
          <strong>Tu privacidad, primero.</strong> No compartas datos sensibles. Estás hablando con
          una IA que puede equivocarse. No guardamos tu conversación al recargar; el texto se
          procesa a través del servicio de IA.
        </p>
      </div>
    </section>
  );
}
