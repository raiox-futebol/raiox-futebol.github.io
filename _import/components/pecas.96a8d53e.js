// Peças reaproveitadas entre páginas (tabelas, rankings, totais, incompletude, nomes com link), com as classes de
// CSS de estilo.css.
//
// Uso numa página:
//   const site = FileAttachment("/data/site.json").json();     // dados comuns (src/data/site.json.py)
//   const m = pecas(site, dados.links);                        // dados.links: endereços das pessoas da página
//   display(m.tabelaRanking(dados.ranking));
//
// `pecas` devolve as peças já ligadas aos endereços das páginas (clubes, emissoras, jogadoras, comissão, árbitras):
// os de clubes, emissoras e edições vêm de site.json; os das pessoas, dos dados da página. Sem endereço, o nome
// sai sem link.
import {html} from "../../_npm/htl@1.0.0/11521f02.js";
import {grafico} from "./graficos.05c24154.js";
import {dataBR, decimal, milhar, nomeCurto, plural, porcentagem, proporcao, sigla} from "./formato.8289f1f3.js";

// Várias células de tabela juntas. html.fragment (e não html): com várias raízes, o html do htl as embrulharia num
// <span>, o que desalinha as colunas da tabela.
const celulas = html.fragment;
// Peça com mais de uma raiz (título e tabela, tabela e nota): também html.fragment, sem o <span>.
const varias = html.fragment;
// Nada a mostrar (ex.: incompletude desligada): um fragmento vazio, que display() e ${} não mostram.
const nada = () => document.createDocumentFragment();

