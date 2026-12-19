// Gráficos do site com o Observable Plot. Cada gráfico chega pronto do Python como uma descrição
// ({tipo, dados, opções}, gerador_site/graficos.py), e `grafico` escolhe a função de desenho pelo tipo:
// barras horizontais e verticais, mapa de dia e hora, rosca e trajetória.
import * as Plot from "../../_npm/@observablehq/plot@0.6.19/2e9f152c.js";
import * as d3 from "../../_npm/d3@7.9.2/172963d6.js";
import {html, svg} from "../../_npm/htl@1.0.0/11521f02.js";
import {milhar} from "./formato.8289f1f3.js";

// Cores e fontes dos gráficos: as da superfície laudo (gerador_site/identidade.py) e as fontes do site.
const TEXTO = "#0F1A24";
const TEXTO_SECUNDARIO = "#33424F";
const APOIO = "#56677A";
const FUNDO = "#F4F6F8";
const VAZIO = "#E1E7EC";
const ESTILO = {fontFamily: "'IBM Plex Sans', system-ui, sans-serif", fontSize: "13px", color: TEXTO_SECUNDARIO,
  background: "transparent", overflow: "visible"};
const FONTE_MONO = "'IBM Plex Mono', ui-monospace, monospace";

// Largura aproximada de um rótulo em px (13px na fonte do site), para a margem do eixo.
const larguraDoTexto = (texto) => Math.max(...String(texto).split("\n").map((linha) => linha.length)) * 7.2;

// Gráfico no ponto do texto, dentro de <figure class="grafico">. `descricao`: texto alternativo (leitores de tela);
// `legenda`: texto embaixo do gráfico; `classe`: classe extra da figura (ex.: "grafico-largo"); `largura`: a da
// página (a variável `width` do Framework), para o gráfico ocupar a largura do texto. As cores já vêm prontas nos dados
// (escala de cor "identity").
// `anoDestacado` (trajetória): o ano escolhido no seletor da página do clube, com uma faixa cinza por trás.
export function grafico(d, {descricao = "", legenda = null, classe = "", largura = 640, anoDestacado = null} = {}) {
  const desenho = DESENHOS[d.tipo](d, largura, {anoDestacado});
  const figura = html`<figure class="grafico ${classe}">
    <div class="grafico-area" role="img" aria-label=${descricao}>${desenho}</div>
    ${legenda ? html`<figcaption>${legenda}</figcaption>` : ""}
  </figure>`;
  return figura;
}

// Barras horizontais do maior para o menor, com o número na ponta; as categorias em destaque, em alerta.
function barrasHorizontais(d, largura) {
  const rotulos = d.linhas.map((l) => l.rotulo);
  const margem = Math.max(...rotulos.map(larguraDoTexto)) + 12;
  return Plot.plot({
    width: largura,
    height: 22 * d.linhas.length,
    marginLeft: margem,
    marginRight: 40,
    marginTop: 0,
    marginBottom: 0,
    style: ESTILO,
    x: {axis: null},
    y: {domain: rotulos, label: null, tickSize: 0, padding: 0.1},
    color: {type: "identity"},
    marks: [
      Plot.barX(d.linhas, {y: "rotulo", x: "valor", fill: (l) => (l.destaque ? d.cor_destaque : d.cor), rx2: 2,
        title: (l) => `${d.titulo_categoria}: ${l.rotulo}\n${d.titulo_valor}: ${milhar(l.valor)}`}),
      Plot.text(d.linhas, {y: "rotulo", x: "valor", text: (l) => String(l.valor), textAnchor: "start", dx: 4,
        fill: TEXTO, fontSize: 12})
    ]
  });
}

// Barras verticais com o número no topo; rótulos longos em duas linhas (o \n vem do Python).
function barrasVerticais(d, largura) {
  const eixo = Object.fromEntries(d.linhas.map((l) => [l.rotulo, l.eixo]));
  const duasLinhas = d.linhas.some((l) => l.eixo.includes("\n"));
  return Plot.plot({
    width: largura,
    height: 200 + (duasLinhas ? 36 : 22),
    marginTop: 18,
    marginBottom: duasLinhas ? 36 : 22,
    marginLeft: 0,
    marginRight: 0,
    style: ESTILO,
    x: {domain: d.linhas.map((l) => l.rotulo), label: null, tickSize: 0, tickFormat: (r) => eixo[r], padding: 0.1},
    y: {axis: null},
    marks: [
      Plot.barY(d.linhas, {x: "rotulo", y: "valor", fill: d.cor, ry1: 2,
        title: (l) => `${d.titulo_categoria}: ${l.rotulo}\n${d.titulo_valor}: ${milhar(l.valor)}`}),
      Plot.text(d.linhas, {x: "rotulo", y: "valor", text: (l) => String(l.valor), dy: -8, fill: TEXTO, fontSize: 12})
    ]
  });
}

