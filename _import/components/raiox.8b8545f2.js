// Peças comuns às páginas do piloto: cores, categorias, formatação de números e datas, e as contas de desempenho.
// As cores vêm de automacao/gerador_site/identidade.py (identidade visual v3); se lá mudar, mudar aqui.

export const COR = {
  contraste: "#0B7FAE", // azul: categoria Geral e navegação
  alerta: "#D9472B", // vermelho: falta, ausência
  violeta: "#6E4FD8", // adulto
  rosa: "#C0407F", // sub-20
  ambar: "#B7791F", // sub-17
  fundo: "#F4F6F8",
  texto: "#0F1A24",
  textoSecundario: "#33424F",
  apoio: "#56677A",
  linha: "#D6DDE3"
};

// Categorias da página do clube, na ordem do site. `competicoes`: as da categoria, na ordem (a de base descontinuada
// por último); `nota`: a competição que antecedeu a da categoria.
export const CATEGORIAS = [
  {chave: "geral", titulo: "Geral", cor: COR.contraste},
  {chave: "adulto", titulo: "Adulto", cor: COR.violeta, competicoes: ["Brasileiro A1", "Brasileiro A2", "Brasileiro A3"]},
  {chave: "sub20", titulo: "Sub-20", cor: COR.rosa, competicoes: ["Brasileiro Sub-20", "Brasileiro Sub-18"],
    nota: "inclui a Sub-18, de 2019 a 2021"},
  {chave: "sub17", titulo: "Sub-17", cor: COR.ambar, competicoes: ["Brasileiro Sub-17", "Brasileiro Sub-16"],
    nota: "inclui a Sub-16, de 2019 a 2021"}
];
export const CATEGORIA = Object.fromEntries(CATEGORIAS.map((c) => [c.chave, c]));

// Ordem das competições em tabelas e listas: A1, A2, A3, Sub-20, Sub-18, Sub-17, Sub-16.
export const ORDEM_DAS_COMPETICOES = CATEGORIAS.flatMap((c) => c.competicoes ?? []);
export const ordemDaCompeticao = (nome) => ORDEM_DAS_COMPETICOES.indexOf(nome);

// Eixo Y da trajetória, da melhor campanha para a pior (analise_clube.CATEGORIAS_DE_CAMPANHA).
export const FASES = ["Campeão", "Vice-campeão", "Mata-mata", "Primeira fase", "Em disputa"];

// Ponto da trajetória (gera_site.estilo_da_competicao): divisões do adulto em escala de opacidade; base
// descontinuada (Sub-18, Sub-16) em bola vazia, só o contorno.
const OPACIDADE_DA_DIVISAO = {"Brasileiro A2": 0.65, "Brasileiro A3": 0.3};
const BASE_DESCONTINUADA = new Set(["Brasileiro Sub-18", "Brasileiro Sub-16"]);

export function comOpacidade(hex, opacidade) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${opacidade})`;
}

export function estiloDaCompeticao(competicao, categoria) {
  const cor = CATEGORIA[categoria].cor;
  if (BASE_DESCONTINUADA.has(competicao)) return {preenchimento: COR.fundo, contorno: cor};
  const opacidade = OPACIDADE_DA_DIVISAO[competicao];
  const preenchimento = opacidade ? comOpacidade(cor, opacidade) : cor;
  return {preenchimento, contorno: preenchimento};
}

// ------------------------------------------------------------------ formatação

export const milhar = (n) => n.toLocaleString("pt-BR");

// (5, 1357) -> "<1%": não esconde a falta atrás de um 0%; total zero -> "–"
export function porcentagem(parte, total) {
  if (!total) return "–";
  const valor = (parte / total) * 100;
  if (valor > 0 && valor < 1) return "<1%";
  return `${Math.round(valor)}%`;
}

// "2025-03-23" -> "23/03/2025"
export const dataBR = (iso) => iso.split("-").reverse().join("/");

const DIAS = {domingo: "domingo", segunda: "segunda", terca: "terça", quarta: "quarta", quinta: "quinta",
  sexta: "sexta", sabado: "sábado"};
export const diaDaSemana = (dia) => DIAS[dia] ?? dia;

// Busca sem acento e sem maiúsculas: "são" acha "Sao Paulo".
export const normaliza = (texto) => texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

// ------------------------------------------------------------------ desempenho

// Jogo cancelado não conta; o W.O. conta como resultado (analise_competicao._disputado).
export const disputado = (jogo) => jogo.particularidade !== "cancelado";

// Jogos, vitórias, empates, derrotas e gols nos jogos dados (vistos pelo clube: resultado, gols_pro, gols_contra).
export function desempenho(jogos) {
  const linha = {jogos: 0, vitorias: 0, empates: 0, derrotas: 0, gols_pro: 0, gols_contra: 0};
  for (const j of jogos.filter(disputado)) {
    linha.jogos += 1;
    linha.gols_pro += j.gols_pro;
    linha.gols_contra += j.gols_contra;
    if (j.resultado === "V") linha.vitorias += 1;
    else if (j.resultado === "E") linha.empates += 1;
    else if (j.resultado === "D") linha.derrotas += 1;
  }
  return linha;
}
