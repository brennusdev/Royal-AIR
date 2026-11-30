import { useEffect, useState, type FormEvent } from "react";
import { assistantMessageSchema, wellbeingCheckInSchema, type AssistantMessage, type WellbeingCheckIn } from "@platform/shared";

type Message = { role: "assistant" | "user"; text: string };

async function readApi<T>(response: Response, parse: (value: unknown) => T): Promise<T> {
  const body: unknown = await response.json();
  if (!response.ok) throw new Error(typeof body === "object" && body !== null && "error" in body && typeof body.error === "string" ? body.error : "Não foi possível atualizar o acompanhamento.");
  return parse(body);
}

const starterMessages: Message[] = [
  { role: "assistant", text: "Olá! Sou seu assistente de evolução. Conte como você está hoje e vamos escolher um próximo passo possível — sem julgamentos e sem prometer diagnósticos." }
];

function WellbeingPanel() {
  // O estado local mantém o protótipo simples. A próxima etapa substituirá isto por chamadas à API.
  const [messages, setMessages] = useState<Message[]>(starterMessages);
  const [input, setInput] = useState("");
  const [sleep, setSleep] = useState("7");
  const [energy, setEnergy] = useState("Boa");
  const [focus, setFocus] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState(() => localStorage.getItem("elevare-notifications") === "true");
  const [checkIns, setCheckIns] = useState<WellbeingCheckIn[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetch("/api/v1/my/assistant/messages", { credentials: "include" }), fetch("/api/v1/my/wellbeing/check-ins", { credentials: "include" })]).then(async ([messagesResponse, checkInsResponse]) => { const history = await readApi(messagesResponse, (body) => { if (typeof body !== "object" || body === null || !("messages" in body) || !Array.isArray(body.messages)) throw new Error("Histórico inválido."); return body.messages.map((item) => assistantMessageSchema.parse(item)); }); const checkInsBody = await readApi(checkInsResponse, (body) => { if (typeof body !== "object" || body === null || !("checkIns" in body) || !Array.isArray(body.checkIns)) throw new Error("Histórico inválido."); return body.checkIns.map((item) => wellbeingCheckInSchema.parse(item)); }); setCheckIns(checkInsBody); setLoading(false); if (history.length) setMessages(history.map((item: AssistantMessage) => ({ role: item.role, text: item.content }))); }).catch((reason: unknown) => { setError(reason instanceof Error ? reason.message : "Não foi possível carregar o acompanhamento."); setLoading(false); });
    /* Chat history and check-in history load together so the panel has one consistent state. */
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, []);

  useEffect(() => {
    fetch("/api/v1/my/assistant/messages", { credentials: "include" }).then((response) => readApi(response, (body) => {
      if (typeof body !== "object" || body === null || !("messages" in body) || !Array.isArray(body.messages)) throw new Error("Histórico inválido.");
      return body.messages.map((item) => assistantMessageSchema.parse(item));
    })).then((history) => { if (history.length) setMessages(history.map((item: AssistantMessage) => ({ role: item.role, text: item.content }))); }).catch(() => undefined);
  }, []);

  async function saveCheckIn(): Promise<void> {
    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/my/wellbeing/check-ins", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sleepHours: Number(sleep), energy, focusMinutes: focus ? 25 : 0 }) });
      await readApi(response, (body) => { if (typeof body !== "object" || body === null || !("checkIn" in body)) throw new Error("Check-in inválido."); return wellbeingCheckInSchema.parse(body.checkIn); });
    } catch { setError("Não foi possível salvar agora. Tente novamente."); } finally { setSaving(false); }
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const text = input.trim();
    if (!text) return;
    setSaving(true);
    try {
      const messages = await readApi(await fetch("/api/v1/my/assistant/messages", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: text }) }), (body) => { if (typeof body !== "object" || body === null || !("messages" in body) || !Array.isArray(body.messages)) throw new Error("Resposta inválida."); return body.messages.map((item) => assistantMessageSchema.parse(item)); });
      setMessages((current) => [...current, ...messages.map((item: AssistantMessage) => ({ role: item.role, text: item.content }))]);
      setInput("");
    } catch { setError("Não foi possível enviar. Sua mensagem continua no campo para tentar novamente."); } finally { setSaving(false); }
  }

  return (
    <section className="wellbeing-panel" aria-labelledby="wellbeing-title">
      <div className="wellbeing-heading">
        <div><p className="eyebrow">SEU ACOMPANHAMENTO</p><h3 id="wellbeing-title">Como você está evoluindo?</h3><p>Comece pelo check-in de hoje. Depois, converse com o assistente para escolher um próximo passo.</p><p className="onboarding-hint">1. Registre sono, energia e foco · 2. Salve · 3. Conte como foi seu dia</p></div>
        <span className="wellbeing-score">MVP<br /><small>em construção</small></span>
      </div>
      <div className="check-in-grid">{loading && <p>Carregando hist�rico...</p>}{error && <p role="alert">{error}</p>}
        <label>Horas de sono<input type="number" min="0" max="24" value={sleep} onChange={(event) => setSleep(event.target.value)} /></label>
        <label>Energia<select value={energy} onChange={(event) => setEnergy(event.target.value)}><option>Baixa</option><option>Regular</option><option>Boa</option><option>Excelente</option></select></label>
        <button className={`check-in-action${focus ? " is-complete" : ""}`} type="button" onClick={() => setFocus((value) => !value)}>{focus ? "✓ Foco registrado" : "Registrar 25 min de foco"}</button>
        <button className="check-in-action" type="button" onClick={() => void saveCheckIn()} disabled={saving}>{saving ? "Salvando..." : "Salvar check-in"}</button>
      </div>
      <div className="wellbeing-preferences">
        <label className="toggle-label"><input type="checkbox" checked={notifications} onChange={(event) => { setNotifications(event.target.checked); localStorage.setItem("elevare-notifications", String(event.target.checked)); }} /> Receber lembretes semanais (opcional)</label>
        <span>Você pode mudar esta preferência quando quiser.</span>
      </div>
      {error && <p className="form-feedback form-feedback-error" role="alert">{error}</p>}
      <div className="assistant-layout">
        <div className="assistant-chat">
          <div className="chat-header"><span className="online-dot" /> Assistente de evolução <small>orientação geral</small></div>
          <div className="chat-messages" aria-live="polite" aria-busy={saving}>{messages.map((message, index) => <p className={`chat-message chat-message-${message.role}`} key={`${message.role}-${index}`}><span className="sr-only">{message.role === "assistant" ? "Assistente: " : "Você: "}</span>{message.text}</p>)}</div>
          <form className="chat-form" onSubmit={sendMessage}><input value={input} onChange={(event) => setInput(event.target.value)} placeholder="O que está acontecendo hoje?" aria-label="Mensagem para o assistente" maxLength={1000} disabled={saving} /><button className="primary-link" type="submit" disabled={saving || !input.trim()}>{saving ? "Enviando..." : "Enviar"} <span aria-hidden="true">→</span></button></form>
        </div>
        <aside className="next-step-card"><span className="card-label">PRÓXIMO PASSO</span><h4>Escolha uma ação pequena</h4><p>O acompanhamento combina sono, energia, foco e seus objetivos para orientar a próxima conversa.</p><span className="privacy-hint">Seus registros são privados por padrão.</span></aside>
      </div>
    </section>
  );
}

export default WellbeingPanel;