// links: {jogadoras: {id: endereço}, comissao: {id: endereço}, oficiais: {id: endereço}} (os da página)
export function pecas(site, links = {}) {
  const TIPOS = Object.entries(site.tipos_de_documento);
  const paginasDeClubes = site.paginas_de_clubes;
  const paginasDeEmissoras = site.paginas_de_emissoras;
  const jogadoras = links.jogadoras ?? {};
  const comissao = links.comissao ?? {};
  const oficiais = links.oficiais ?? {};

  // ------------------------------------------------------------------ nomes com link

  // Nome do clube com link para a página dele (quando existe).
  const clube = (nome) => (nome in paginasDeClubes ? html`<a class="link-clube" href=${paginasDeClubes[nome]}>${nome}</a>` : nome);

  // Nome da emissora com link para a página dela (quando existe).
  const emissora = (nome) => (nome in paginasDeEmissoras ? html`<a href=${paginasDeEmissoras[nome]}>${nome}</a>` : nome);

  // Pessoa com link para a página dela (quando existe): atleta, comissão técnica, arbitragem.
  const jogadora = (id, nome) => (id in jogadoras ? html`<a href=${jogadoras[id]}>${nome}</a>` : nome);
  const profissional = (id, nome) => (id in comissao ? html`<a href=${comissao[id]}>${nome}</a>` : nome);
  const oficial = (id, nome) => (id in oficiais ? html`<a href=${oficiais[id]}>${nome}</a>` : nome);

  // Edição com link para a página dela: "A1 2025". `arquivo`: o endereço da página da edição; sem ele, o endereço
  // vem de site.paginas_de_edicao.
  const linkDaEdicao = (competicao, ano, arquivo = site.paginas_de_edicao[competicao][ano]) =>
    html`<a href=${arquivo}>${sigla(competicao)} ${ano}</a>`;

  // ------------------------------------------------------------------ incompletude e documentos

  // Seção de incompletude (todas as páginas, menos Preservação): jogos sem súmula por temporada
  // (gera_site.incompletude_de_sumulas). Texto fixo, com link para a Preservação; a faixa é dos jogos da página
  // (global, competição ou edição), e os números de cada ano ficam no título (passar o mouse).
  // Só aparece com MOSTRAR_INCOMPLETUDE = True (gera_site.py).
  function secaoIncompletude(incompletude = site.incompletude) {
    if (!site.mostrar_incompletude) return nada();
    return html`<section id="incompletude" class="incompletude">
      <div class="incompletude-texto">
        <h2>Incompletude: a falta de súmulas compromete os dados</h2>
        <p>Acesse a aba <a href="/preservacao/index.html">Preservação</a> e saiba mais</p>
      </div>
      <ol class="incompletude-anos">${incompletude.por_ano.map((l) => l.nao_publicada
        // temporada que a CBF não publica (gera_site.TEMPORADAS_NAO_PUBLICADAS): falta tudo
        ? html`<li title="${l.ano}: a CBF não publica nada desta temporada (falta 100%)">
            <span class="incompletude-ano">${l.ano}</span>
            <span class="incompletude-barra" style="--p: 100%"></span>
          </li>`
        : html`<li title="${l.ano}: ${milhar(l.faltam)} de ${milhar(l.jogos)} jogos sem súmula (${porcentagem(l.faltam, l.jogos)})">
            <span class="incompletude-ano">${l.ano}</span>
            <span class="incompletude-barra" style="--p: ${proporcao(l.faltam, l.jogos)}%"></span>
          </li>`)}</ol>
    </section>`;
  }

  // Uma rosca por tipo de documento, com o percentual e o número de jogos sem o documento.
  // `resumo`: grupo de consultas.resume_ausencias; `graficos`: {tipo: descrição da rosca};
  // `anosSemPublicacao`: anos inteiros que a CBF não publica, somados ao texto.
  function pizzasDeAusencia(resumo, graficos, anosSemPublicacao = []) {
    return html`<div class="trio">${TIPOS.map(([tipo, nome]) => html`<div class="indicador">
      ${grafico(graficos[tipo], {classe: "grafico-pizza",
        descricao: `${nome}: ${milhar(resumo.ausentes[tipo])} de ${milhar(resumo.jogos)} jogos sem o documento`})}
      <p class="indicador-numero alerta">${porcentagem(resumo.ausentes[tipo], resumo.jogos)}</p>
      <p class="indicador-rotulo">${nome}<br><span class="sub">${milhar(resumo.ausentes[tipo])} de ${milhar(resumo.jogos)} jogos${anosSemPublicacao.length ? ` + ${anosSemPublicacao.length} anos inteiros` : ""} sem ${nome.toLowerCase()}</span></p>
    </div>`)}</div>`;
  }

  // Célula "1.134 (30%)" com uma barra fina proporcional embaixo.
  const celulaAusencia = (ausentes, total) => html`<td class="num">
    ${milhar(ausentes)} <span class="pct">(${porcentagem(ausentes, total)})</span>
    <span class="barra" style="--p: ${proporcao(ausentes, total)}%"></span>
  </td>`;

  // Célula de um documento no acervo jogo a jogo. `documento`: {original, remoto} ou null (sem registro no banco).
  function celulaDocumento(documento) {
    if (documento?.remoto) return html`<td class="doc"><a href=${documento.remoto}>Acervo</a> <span class="sub">·</span> <a class="sub" href=${documento.original}>CBF</a></td>`;
    if (documento) return html`<td class="doc"><span class="alerta">Indisponível</span> <span class="sub">·</span> <a class="sub" href=${documento.original}>CBF</a></td>`;
    return html`<td class="doc"><span class="alerta">Indisponível</span> <span class="sub">· sem link</span></td>`;
  }

  // Tabela de documentos ausentes. `linhas`: grupos de consultas.resume_ausencias; `chave`: campo da 1ª coluna;
  // `total`: grupo da linha de total (no <tfoot>); `links`: {valor da chave: endereço}.
  // Linha com `nao_publicada` (temporada que a CBF não publica): número de jogos desconhecido.
  // `cartaoNaoPublicada` falso: "??? (100%)" em cada coluna; verdadeiro: um cartão vermelho no lugar das colunas de
  // dados, e o ano leva à tabela da edição no site da CBF (`linha.link`).
  function tabelaAusencias(linhas, rotulo, chave, {total = null, links = {}, cartaoNaoPublicada = false} = {}) {
    const linha = (l) => {
      if (l.nao_publicada && cartaoNaoPublicada) return html`<tr class="nao-publicada">
        <th scope="row"><a href=${l.link}>${l[chave]}</a></th>
        <td colspan=${TIPOS.length + 1}>
          <div class="cartao-nao-publicada">
            A CBF não publica nada desta edição: histórico de jogos, resultados, súmulas, boletins, relatórios.
            É como se não tivesse existido. Clique no ano e confira o site da CBF vazio.
          </div>
        </td>
      </tr>`;
      if (l.nao_publicada) return html`<tr class="nao-publicada">
        <th scope="row">${l[chave]}</th>
        <td class="num">???</td>
        ${TIPOS.map(() => html`<td class="num">??? <span class="pct">(100%)</span><span class="barra" style="--p: 100%"></span></td>`)}
      </tr>`;
      return html`<tr>
        <th scope="row">${l[chave] in links ? html`<a href=${links[l[chave]]}>${l[chave]}</a>` : l[chave]}</th>
        <td class="num">${milhar(l.jogos)}</td>
        ${TIPOS.map(([tipo]) => celulaAusencia(l.ausentes[tipo], l.jogos))}
      </tr>`;
    };
    return html`<div class="tabela-rolavel">
    <table class="tabela-documentos">
      <thead>
        <tr>
          <th scope="col">${rotulo}</th>
          <th scope="col" class="num">Jogos</th>
          ${TIPOS.map(([, nome]) => html`<th scope="col" class="num col-doc">${nome}<br><span class="sub">indisponível</span></th>`)}
        </tr>
      </thead>
      <tbody>${linhas.map(linha)}</tbody>
      ${total ? html`<tfoot>
        <tr>
          <th scope="row">Total</th>
          <td class="num">${milhar(total.jogos)}</td>
          ${TIPOS.map(([tipo]) => celulaAusencia(total.ausentes[tipo], total.jogos))}
        </tr>
      </tfoot>` : ""}
    </table>
    </div>`;
  }

  // ------------------------------------------------------------------ competições

  // Classificação de um grupo (analise_competicao.classificacao). Linha com `avancou` sai destacada pelo CSS.
  const tabelaClassificacao = (linhas) => html`<div class="tabela-rolavel">
  <table class="classificacao">
    <thead>
      <tr>
        <th scope="col" class="num">#</th>
        <th scope="col">Clube</th>
        <th scope="col" class="num" title="Pontos">P</th>
        <th scope="col" class="num" title="Jogos">J</th>
        <th scope="col" class="num" title="Vitórias">V</th>
        <th scope="col" class="num" title="Empates">E</th>
        <th scope="col" class="num" title="Derrotas">D</th>
        <th scope="col" class="num" title="Gols pró">GP</th>
        <th scope="col" class="num" title="Gols contra">GC</th>
        <th scope="col" class="num" title="Saldo de gols">SG</th>
        <th scope="col" class="num" title="Aproveitamento">%</th>
      </tr>
    </thead>
    <tbody>${linhas.map((l) => html`<tr class=${l.avancou ? "avancou" : ""}>
      <td class="num">${l.posicao}${l.empatado ? "*" : ""}</td>
      <th scope="row">${clube(l.clube)}</th>
      <td class="num"><strong>${l.pontos}</strong></td>
      <td class="num">${l.jogos}</td>
      <td class="num">${l.vitorias}</td>
      <td class="num">${l.empates}</td>
      <td class="num">${l.derrotas}</td>
      <td class="num">${l.gols_pro}</td>
      <td class="num">${l.gols_contra}</td>
      <td class="num">${l.saldo}</td>
      <td class="num">${porcentagem(l.pontos, l.jogos * 3)}</td>
    </tr>`)}</tbody>
  </table>
  </div>`;

  // Jogo de um confronto de copa: "23/03/2025: A 1 x 0 B (pênaltis 4 x 2)".
  function jogoDoConfronto(j) {
    if (j.particularidade === "cancelado") return html`<span class="jogo">${dataBR(j.data)}: ${j.mandante} x ${j.visitante} (cancelado)</span>`;
    return html`<span class="jogo">${dataBR(j.data)}: ${j.mandante} ${j.mandante_gols} x ${j.visitante_gols} ${j.visitante}${
      j.mandante_penaltis != null ? html` <span class="sub">(pênaltis ${j.mandante_penaltis} x ${j.visitante_penaltis})</span>` : ""}${
      j.particularidade === "wo" ? html` <span class="sub">(W.O.)</span>` : ""}</span>`;
  }

  // Confrontos de uma fase de copa (analise_competicao.confrontos): placar agregado e cada jogo.
  const tabelaConfrontos = (confrontos) => html`<div class="tabela-rolavel">
  <table class="confrontos">
    <thead>
      <tr>
        <th scope="col">Confronto</th>
        <th scope="col">Jogos</th>
      </tr>
    </thead>
    <tbody>${confrontos.map((c) => html`<tr>
      <th scope="row">
        <span class=${c.classificado === c.clube_a ? "vencedor" : ""}>${clube(c.clube_a)}</span>
        ${c.gols_a}${c.penaltis_a != null ? html` <span class="sub">(${c.penaltis_a})</span>` : ""}
        x
        ${c.penaltis_b != null ? html`<span class="sub">(${c.penaltis_b})</span> ` : ""}${c.gols_b}
        <span class=${c.classificado === c.clube_b ? "vencedor" : ""}>${clube(c.clube_b)}</span>
        ${c.classificado == null ? html`<span class="sub">decidido por critério do regulamento</span>` : ""}
      </th>
      <td>${c.jogos.map(jogoDoConfronto)}</td>
    </tr>`)}</tbody>
  </table>
  </div>`;

  // Os confrontos que mais ocorreram (analise_competicao.confrontos_frequentes), como um placar: clube, vitórias,
  // empates, vitórias, clube, jogos e gols. `nivel`: nível do título.
  function confrontosMaisFrequentes(linhas, nivel = 3) {
    if (!linhas.length) return nada();
    const titulo = document.createElement(`h${nivel}`);
    titulo.textContent = "Confrontos mais frequentes";
    return varias`${titulo}
    <div class="tabela-rolavel">
    <table class="confrontos-frequentes">
      <thead>
        <tr>
          <th scope="col">Clube</th>
          <th scope="col" class="num">Vitórias</th>
          <th scope="col" class="num">Empates</th>
          <th scope="col" class="num">Vitórias</th>
          <th scope="col">Clube</th>
          <th scope="col" class="num">Jogos</th>
          <th scope="col" class="num">Gols</th>
        </tr>
      </thead>
      <tbody>${linhas.map((l) => html`<tr>
        <td>${clube(l.clube_a)}</td>
        <td class="num">${l.vitorias_a}</td>
        <td class="num">${l.empates}</td>
        <td class="num">${l.vitorias_b}</td>
        <td>${clube(l.clube_b)}</td>
        <td class="num">${l.jogos}</td>
        <td class="num">${l.gols_a} x ${l.gols_b}</td>
      </tr>`)}</tbody>
    </table>
    </div>
    <p class="nota">Os ${linhas.length} pares de clubes que mais se enfrentaram. W.O. conta, com o placar registrado.</p>`;
  }

  // Artilharia (analise_competicao.artilharia): posição, atleta, clubes, gols (de pênalti entre parênteses).
  const tabelaDeArtilharia = (linhas) => varias`<div class="tabela-rolavel">
  <table>
    <thead><tr><th scope="col" class="num">#</th><th scope="col">Atleta</th><th scope="col">Clube</th><th scope="col" class="num">Gols</th></tr></thead>
    <tbody>${linhas.map((l, i) => html`<tr>
      <td class="num">${i + 1}</td>
      <th scope="row">${jogadora(l.id_atleta, l.nome)}</th>
      <td>${l.clubes.map((c, k) => html`${k ? ", " : ""}${clube(c)}`)}</td>
      <td class="num">${l.gols}${l.penaltis ? html` <span class="pct">(${l.penaltis} de pênalti)</span>` : ""}</td>
    </tr>`)}</tbody>
  </table>
  </div>
  <p class="nota">Sem os gols contra. Empate em ordem alfabética.</p>`;

  // Eventos (gols, trocas) por faixa de 5 minutos em cada tempo (analise_competicao._por_faixa).
  const tabelaPorFaixa = (linhas, rotulo) => html`<div class="tabela-rolavel">
  <table>
    <thead><tr><th scope="col">Minutos</th><th scope="col" class="num">${rotulo} no 1º tempo</th><th scope="col" class="num">${rotulo} no 2º tempo</th></tr></thead>
    <tbody>${linhas.map((l) => html`<tr><th scope="row">${l.faixa}</th><td class="num">${l.t1}</td><td class="num">${l.t2}</td></tr>`)}</tbody>
  </table>
  </div>`;

  // Cartões e gols de pênalti por jogo e acréscimos (analise_competicao.medias_de_arbitragem), numa tabela.
  // `comparacao`: as mesmas médias de outro recorte (ex.: as edições da árbitra), numa segunda coluna, ou null.
  function tabelaDeMedias(md, {rotulo = "Por jogo", comparacao = null, rotuloComparacao = ""} = {}) {
    const linhas = [["Amarelos", "amarelos"], ["Segundo amarelo", "segundo_amarelo"], ["Vermelhos", "vermelhos"],
      ["Cartões, ao todo", "cartoes"], ["Cartões para a comissão técnica", "cartoes_comissao"],
      ["Gols de pênalti", "gols_de_penalti"]];
    const acrescimo = (valor) => (valor != null ? decimal(valor) : "–");
    return varias`<div class="tabela-rolavel">
    <table>
      <thead><tr><th scope="col"></th><th scope="col" class="num">${rotulo}</th>${comparacao ? html`<th scope="col" class="num">${rotuloComparacao}</th>` : ""}</tr></thead>
      <tbody>
        ${linhas.map(([texto, chave]) => html`<tr><th scope="row">${texto}</th><td class="num">${decimal(md.por_jogo[chave], 2)}</td>${comparacao ? html`<td class="num">${decimal(comparacao.por_jogo[chave], 2)}</td>` : ""}</tr>`)}
        ${md.com_cronologia ? html`
        <tr><th scope="row">Acréscimo no 1º tempo (min)</th><td class="num">${decimal(md.acrescimo_1t)}</td>${comparacao ? html`<td class="num">${acrescimo(comparacao.acrescimo_1t)}</td>` : ""}</tr>
        <tr><th scope="row">Acréscimo no 2º tempo (min)</th><td class="num">${decimal(md.acrescimo_2t)}</td>${comparacao ? html`<td class="num">${acrescimo(comparacao.acrescimo_2t)}</td>` : ""}</tr>` : ""}
      </tbody>
    </table>
    </div>
    <p class="nota">
      Jogos com a bola rolando (sem W.O.). Cartões contam atletas e comissão técnica; "segundo amarelo" é o vermelho que vem do segundo amarelo.
      Gols de pênalti: só os convertidos durante o jogo (a disputa de pênaltis do desempate fica fora; pênalti perdido não está nos dados).
      ${md.com_cronologia ? `Acréscimos: só os jogos com o horário da súmula conferido (${md.com_cronologia} jogo${md.com_cronologia > 1 ? "s" : ""}; hoje, só 2026).` : ""}
    </p>`;
  }

  // ------------------------------------------------------------------ pessoas e clubes

  // Período de uma pessoa num clube: "16/02/2026 a 20/04/2026", ou a data só, quando é um jogo; "–" sem data.
  const periodo = (inicio, fim) => (!inicio ? "–" : inicio === fim ? dataBR(inicio) : `${dataBR(inicio)} a ${dataBR(fim)}`);

  // As 11 titulares mais frequentes (analise_clube.onze_mais_frequentes), com "titular em N de `jogos` jogos".
  const listaDeTitulares = (atletas, jogos) => html`<ul class="lista-de-nomes">${atletas.map((at) => html`<li>${
    jogadora(at.id, at.nome || "Atleta sem nome conhecido")}${at.goleira ? html` <span class="sub">goleira</span>` : ""}
    <span class="sub">titular em ${at.titular} de ${jogos} jogo${jogos !== 1 ? "s" : ""}</span></li>`)}</ul>`;

  // Escudo do clube; sem escudo, um círculo com a UF. `c`: clube com "escudo" (caminho no site ou null), "nome", "uf".
  const escudo = (c, lado = 40) => (c.escudo
    ? html`<img class="escudo" src=${`/${c.escudo}`} alt=${`Escudo do ${c.nome}`} width=${lado} height=${lado} loading="lazy">`
    : html`<span class="escudo escudo-vazio" style=${`width: ${lado}px; height: ${lado}px`} title="Sem escudo">${c.uf}</span>`);

  // "V-E-D" de um desempenho (analise_clube.desempenho) em colunas de tabela.
  const colunasDeDesempenho = (d) => celulas`<td class="num">${d.jogos}</td>
<td class="num">${d.vitorias}</td>
<td class="num">${d.empates}</td>
<td class="num">${d.derrotas}</td>
<td class="num">${d.gols_pro}</td>
<td class="num">${d.gols_contra}</td>
<td class="num">${d.saldo}</td>
<td class="num">${porcentagem(d.pontos, d.jogos * 3)}</td>`;

  const cabecalhoDeDesempenho = () => celulas`<th scope="col" class="num" title="Jogos">J</th>
<th scope="col" class="num" title="Vitórias">V</th>
<th scope="col" class="num" title="Empates">E</th>
<th scope="col" class="num" title="Derrotas">D</th>
<th scope="col" class="num" title="Gols pró">GP</th>
<th scope="col" class="num" title="Gols contra">GC</th>
<th scope="col" class="num" title="Saldo de gols">SG</th>
<th scope="col" class="num" title="Aproveitamento">%</th>`;

  // ------------------------------------------------------------------ rankings e totais

  // Ranking das páginas de lista e de clubes (gera_site.top3, mais_e_menos): uma linha por grupo, com o rótulo e
  // as 3 primeiras posições. `linhas`: [{rotulo, itens: [{nome, jogos, detalhe?, unidade?: [singular, plural],
  // texto?, link?}], grupo?}]. Com "grupo" (ex.: o posto na Comissão Técnica), uma 1ª coluna junta as linhas
  // seguidas do mesmo grupo numa célula só (rowspan).
  function tabelaRanking(linhas) {
    const agrupada = linhas.some((l) => l.grupo !== undefined);
    const item = (it, i) => {
      const [singular, plurais] = it.unidade ?? ["jogo", "jogos"];
      return html`<td>
        <span class="ranking-posicao">${i + 1}º</span>
        <strong>${it.link ? html`<a href=${it.link.startsWith("/") ? it.link : `/${it.link}`}>${it.nome}</a>` : it.nome}</strong>
        ${it.detalhe ? html`<span class="sub">${it.detalhe}</span>` : ""}
        <span class="sub">${it.texto ? it.texto : `${milhar(it.jogos)} ${it.jogos === 1 ? singular : plurais}`}</span>
      </td>`;
    };
    return html`<div class="tabela-rolavel">
    <table class=${`tabela-ranking${agrupada ? " tabela-ranking-agrupada" : ""}`}>
      <tbody>${linhas.map((l, i) => {
        const novoGrupo = agrupada && (i === 0 || linhas[i - 1].grupo !== l.grupo);
        return html`<tr class=${agrupada && i > 0 && novoGrupo ? "novo-grupo" : ""}>
          ${novoGrupo ? html`<th scope="rowgroup" rowspan=${linhas.filter((o) => o.grupo === l.grupo).length} class="ranking-grupo">${l.grupo}</th>` : ""}
          <th scope="row">${l.rotulo}</th>
          ${l.itens.map(item)}
          ${Array.from({length: 3 - l.itens.length}, () => html`<td></td>`)}
        </tr>`;
      })}</tbody>
    </table>
    </div>`;
  }

  // Totais de um conjunto de jogos (gera_site.totais) em cartões, por grupo de tema.
  function gruposDeTotais(valores) {
    const grupos = [
      ["Competição", [["anos", "anos"], ["edicoes", "edições"], ["jogos", "jogos"]]],
      ["Lugares", [["ufs", "UFs"], ["cidades", "cidades"], ["estadios", "estádios"]]],
      ["Pessoas", [["clubes", "clubes"], ["atletas", "atletas"], ["comissao", "profissionais em comissões"], ["oficiais", "árbitras"]]],
      ["Jogo", [["gols", "gols"], ["cartoes", "cartões"]]],
      ["Emissoras", [["transmitidos", "jogos com emissora"], ["emissoras", "emissoras"]]]
    ];
    return html`<div class="grupos-de-totais">${grupos.map(([grupo, itens]) => html`<div class="grupo-de-totais">
      <span class="etiqueta">${grupo}</span>
      <ul class="totais">${itens.map(([chave, rotulo]) => html`<li><strong>${milhar(valores[chave])}</strong> <span>${rotulo}</span></li>`)}</ul>
    </div>`)}</div>`;
  }

  // Totais de uma página individual em cartões. `itens`: [[número, singular, plural]].
  const totaisIndividuais = (itens) => html`<ul class="totais">${itens.map(([valor, singular, plurais]) =>
    html`<li><strong>${milhar(valor)}</strong> <span>${plural(valor, singular, plurais)}</span></li>`)}</ul>`;

  return {
    clube, emissora, jogadora, profissional, oficial, linkDaEdicao,
    secaoIncompletude, pizzasDeAusencia, celulaAusencia, celulaDocumento, tabelaAusencias,
    tabelaClassificacao, tabelaConfrontos, confrontosMaisFrequentes, tabelaDeArtilharia, tabelaPorFaixa, tabelaDeMedias,
    periodo, listaDeTitulares, escudo, colunasDeDesempenho, cabecalhoDeDesempenho,
    tabelaRanking, gruposDeTotais, totaisIndividuais
  };
}