// Mapa de calor: jogos por dia da semana × faixa de hora, do tom claro da cor até a cor; zero fica na cor de vazio.
// O número fica branco nas células escuras (mais de 55% do máximo).
function mapaDiaHora(d, largura) {
  const maximo = Math.max(...d.grade.map((l) => l.jogos));
  const tom = d3.scaleLinear().domain([Math.min(...d.grade.filter((l) => l.jogos > 0).map((l) => l.jogos)), maximo])
    .range([d.cor_clara, d.cor]).interpolate(d3.interpolateRgb);
  return Plot.plot({
    width: largura,
    height: 26 * d.horas.length + 30,
    marginTop: 30,
    marginLeft: 90,
    marginBottom: 0,
    style: ESTILO,
    x: {domain: d.dias, axis: "top", label: null, tickSize: 0, padding: 0},
    y: {domain: d.horas, label: "FAIXA DE HORÁRIO", labelAnchor: "center", labelArrow: "none", tickSize: 0,
      padding: 0},
    color: {type: "identity"},
    marks: [
      Plot.cell(d.grade, {x: "dia", y: "hora", fill: (l) => (l.jogos > 0 ? tom(l.jogos) : VAZIO), stroke: FUNDO,
        strokeWidth: 2, title: (l) => `Dia: ${l.dia}\nFaixa: ${l.hora}\nJogos: ${l.jogos}`}),
      Plot.text(d.grade.filter((l) => l.jogos > 0), {x: "dia", y: "hora", text: (l) => String(l.jogos), fontSize: 12,
        fill: (l) => (l.jogos > maximo * 0.55 ? "#FFFFFF" : TEXTO)})
    ]
  });
}

// Rosca com as partes na ordem dada (d3.pie: o Plot não tem rosca). Dica: a parte e o número de jogos.
function rosca(d) {
  const lado = d.tamanho;
  const arco = d3.arc().innerRadius(lado * 0.28).outerRadius(lado * 0.47);
  const fatias = d3.pie().sort(null).value((p) => p.jogos)(d.partes);
  return svg`<svg width=${lado} height=${lado} viewBox="${-lado / 2} ${-lado / 2} ${lado} ${lado}">
    ${fatias.map((f) => svg`<path d=${arco(f)} fill=${f.data.cor} stroke=${FUNDO} stroke-width="2">
      <title>${`Situação: ${f.data.parte}\nJogos: ${milhar(f.data.jogos)}`}</title></path>`)}
  </svg>`;
}

// Trajetória do clube: ano × fase alcançada. Com linhas (seção Geral), cada série é ligada por uma linha na cor
// dela; sem linhas, só os pontos. A primeira série fica por cima (os pontos chegam do Python já na ordem de desenho).
function trajetoria(d, largura, {anoDestacado = null} = {}) {
  const margem = Math.max(90, ...d.fases.map(larguraDoTexto)) + 10;
  // largura da faixa do ano destacado: o espaço de um ano no eixo X
  const espacoDoAno = (largura - margem - 20) / d.anos.length;
  const grafico = Plot.plot({
    width: largura,
    height: 34 * d.fases.length + 30,
    marginLeft: margem,
    marginRight: 20,
    marginTop: 10,
    style: ESTILO,
    x: {type: "point", domain: d.anos, label: null, tickSize: 0, padding: 0.5},
    y: {type: "point", domain: d.fases, label: null, tickSize: 0, padding: 0.5},
    color: {type: "identity"},
    marks: [
      anoDestacado != null ? Plot.ruleX([anoDestacado], {stroke: "#e8e8e8", strokeWidth: espacoDoAno * 0.8}) : null,
      d.com_linhas ? Plot.line(d.pontos, {x: "ano", y: "fase", z: "serie", stroke: (p) => d.cores[p.serie],
        strokeWidth: 2, sort: (p) => p.ano}) : null,
      // fundo da cor da página por trás de cada ponto: a linha não aparece através dos pontos translúcidos
      Plot.dot(d.pontos, {x: "ano", y: "fase", r: 6.2, fill: FUNDO, stroke: FUNDO}),
      Plot.dot(d.pontos, {x: "ano", y: "fase", r: 6.2, fill: "preenchimento", stroke: "contorno", strokeWidth: 2,
        title: "dica"})
    ]
  });
  const legenda = html`<div class="legenda">${d.legenda.map((l) => d.com_linhas
    ? html`<span><i style="background: ${l.cor}; border-radius: 2px; height: 3px; width: 18px; vertical-align: 3px"></i>${l.serie}</span>`
    : html`<span><i style="background: ${l.preenchimento}; border-color: ${l.contorno}"></i>${l.serie}</span>`)}</div>`;
  return html`<div>${grafico}${legenda}</div>`;
}

const DESENHOS = {
  barras_horizontais: barrasHorizontais,
  barras_verticais: barrasVerticais,
  mapa_dia_hora: mapaDiaHora,
  rosca,
  trajetoria
};
