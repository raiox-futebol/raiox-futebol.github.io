// Gantt das técnicas no posto (Observable Plot): um gráfico por edição, uma linha por técnica. A barra vai do
// primeiro ao último jogo dela no posto, e cada traço marca um jogo; o vão entre os traços mostra quando outra
// pessoa esteve no posto. O eixo X vai do primeiro ao último jogo do clube na edição.
import * as Plot from "../../_npm/@observablehq/plot@0.6.19/2e9f152c.js";
import {html} from "../../_npm/htl@1.0.0/11521f02.js";
import {COR, comOpacidade, dataBR} from "./raiox.8b8545f2.js";

const UM_DIA = 24 * 60 * 60 * 1000;
const data = (iso) => new Date(`${iso}T12:00:00`);

// tecnicas: as da edição (loader do clube); jogosDaEdicao: os jogos do clube nela (dão o eixo X); cor: a da categoria
export function gantt(tecnicas, jogosDaEdicao, {cor, largura}) {
  const datas = jogosDaEdicao.map((j) => data(j.data));
  const inicio = new Date(Math.min(...datas) - 3 * UM_DIA);
  const fim = new Date(Math.max(...datas) + 3 * UM_DIA);
  const nomes = tecnicas.map((t) => t.nome); // na ordem do primeiro jogo no posto
  const dica = (t) => `${t.nome}\n${t.jogos} ${t.jogos === 1 ? "jogo" : "jogos"} · ${dataBR(t.inicio)} a ${dataBR(t.fim)}\n` +
    `${t.vitorias} V · ${t.empates} E · ${t.derrotas} D · gols ${t.gols_pro} x ${t.gols_contra}`;
  const tracos = tecnicas.flatMap((t) => t.datas.map((d) => ({...t, data: data(d)})));

  return Plot.plot({
    width: largura,
    height: 50 + nomes.length * 42,
    marginLeft: 220,
    marginRight: 70,
    style: {fontFamily: "var(--fonte-texto)", fontSize: "13px", color: COR.textoSecundario},
    // datas em português ("13 de mar."), no lugar do padrão em inglês do Plot
    x: {type: "utc", domain: [inicio, fim], label: null, grid: true,
      tickFormat: (d) => d.toLocaleDateString("pt-BR", {day: "numeric", month: "short", timeZone: "UTC"})},
    y: {domain: nomes, label: null, padding: 0.35},
    color: {type: "identity"},
    marks: [
      // a barra do período no posto (meio dia de folga de cada lado, para o jogo único não sumir)
      Plot.barX(tecnicas, {
        x1: (t) => new Date(data(t.inicio) - UM_DIA / 2), x2: (t) => new Date(+data(t.fim) + UM_DIA / 2),
        y: "nome", fill: comOpacidade(cor, 0.25), rx: 3
      }),
      Plot.tickX(tracos, {x: "data", y: "nome", stroke: cor, strokeWidth: 2}),
      Plot.text(tecnicas, {x: (t) => data(t.fim), y: "nome", text: (t) => `${t.jogos} ${t.jogos === 1 ? "jogo" : "jogos"}`,
        dx: 8, textAnchor: "start", fill: COR.apoio}),
      Plot.tip(tracos, Plot.pointer({x: "data", y: "nome", title: (t) => `${dataBR(t.data.toISOString().slice(0, 10))}\n${dica(t)}`}))
    ]
  });
}

// Bloco de uma edição: o nome da edição em cima e o Gantt embaixo.
export function blocoDeTecnicas(edicao, tecnicas, jogosDaEdicao, opcoes) {
  return html`<figure class="grafico"><figcaption class="titulo-de-grafico">${edicao}</figcaption>${gantt(tecnicas, jogosDaEdicao, opcoes)}</figure>`;
}
