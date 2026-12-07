// src/lib/jornada.ts
// A Primeira Jornada: o que a pessoa já leu, o compromisso assinado e as renovações
// diárias. Fica em user_metadata.jornada, como os termos e o Santuário.

export const JORNADA_VERSION = '2026-11-11';

export interface JornadaMeta {
  saber?: { em: string; version: string };
  compromisso?: { texto: string; em: string; version: string };
  renovacoes?: string[]; // datas YYYY-MM-DD (fuso local)
  sessoes?: SessaoLog[];
  /** Como é o Santuário, escrito depois da sessão do Dia 4 */
  santuario?: SantuarioNota;
  /** Como era o Sábio, escrito depois da sessão do Dia 6 */
  sabio?: { texto: string; em: string };
  /** Como é o Palácio Mental, escrito depois da sessão do Dia 7 */
  palacio?: PalacioNota;
  /** Visitas ao Palácio depois da Primeira Jornada (as mais recentes) */
  visitas?: VisitaLog[];
  /** Data em que pediu para ser avisado(a) quando o app chegar */
  listaApp?: string;
}

export interface PalacioNota {
  texto: string; // cores, sons, cheiros do salão
  portas: { perdao: string; cofre: string; sabedoria: string }; // um detalhe de cada porta
  sala: string; // a primeira sala de guardar e o que ficou nela
  em: string; // YYYY-MM-DD
}

/** Uma Visita ao Palácio: as notas antes e depois e o que a pessoa criou e guardou */
export interface VisitaLog {
  data: string; // YYYY-MM-DD (fuso local)
  antes: number;
  depois: number | null;
  acrescentei?: string; // o que acrescentou ao Palácio
  guardei?: string; // o que guardou na sala de guardar
}

/** A Visita ao Palácio: áudio diário e gratuito, aberto a quem terminou a Primeira Jornada */
export const VISITA = {
  titulo: 'Visita ao Palácio',
  resumo: 'Volte ao Santuário, reencontre o Sábio, acrescente uma coisa ao seu Palácio e guarde algo na sua sala de guardar.',
  audio: '/audio/visita-ao-palacio.mp3' as string | null, // null = ainda em gravação
  minutos: 15
};

/** A Visita se abre depois que o Dia 7 foi feito */
export const visitaAberta = (j: JornadaMeta) => (j.sessoes ?? []).some((l) => l.dia === DIA_PALACIO);

/** Dia em que o Palácio começa; só nele o campo se abre */
export const DIA_PALACIO = 7;

/** As três portas apresentadas no Dia 7 */
export const PORTAS: { key: keyof PalacioNota['portas']; nome: string; dica: string }[] = [
  { key: 'perdao', nome: 'A Porta do Perdão', dica: 'Ex.: alta, de madeira escura, com uma argola de ferro' },
  { key: 'cofre', nome: 'O Cofre das tristezas e angústias', dica: 'Ex.: de bronze, embutido na parede, com roda de segredo' },
  { key: 'sabedoria', nome: 'O Portão da Sabedoria', dica: 'Ex.: de pedra antiga, com um símbolo gravado no alto' }
];

export interface SantuarioNota {
  texto: string;
  detalhe: string; // a cor, o som ou o cheiro guardado na volta
  em: string; // YYYY-MM-DD
}

/** Dia em que o Santuário nasce; só nele o campo se abre */
export const DIA_SANTUARIO = 4;

/** Dia em que o Sábio se anuncia; só nele o campo se abre */
export const DIA_SABIO = 6;

export interface SessaoLog {
  dia: number;
  data: string; // YYYY-MM-DD (fuso local)
  antes: number;
  depois: number | null; // null = começou a sessão e não registrou o depois (dormiu, por exemplo)
}

export interface Sessao {
  dia: number;
  titulo: string;
  resumo: string;
  audio: string | null; // null = ainda em gravação
  minutos: number;
}

export const SESSOES: Sessao[] = [
  { dia: 1, titulo: 'O veleiro', resumo: 'Relaxamento profundo no convés de um veleiro ancorado.', audio: '/audio/primeira-jornada-dia-1.mp3', minutos: 15 },
  { dia: 2, titulo: 'Mais fundo', resumo: 'O mesmo veleiro, à noite, um pouco mais fundo e mais depressa.', audio: '/audio/primeira-jornada-dia-2.mp3', minutos: 10 },
  { dia: 3, titulo: 'A chave', resumo: 'O gesto dos dedos ganha um nome: a chave do relaxamento.', audio: '/audio/primeira-jornada-dia-3.mp3', minutos: 9 },
  { dia: 4, titulo: 'O Santuário', resumo: 'O veleiro leva você até o seu lugar seguro.', audio: '/audio/primeira-jornada-dia-4.mp3', minutos: 11 },
  { dia: 5, titulo: 'Chegar mais rápido', resumo: 'A chave e o detalhe levam você direto ao seu Santuário.', audio: '/audio/primeira-jornada-dia-5.mp3', minutos: 8 },
  { dia: 6, titulo: 'Alguém se anuncia', resumo: 'O Sábio se apresenta, conta cem ondas com você e mostra uma porta secreta.', audio: '/audio/primeira-jornada-dia-6.mp3', minutos: 18 },
  { dia: 7, titulo: 'O Palácio', resumo: 'O Sábio mostra o seu Palácio Mental, as três portas e a sua primeira sala de guardar.', audio: '/audio/primeira-jornada-dia-7.mp3', minutos: 21 }
];

export type SessaoStatus = 'feita' | 'aberta' | 'amanha' | 'gravacao' | 'fechada';

/** Dia 1 sempre abre; o dia N abre no dia seguinte ao da sessão N-1. */
export function sessaoStatus(j: JornadaMeta, dia: number, hoje = today()): SessaoStatus {
  const logs = j.sessoes ?? [];
  if (logs.some((l) => l.dia === dia)) return 'feita';
  const s = SESSOES.find((x) => x.dia === dia);
  if (dia > 1) {
    const prev = logs.filter((l) => l.dia === dia - 1).map((l) => l.data).sort()[0];
    if (!prev) return 'fechada';
    if (prev >= hoje) return 'amanha';
  }
  return s?.audio ? 'aberta' : 'gravacao';
}

export const COMPROMISSO_FRASES = [
  'Durante os próximos sete dias, eu me comprometo a praticar, integralmente, o rumo que escolhi na minha Carta ao Navegante.',
  'Eu me comprometo a fazer uma sessão guiada por dia, num lugar tranquilo, e nunca enquanto dirijo ou opero máquinas.',
  'Eu me comprometo a registrar, todos os dias, o que fiz e como me senti no meu Diário de Bordo.',
  'Eu sei que a Primeira Jornada é uma forma de autoconhecimento, não um tratamento, e que posso pausar quando precisar.',
  'Eu sei que nada nem ninguém me define, e que é o meu propósito que me guia.'
];

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const jornadaFrom = (meta: any): JornadaMeta => (meta && typeof meta.jornada === 'object' && meta.jornada ? meta.jornada : {});

/** "eu concordo", sem diferença de maiúsculas, acentos, espaços ou pontuação */
export const isAgreement = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z ]/g, '')
    .replace(/\s+/g, ' ')
    .trim() === 'eu concordo';

export const renewedToday = (j: JornadaMeta) => Boolean(j.renovacoes?.includes(today()));
