// Peças das páginas do piloto (Confrontos, Gráficos e o seletor do clube): botões de escolha, tabelas de desempenho e documentos.
import {html} from "../../_npm/htl@1.0.0/11521f02.js";
import {COR, desempenho, milhar, porcentagem} from "./raiox.8b8545f2.js";

// ------------------------------------------------------------------ seletor de botões
// Botões de escolha única (categoria, ano). Funciona com view() do Framework: o elemento guarda a escolha em
// .value e avisa a página com o evento "input", e a página refaz o que depende dela.
// opcoes: [{valor, rotulo, cor (opcional), desativado (opcional)}]
export function botoes(opcoes, {valor = opcoes[0]?.valor, classe = "", rotulo = ""} = {}) {
  const grupo = html`<div class="botoes ${classe}" role="radiogroup" aria-label=${rotulo}>`;
  grupo.value = valor;
  for (const opcao of opcoes) {
    const botao = html`<button type="button" role="radio" disabled=${!!opcao.desativado}
      style=${opcao.cor ? `--cor: ${opcao.cor}` : ""}>${opcao.rotulo}</button>`;
    botao.setAttribute("aria-checked", String(opcao.valor === valor));
    botao.onclick = () => {
      grupo.value = opcao.valor;
      for (const outro of grupo.querySelectorAll("button")) outro.setAttribute("aria-checked", String(outro === botao));
      grupo.dispatchEvent(new Event("input", {bubbles: true}));
    };
    grupo.append(botao);
  }
  return grupo;
}

// ------------------------------------------------------------------ incompletude
// Seção de incompletude (gera_site.incompletude_de_sumulas): uma faixa na largura da página, um trecho igual por
// temporada; o vermelho é a proporção de jogos sem súmula. Os números ficam na dica (passar o mouse).
export function incompletude(porAno) {
  return html`<section class="incompletude">
    <div class="incompletude-texto">
      <h2>Incompletude: a falta de súmulas compromete os dados</h2>
      <p>Acesse a aba <span class="inativo" title="A Preservação não faz parte do piloto">Preservação</span> e saiba mais</p>
    </div>
    <ol class="incompletude-anos">${porAno.map((l) => l.nao_publicada
      ? html`<li title="${l.ano}: a CBF não publica nada desta temporada (falta 100%)">
          <span class="incompletude-ano">${l.ano}</span><span class="incompletude-barra" style="--p: 100%"></span></li>`
      : html`<li title="${l.ano}: ${milhar(l.faltam)} de ${milhar(l.jogos)} jogos sem súmula (${porcentagem(l.faltam, l.jogos)})">
          <span class="incompletude-ano">${l.ano}</span><span class="incompletude-barra" style="--p: ${(l.faltam / l.jogos) * 100}%"></span></li>`
    )}</ol>
  </section>`;
}

// ------------------------------------------------------------------ tabelas

// Tabela com rolagem horizontal (a página não estoura em tela estreita).
export const rolavel = (tabela) => html`<div class="tabela-rolavel">${tabela}</div>`;

// Cabeçalho e células de desempenho: J, V, E, D, gols pró e contra, saldo. html.fragment (e não html): com várias
// células, o html do htl as embrulharia num <span>, o que desalinha as colunas da tabela.
export const cabecalhoDeDesempenho = () => html.fragment`<th class="num">J</th><th class="num">V</th><th class="num">E</th>
  <th class="num">D</th><th class="num">GP</th><th class="num">GC</th><th class="num">SG</th>`;

export function colunasDeDesempenho(d) {
  const saldo = d.gols_pro - d.gols_contra;
  return html.fragment`<td class="num">${d.jogos}</td><td class="num">${d.vitorias}</td><td class="num">${d.empates}</td>
    <td class="num">${d.derrotas}</td><td class="num">${d.gols_pro}</td><td class="num">${d.gols_contra}</td>
    <td class="num">${saldo > 0 ? `+${saldo}` : saldo}</td>`;
}

// Números do desempenho em cartões, na cor da categoria.
export function cartoesDeDesempenho(jogos, cor = COR.contraste) {
  const d = desempenho(jogos);
  const itens = [["Jogos", d.jogos], ["Vitórias", d.vitorias], ["Empates", d.empates], ["Derrotas", d.derrotas],
    ["Gols pró", d.gols_pro], ["Gols contra", d.gols_contra]];
  return html`<div class="numeros" style="--cor: ${cor}">${itens.map(([rotulo, valor]) =>
    html`<div class="numero"><strong>${milhar(valor)}</strong><span>${rotulo}</span></div>`)}</div>`;
}

// Documentos do jogo, um por linha, na ordem súmula, boletim, relatório: o nome leva ao link da CBF, seguido de
// "· Indisponível" quando o documento não está no acervo (o link fica, para quem quiser conferir na CBF).
const DOCUMENTOS = [["sumula", "Súmula"], ["boletim", "Boletim"], ["relatorio", "Relatório"]];
export function documentos(docs) {
  return DOCUMENTOS.map(([tipo, rotulo]) => {
    const doc = docs[tipo];
    if (!doc) return html`<div>${rotulo} <span class="alerta">· Indisponível</span></div>`;
    return html`<div><a href=${doc.original}>${rotulo}</a>${doc.disponivel ? "" : html` <span class="alerta">· Indisponível</span>`}</div>`;
  });
}
