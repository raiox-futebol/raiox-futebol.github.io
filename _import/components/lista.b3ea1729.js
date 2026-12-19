// Página de lista (estádios, jogadoras, comissão técnica e árbitras): dados gerais (gráficos e ranking) e a lista
// completa, por grupo. Os dados vêm de src/data/listas.zip.py.
//
// `l`: o contexto da lista (gera_site.contexto_de_*): titulo, distribuicoes ([título, texto, gráfico]), ranking,
// nota_do_ranking, titulo_da_lista, nota_da_lista, grupos ({rótulo: [{nome, sub, link}]}), prefixo e cartoes
// (null: nomes em colunas, recolhidos por grupo; "estadio": cartões com o ícone de estádio).
// `m`: as peças de pecas.js; `largura`: a largura da página (a variável `width` do Framework), para os gráficos.
import {html} from "../../_npm/htl@1.0.0/11521f02.js";
import {grafico} from "./graficos.05c24154.js";
import {milhar} from "./formato.8289f1f3.js";
import {iconeEstadio} from "./pecas.96a8d53e.js";

export function paginaDeLista(l, m, largura) {
  const grupos = Object.entries(l.grupos);
  const nomeComLink = (item) => (item.link ? html`<a href=${item.link}>${item.nome}</a>` : item.nome);

  // um grupo da lista completa: recolhido (pessoas) ou em cartões (estádios)
  const grupo = ([rotulo, itens], i) => {
    const id = `${l.prefixo}-${i + 1}`;
    const titulo = html`<h3 class="titulo-de-bloco">${rotulo} <span class="sub">${milhar(itens.length)}</span></h3>`;
    if (!l.cartoes) {
      return html`<details class="edicao-jogos grupo-recolhido" id=${id}>
        <summary>${titulo}</summary>
        <ul class="lista-de-nomes">${itens.map((item) => html`<li>${nomeComLink(item)}${item.sub ? html` <span class="sub">${item.sub}</span>` : ""}</li>`)}</ul>
      </details>`;
    }
    return html`<section id=${id}>
      ${titulo}
      <ul class="grade-de-clubes">${itens.map((item) => {
        const conteudo = html.fragment`${l.cartoes === "estadio" ? iconeEstadio(40) : ""}
          <span>
            <strong>${item.nome}</strong>
            ${item.sub ? html`<span class="sub">${item.sub}</span>` : ""}
          </span>`;
        return html`<li>${item.link ? html`<a href=${item.link}>${conteudo}</a>` : html`<div class="cartao-sem-link">${conteudo}</div>`}</li>`;
      })}</ul>
    </section>`;
  };

  const pagina = html`<div class="categoria-geral">
<nav class="sumario" aria-label="Nesta página">
  <a href="#dados-gerais">Dados gerais</a>
  <a href="#lista">Lista completa</a>
</nav>

${m.secaoIncompletude()}

<section id="dados-gerais">
  <h2 class="titulo-de-secao">Dados gerais</h2>
  <div>${l.distribuicoes.map(([titulo, texto, especificacao], i) => html`<div id=${`distribuicao-${i + 1}`}>
    <h3>${titulo}</h3>
    <p>${texto}</p>
    ${grafico(especificacao, {descricao: `Barras: ${texto}`, largura})}
  </div>`)}</div>
  ${l.ranking ? html.fragment`<h3>Ranking</h3>
  ${l.nota_do_ranking ? html`<p class="nota">${l.nota_do_ranking}</p>` : ""}
  ${m.tabelaRanking(l.ranking)}` : ""}
</section>

<section id="lista">
  <h2 class="titulo-de-secao">Lista completa</h2>
  ${l.nota_da_lista ? html`<p class="nota">${l.nota_da_lista}</p>` : ""}
  <nav class="sumario" aria-label=${l.titulo_da_lista}>${grupos.map(([rotulo], i) => html`<a href=${`#${l.prefixo}-${i + 1}`}>${rotulo}</a>`)}</nav>
  ${grupos.map(grupo)}
</section>
</div>`;

  // listas de pessoas: o link da navegação pelos grupos (#letra-1, #posto-2...) abre o grupo recolhido
  if (!l.cartoes) {
    const abreGrupo = () => {
      const alvo = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (alvo && alvo.tagName === "DETAILS") alvo.open = true;
    };
    addEventListener("hashchange", abreGrupo);
    // depois de a página entrar no documento
    requestAnimationFrame(abreGrupo);
  }
  return pagina;
}
