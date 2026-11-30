import { useEffect, useState } from "react";
import { wellbeingCheckInSchema, type WellbeingCheckIn } from "@platform/shared";

function PersonalDashboard() {
  const [checkIns, setCheckIns] = useState<WellbeingCheckIn[]>([]);
  useEffect(() => { fetch("/api/v1/my/wellbeing/check-ins", { credentials: "include" }).then((response) => response.json()).then((body: unknown) => { if (typeof body === "object" && body !== null && "checkIns" in body && Array.isArray(body.checkIns)) setCheckIns(body.checkIns.map((item) => wellbeingCheckInSchema.parse(item))); }).catch(() => undefined); }, []);
  const recent = checkIns.slice(0, 7);
  const focusMinutes = recent.reduce((sum, item) => sum + item.focusMinutes, 0);
  const energyScore = { Baixa: 25, Regular: 50, Boa: 75, Excelente: 100 };
  const average = (values: number[]) => values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : 0;
  const sleepValues = recent.flatMap((item) => item.sleepHours === null ? [] : [item.sleepHours]);
  const energyValues = recent.flatMap((item) => item.energy && item.energy in energyScore ? [energyScore[item.energy as keyof typeof energyScore]] : []);
  const balance = recent.length ? Math.min(100, Math.round((average(sleepValues) / 8) * 50 + average(energyValues) * 0.5)) : 0;
  const chart = [...recent].reverse().map((item, index) => ({ label: new Date(item.createdAt).toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""), value: Math.max(10, Math.min(100, Math.round((item.sleepHours ?? 0) / 8 * 50 + (energyScore[item.energy as keyof typeof energyScore] ?? 0) * .5))), key: `${item.createdAt}-${index}` }));
  const averageSleep = average(sleepValues);
  const averageFocus = recent.length ? Math.round(focusMinutes / recent.length) : 0;
  const summary = recent.length
    ? `Nos últimos ${recent.length} registros, você dormiu em média ${averageSleep.toFixed(1)}h e registrou ${averageFocus} min de foco por dia.`
    : "Registre seu primeiro check-in para receber um resumo semanal pessoal.";
  return (
    <section className="personal-dashboard" aria-labelledby="dashboard-title">
      <div className="dashboard-heading"><div><p className="eyebrow">VISÃO GERAL</p><h3 id="dashboard-title">Seu painel de evolução</h3><p>Uma leitura baseada nos seus últimos registros, sem transformar hábitos em diagnóstico.</p></div><span className="dashboard-period">{recent.length ? `Últimos ${recent.length} registros` : "Aguardando dados"}</span></div>
      <div className="weekly-summary" role="status"><span className="card-label">RESUMO DA SEMANA</span><p>{summary}</p><small>Use este resumo como ponto de conversa, não como diagnóstico.</small></div>
      <div className="dashboard-metrics">
        <article className="metric-card"><span className="metric-icon">✦</span><span className="metric-label">Equilíbrio médio</span><strong>{balance}<span>/100</span></strong><small>{recent.length ? "calculado pelos check-ins" : "salve seu primeiro check-in"}</small></article>
                <article className="metric-card"><span className="metric-icon">◷</span><span className="metric-label">Foco registrado</span><strong>{Math.floor(focusMinutes / 60)}h {focusMinutes % 60}</strong><small>nos registros carregados</small></article>
                <article className="metric-card"><span className="metric-icon">↗</span><span className="metric-label">Check-ins</span><strong>{checkIns.length}</strong><small>registros totais</small></article>
                <article className="metric-card"><span className="metric-icon">◎</span><span className="metric-label">Energia média</span><strong>{energyValues.length ? `${average(energyValues)}/100` : "—"}</strong><small>escala de autorrelato</small></article>
      </div>
      <div className="dashboard-grid">
        <article className="dashboard-card dashboard-chart-card"><div className="dashboard-card-heading"><div><span className="card-label">RITMO DA SEMANA</span><h4>Seu equilíbrio diário</h4></div><span className="chart-legend"><i /> equilíbrio</span></div><div className="bar-chart" aria-label="Gráfico calculado a partir dos seus check-ins">{chart.length ? chart.map((day) => <div className="bar-column" key={day.key}><span className="bar-value">{day.value}</span><div className="bar-track"><span style={{ height: `${day.value}%` }} /></div><small>{day.label}</small></div>) : <p className="dashboard-empty">Salve check-ins para visualizar seu ritmo.</p>}</div></article>
        <article className="dashboard-card next-actions-card"><span className="card-label">RECOMENDAÇÕES</span><h4>Próximos passos</h4><ul className="dashboard-actions"><li><span>01</span><div><strong>Registrar seu check-in</strong><small>Leva menos de 1 minuto</small></div></li><li><span>02</span><div><strong>Estudar por 25 minutos</strong><small>Continue sua trilha atual</small></div></li><li><span>03</span><div><strong>Conversar com o assistente</strong><small>Conte como foi seu dia</small></div></li></ul></article>
      </div>
      <p className="dashboard-disclaimer">Indicadores demonstrativos do MVP. Eles não são diagnóstico, nota de saúde ou medida do seu valor pessoal.</p>
    </section>
  );
}

export default PersonalDashboard;
