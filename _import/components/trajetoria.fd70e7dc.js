// Gráfico da trajetória do clube (Observable Plot): a fase alcançada em cada ano, com as mesmas regras do site
// atual (gera_site.linha_da_trajetoria e graficos.trajetoria).
import * as Plot from "../../_npm/@observablehq/plot@0.6.19/2e9f152c.js";
import {html} from "../../_npm/htl@1.0.0/11521f02.js";
import {CATEGORIA, COR, FASES, estiloDaCompeticao, ordemDaCompeticao} from "./raiox.8b8545f2.js";

// campanhas: as do clube (campanhas.json); anos: o eixo X; categoria: "geral" ou a chave de uma categoria;
// anoDestacado: o ano escolhido no seletor (faixa de fundo), ou null.
export function trajetoria(campanhas, {anos, categoria, anoDestacado = null, largura}) {
  const geral = categoria === "geral";
  const linhas = geral ? campanhas : campanhas.filter((c) => c.categoria === categoria);
  const fases = FASES.filter((f) => f !== "Em disputa" || linhas.some((l) => l.fase === f));

  // Série (uma linha cada): na Geral, a categoria; numa categoria, a competição.
  const serie = (l) => (geral ? l.categoria : l.competicao);
  // Ordem de desenho: o que vem depois fica por cima. Na Geral, adulto por cima da sub-20, e esta por cima da
  // sub-17, para que, na mesma fase no mesmo ano, apareça o ponto da categoria mais alta.
  const ordem = (l) => (geral ? -["adulto", "sub20", "sub17"].indexOf(l.categoria) : -ordemDaCompeticao(l.competicao));
  const dados = [...linhas]
    .sort((a, b) => ordem(a) - ordem(b) || a.ano - b.ano)
    .map((l) => ({...l, ...estiloDaCompeticao(l.competicao, l.categoria), corDaLinha: CATEGORIA[l.categoria].cor}));

  // Dica: todas as edições daquele ponto (ano e fase), uma por linha.
  const noPonto = new Map();
  for (const l of dados) {
    const chave = `${l.ano}|${l.fase}`;
    noPonto.set(chave, [...(noPonto.get(chave) ?? []), `${l.competicao} · ${l.ano} · ${l.texto}`]);
  }

  const corDestaque = CATEGORIA[categoria].cor;
  const grafico = Plot.plot({
    width: largura,
    height: 60 + fases.length * 46,
    marginLeft: 110,
    marginRight: 20,
    style: {fontFamily: "var(--fonte-texto)", fontSize: "13px", color: COR.textoSecundario},
    x: {type: "point", domain: anos, label: null, tickFormat: String, padding: 0.4},
    y: {domain: fases, label: null, padding: 0.6},
    color: {type: "identity"},
    marks: [
      Plot.gridY({stroke: COR.linha, strokeOpacity: 1}),
      anoDestacado && Plot.ruleX([anoDestacado], {stroke: corDestaque, strokeOpacity: 0.12, strokeWidth: 36}),
      Plot.line(dados, {x: "ano", y: "fase", z: serie, stroke: "corDaLinha", strokeWidth: 2, strokeOpacity: 0.8}),
      // fundo da cor da página por trás de cada ponto: a linha não aparece através dos pontos translúcidos
      Plot.dot(dados, {x: "ano", y: "fase", r: 7, fill: COR.fundo}),
      Plot.dot(dados, {x: "ano", y: "fase", r: 7, fill: "preenchimento", stroke: "contorno", strokeWidth: 2}),
      Plot.tip(dados, Plot.pointer({x: "ano", y: "fase", title: (l) => noPonto.get(`${l.ano}|${l.fase}`).join("\n")}))
    ]
  });
  return html`<figure class="grafico">${grafico}${legenda(dados, geral)}</figure>`;
}

// Legenda: na Geral, as categorias (cor da linha); numa categoria, as competições (estilo do ponto).
function legenda(dados, geral) {
  const vistos = new Map();
  for (const l of dados) {
    const chave = geral ? l.categoria : l.competicao;
    if (!vistos.has(chave)) vistos.set(chave, l);
  }
  const itens = [...vistos.values()].sort((a, b) => ordemDaCompeticao(a.competicao) - ordemDaCompeticao(b.competicao));
  return html`<figcaption class="legenda">${itens.map((l) => geral
    ? html`<span><i style="background: ${l.corDaLinha}"></i>${CATEGORIA[l.categoria].titulo}</span>`
    : html`<span><i style="background: ${l.preenchimento}; border-color: ${l.contorno}"></i>${l.competicao}</span>`
  )}</figcaption>`;
}
