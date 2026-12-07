// src/pages/jornada/visita.tsx
// Visita ao Palácio: o áudio diário e gratuito depois da Primeira Jornada.
// aviso → nota antes (0 a 10) + o Palácio do Dia 7 → áudio → nota depois e
// "o que acrescentei" / "o que guardei" → registro. Fica em user_metadata.jornada.visitas.

import { useState } from 'react';
import Link from 'next/link';
import { Archive, Castle, Headphones, ShieldCheck, Sparkles } from 'lucide-react';
import JornadaShell from '../../components/jornada/JornadaShell';
import FormCard from '../../components/ui/FormCard';
import { PalacioCard, Scale } from '../../components/jornada/SessaoParts';
import useJornada from '../../hooks/useJornada';
import { VISITA, VisitaLog, today, visitaAberta } from '../../lib/jornada';

type Step = 'aviso' | 'antes' | 'ouvir' | 'depois' | 'fim';

const formatData = (d: string) => d.split('-').reverse().slice(0, 2).join('/');

export default function VisitaPalacio() {
  const { jornada, update } = useJornada();
  const [step, setStep] = useState<Step>('aviso');
  const [ok, setOk] = useState(false);
  const [antes, setAntes] = useState<number | null>(null);
  const [depois, setDepois] = useState<number | null>(null);
  const [acrescentei, setAcrescentei] = useState('');
  const [guardei, setGuardei] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const aberta = jornada ? visitaAberta(jornada) : false;
  const visitas = jornada?.visitas ?? [];
  const recentes = visitas.filter((v) => v.depois !== null && (v.acrescentei || v.guardei)).slice(-5).reverse();
  const blocked = !jornada ? null : !aberta ? 'A Visita ao Palácio se abre depois do Dia 7 da Primeira Jornada.' : !VISITA.audio ? 'O áudio da Visita ainda está sendo gravado. Em breve ele chega aqui.' : null;

  const start = async () => {
    if (antes === null || !jornada) return;
    setSaving(true);
    setError(null);
    const okSave = await update({ visitas: [...visitas, { data: today(), antes, depois: null }].slice(-30) });
    setSaving(false);
    if (!okSave) return setError('Não foi possível salvar agora. Tente de novo.');
    setStep('ouvir');
  };

  const save = async () => {
    if (antes === null || depois === null || !jornada) return;
    setSaving(true);
    setError(null);
    const logs: VisitaLog[] = [...(jornada.visitas ?? [])];
    const nova: VisitaLog = { data: today(), antes, depois, acrescentei: acrescentei.trim() || undefined, guardei: guardei.trim() || undefined };
    const i = logs.map((l) => l.depois === null).lastIndexOf(true);
    if (i >= 0) logs[i] = { ...logs[i], ...nova, data: logs[i].data };
    else logs.push(nova);
    const okSave = await update({ visitas: logs.slice(-30) });
    setSaving(false);
    if (!okSave) return setError('Não foi possível salvar agora. Tente de novo.');
    setStep('fim');
  };

  const feitas = visitas.filter((v) => v.depois !== null).length;

  return (
    <JornadaShell back="/voo" backLabel="Voltar à Primeira Jornada" eyebrow={`Depois da Primeira Jornada · ${VISITA.minutos} minutos`} title={VISITA.titulo} intro={VISITA.resumo}>
      <FormCard>
        {!jornada ? (
          <p className="m-0 text-gray-700">Carregando...</p>
        ) : blocked ? (
          <div className="flex flex-col gap-4">
            <p className="m-0 text-[15px] text-gray-800">{blocked}</p>
            {aberta && <p className="m-0 text-sm text-gray-600">Até lá, você pode ouvir de novo a sessão do Dia 7.</p>}
            <Link href={aberta ? '/jornada/sessao/7' : '/voo'} className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-lg bg-purple-600 text-white font-semibold hover:bg-purple-700 w-fit">
              {aberta ? 'Ouvir o Dia 7' : 'Voltar'}
            </Link>
          </div>
        ) : (
          <>
            {step === 'aviso' && (
              <div className="flex flex-col gap-5">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-7 h-7 text-purple-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="flex flex-col gap-2">
                    <h2 className="m-0 text-xl font-bold text-gray-900">Antes de começar</h2>
                    <p className="m-0 text-sm leading-relaxed text-gray-700">
                      Ouça <strong>sentado ou recostado</strong>, num lugar tranquilo, de preferência com fone de ouvido. <strong>Nunca ouça dirigindo ou operando
                      máquinas.</strong> Você fica consciente o tempo todo e pode abrir os olhos quando quiser.
                    </p>
                    <p className="m-0 text-sm leading-relaxed text-gray-700">
                      Não é indicada sem acompanhamento profissional para quem tem epilepsia, psicose, transtorno dissociativo ou está passando por uma crise
                      emocional forte. É uma prática de autoconhecimento e relaxamento, não um tratamento.
                    </p>
                  </div>
                </div>
                <label className="flex items-start gap-3 p-4 rounded-xl border border-purple-200 bg-purple-50 cursor-pointer">
                  <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} className="mt-0.5 w-5 h-5 accent-purple-600" />
                  <span className="text-sm text-gray-900">Li e entendi. Estou num lugar seguro para relaxar.</span>
                </label>
                <button type="button" disabled={!ok} onClick={() => setStep('antes')} className="min-h-[48px] rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-700 disabled:opacity-40">
                  Continuar
                </button>
              </div>
            )}

            {step === 'antes' && (
              <div className="flex flex-col gap-5">
                <h2 className="m-0 text-xl font-bold text-gray-900">Como você está agora?</h2>
                <p className="m-0 text-sm text-gray-700">De 0 a 10, quão relaxado(a) você se sente neste momento? A primeira resposta é a melhor.</p>
                <Scale value={antes} onChange={setAntes} low="muito tenso" high="totalmente relaxado" />
                {jornada.palacio && <PalacioCard nota={jornada.palacio} titulo="Lembre o seu Palácio antes de entrar" />}
                {recentes.length > 0 && (
                  <div className="flex flex-col gap-2 rounded-xl border border-gray-200 p-4">
                    <h3 className="m-0 text-sm font-bold text-gray-900">O que você já criou e guardou</h3>
                    <ul className="m-0 p-0 list-none flex flex-col gap-1.5">
                      {recentes.map((v, k) => (
                        <li key={`${v.data}-${k}`} className="text-sm text-gray-800">
                          <span className="text-gray-500">{formatData(v.data)}:</span> {[v.acrescentei, v.guardei && `guardei ${v.guardei}`].filter(Boolean).join(' · ')}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {error && <p className="m-0 text-sm text-rose-700">{error}</p>}
                <button type="button" disabled={antes === null || saving} onClick={start} className="min-h-[48px] rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-700 disabled:opacity-40">
                  Ir para a visita
                </button>
              </div>
            )}

            {step === 'ouvir' && (
              <div className="flex flex-col gap-5">
                <div className="flex items-center gap-3">
                  <Headphones className="w-7 h-7 text-purple-600" aria-hidden="true" />
                  <h2 className="m-0 text-xl font-bold text-gray-900">Aperte o play e feche os olhos</h2>
                </div>
                <audio controls preload="auto" src={VISITA.audio ?? undefined} onEnded={() => setStep('depois')} className="w-full">
                  Seu navegador não toca áudio.
                </audio>
                <ul className="m-0 pl-5 list-disc text-sm text-gray-700 flex flex-col gap-1">
                  <li>Deixe o volume confortável, nem alto nem baixo.</li>
                  <li>Coloque o celular no modo silencioso.</li>
                  <li>Se for dormir depois da visita, tudo bem: ela já fica marcada.</li>
                </ul>
                <button type="button" onClick={() => setStep('depois')} className="text-sm font-semibold text-purple-700 w-fit min-h-[40px]">
                  Já terminei a visita
                </button>
              </div>
            )}

            {step === 'depois' && (
              <div className="flex flex-col gap-5">
                <h2 className="m-0 text-xl font-bold text-gray-900">Bem-vindo de volta, navegante</h2>
                <p className="m-0 text-sm text-gray-700">E agora, de 0 a 10, quão relaxado(a) você se sente?</p>
                <Scale value={depois} onChange={setDepois} low="muito tenso" high="totalmente relaxado" />
                <div className="flex flex-col gap-4 rounded-xl border border-indigo-200 bg-indigo-50 p-4">
                  <p className="m-0 text-sm text-gray-700">Anote enquanto está fresco. Poucas palavras bastam: na próxima visita, você lê isto antes de entrar.</p>
                  <label className="flex flex-col gap-1">
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-gray-800">
                      <Castle className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                      O que acrescentei ao Palácio hoje
                    </span>
                    <input
                      value={acrescentei}
                      onChange={(e) => setAcrescentei(e.target.value.slice(0, 200))}
                      placeholder="Ex.: um jardim interno com uma fonte, ao lado do salão"
                      className="min-h-[44px] rounded-lg border border-gray-300 bg-white px-3 text-[15px] text-gray-900 focus:border-indigo-500 focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-gray-800">
                      <Archive className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                      O que guardei na sala de guardar, e onde
                    </span>
                    <input
                      value={guardei}
                      onChange={(e) => setGuardei(e.target.value.slice(0, 200))}
                      placeholder="Ex.: uma ideia para o trabalho, na gaveta de cima"
                      className="min-h-[44px] rounded-lg border border-gray-300 bg-white px-3 text-[15px] text-gray-900 focus:border-indigo-500 focus:outline-none"
                    />
                  </label>
                </div>
                {error && <p className="m-0 text-sm text-rose-700">{error}</p>}
                <button type="button" disabled={depois === null || saving} onClick={save} className="min-h-[48px] rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-700 disabled:opacity-40">
                  {saving ? 'Salvando…' : 'Registrar no Diário de Bordo'}
                </button>
              </div>
            )}

            {step === 'fim' && antes !== null && depois !== null && (
              <div className="flex flex-col gap-5">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-7 h-7 text-amber-500" aria-hidden="true" />
                  <h2 className="m-0 text-xl font-bold text-gray-900">Visita registrada</h2>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-center rounded-xl bg-gray-100 px-5 py-3">
                    <span className="text-xs text-gray-500">Antes</span>
                    <span className="text-3xl font-bold text-gray-700">{antes}</span>
                  </div>
                  <span className="text-2xl text-gray-400">→</span>
                  <div className="flex flex-col items-center rounded-xl bg-purple-100 px-5 py-3">
                    <span className="text-xs text-purple-700">Depois</span>
                    <span className="text-3xl font-bold text-purple-700">{depois}</span>
                  </div>
                </div>
                <p className="m-0 text-sm text-gray-700">
                  {feitas === 1 ? 'Esta foi a sua primeira visita.' : `Você já visitou o seu Palácio ${feitas} vezes.`} Ele cresce a cada volta. Até amanhã, navegante.
                </p>
                <Link href="/voo" className="min-h-[48px] rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-700 flex items-center justify-center">
                  Voltar à Primeira Jornada
                </Link>
              </div>
            )}
          </>
        )}
      </FormCard>
      <p className="m-0 text-xs text-purple-200">Voz gerada por inteligência artificial (Google Gemini). Roteiro NeoSapiens. As suas notas ficam guardadas só na sua conta.</p>
    </JornadaShell>
  );
}