// ------------------------------------------------------------------ peças sem link

// Botões de escolha única (categoria e ano da página do clube). Funciona com Generators.input do Framework: o
// elemento guarda a escolha em .value e avisa a página com o evento "input"; a página refaz o que depende dela.
// `opcoes`: [{valor, rotulo, cor (opcional)}]; `valor`: a escolha inicial.
export function botoes(opcoes, {valor = opcoes[0]?.valor, classe = "", rotulo = ""} = {}) {
  const grupo = html`<div class=${`botoes ${classe}`} role="radiogroup" aria-label=${rotulo}>`;
  grupo.value = valor;
  for (const opcao of opcoes) {
    const botao = html`<button type="button" role="radio" style=${opcao.cor ? `--cor: ${opcao.cor}` : ""}>${opcao.rotulo}</button>`;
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

// "15" quando mínimo = máximo; "87 a 89" quando variam.
export const faixa = (minimo, maximo) => (maximo !== minimo ? `${milhar(minimo)} a ${milhar(maximo)}` : milhar(minimo));

// "Sem emissora", e não "sem transmissão": sem emissora, a CBF permite ao clube transmitir por conta própria.
export {nada};

export const notaSemEmissora = () => html`<p class="nota">Sem emissora: a CBF não registra emissora para o jogo. Nesse caso, o clube pode transmitir por conta própria, o que o projeto não levanta.</p>`;

// Momento de uma troca ou expulsão: "aos 30' do 2º tempo", "aos 45+2' do 1º tempo", "no intervalo".
export function momento(periodo, minuto, acrescimo) {
  if (periodo === "int") return "no intervalo";
  if (periodo === "pj") return "depois do jogo";
  return `aos ${minuto}${acrescimo ? `+${acrescimo}` : ""}' do ${["tn1", "ac1"].includes(periodo) ? "1º" : "2º"} tempo`;
}

// Como a atleta participou do jogo (linha da view atleta_em_jogo `a` no jogo `j`).
export function atuacao(j, a) {
  let texto;
  if (j.particularidade === "wo") texto = "W.O.";
  else if (a.titular === 1) texto = `Titular${a.saiu_periodo ? `; saiu ${momento(a.saiu_periodo, a.saiu_minuto, a.saiu_acrescimo)}` : ""}`;
  else if (a.entrou_periodo) texto = `Entrou ${momento(a.entrou_periodo, a.entrou_minuto, a.entrou_acrescimo)}${a.saiu_periodo ? `; saiu ${momento(a.saiu_periodo, a.saiu_minuto, a.saiu_acrescimo)}` : ""}`;
  else if (a.em_campo) texto = `Saiu ${momento(a.saiu_periodo, a.saiu_minuto, a.saiu_acrescimo)}`;
  else texto = "Não entrou";
  if (a.expulsa_periodo && a.expulsa_periodo !== "pj") texto += `; expulsa ${momento(a.expulsa_periodo, a.expulsa_minuto, a.expulsa_acrescimo)}`;
  return texto;
}

// Cartões da atleta no jogo: "1 amarelo", "segundo amarelo", "vermelho".
export function cartoesDaAtleta(a) {
  const partes = [];
  if (a.amarelos) partes.push(`${a.amarelos} amarelo${a.amarelos > 1 ? "s" : ""}`);
  if (a.segundo_amarelo) partes.push("segundo amarelo");
  if (a.vermelho) partes.push("vermelho");
  return partes.join(", ");
}

// Título (h1) de competição ou edição: "Brasileiro A1" sem "Feminino", numa linha só, e o ano, quando há, sempre
// na linha de baixo.
export const tituloDaCompeticao = (competicao, ano = null) => html`<h1 class="titulo-da-competicao"><span class="nome">${nomeCurto(competicao)}</span>${ano ? html` <span class="ano">${ano}</span>` : ""}</h1>`;

// Cabeçalho de página individual: link de volta, nome e, embaixo, a linha de apoio (apelido, cidade, UF...).
export const cabecalhoIndividual = (voltar, nome, apoio = null) => html`<div class="destaque">
  <p class="voltar"><a href="index.html">← ${voltar}</a></p>
  <h1>${nome}</h1>
  ${apoio ? html`<p class="apoio-individual">${apoio}</p>` : ""}
</div>`;

// Ícone de estádio (no lugar do escudo, nos cartões da lista de estádios). Desenha com a cor do texto.
export const iconeEstadio = (lado = 40) => html`<svg class="escudo icone-estadio" width=${lado} height=${lado} viewBox="0 0 40 40" aria-hidden="true"
     fill="none" stroke="currentColor" stroke-width="1.6">
  <ellipse cx="20" cy="20" rx="18" ry="14"/>
  <ellipse cx="20" cy="20" rx="14" ry="10.5" stroke-width="1"/>
  <rect x="12" y="14" width="16" height="12" rx="1"/>
  <line x1="20" y1="14" x2="20" y2="26"/>
  <circle cx="20" cy="20" r="2.2"/>
</svg>`;

// Faixa das edições (páginas da competição e da edição): botões para os anos, na cor da categoria; o ano da página
// atual sem link. `edicoes`: [{ano, arquivo}]; `atual`: o ano da página (ou null, na página da competição).
export const faixaDeEdicoes = (rotulo, edicoes, atual, categoria) => html`<nav class=${`faixa-edicoes categoria-${categoria}`} aria-label="Edições">
  <div>
    <span>${rotulo}</span>
    ${edicoes.map((e) => (e.ano === atual
      ? html`<strong class="botao-ano" aria-current="page">${e.ano}</strong>`
      : html`<a class="botao-ano" href=${e.arquivo}>${e.ano}</a>`))}
  </div>
</nav>`;

// Troca o título da aba e a descrição da página (páginas com parâmetro: o front matter é o mesmo para todas).
export function metadados(titulo, descricao = null) {
  document.title = `${titulo} · Raio-X Futebol de Mulheres`;
  if (descricao) document.querySelector('meta[name="description"]')?.setAttribute("content", descricao);
}
