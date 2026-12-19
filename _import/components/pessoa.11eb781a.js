// Páginas de pessoas (jogadora, comissão técnica, árbitra): uma página por tipo, que mostra a pessoa do endereço.
// Em jogadoras/jogadora.html?maria-silva, o nome da pessoa é o que vem depois do "?". Os dados dela estão em
// /dados/jogadoras/maria-silva.json, gravados por gerador_site/grava_pessoas.py no make gera_site.
import {html} from "../../_npm/htl@1.0.0/11521f02.js";

// Os dados da pessoa do endereço (uma promessa), ou null quando o endereço não traz nome ou o arquivo não existe.
// `pasta`: "jogadoras", "comissao" ou "arbitragem".
export async function dadosDaPessoa(pasta) {
  const nome = decodeURIComponent(location.search.slice(1));
  if (!nome || nome.includes("/")) return null;
  const resposta = await fetch(`/dados/${pasta}/${nome}.json`);
  return resposta.ok ? resposta.json() : null;
}

// Página sem pessoa: endereço errado ou de alguém que saiu do recorte.
export const pessoaNaoEncontrada = (voltar) => html`<div class="destaque">
  <p class="voltar"><a href="index.html">← ${voltar}</a></p>
  <h1>Página não encontrada</h1>
  <p>O endereço não corresponde a nenhuma pessoa do banco. Procure o nome na <a href="index.html">lista</a>.</p>
</div>`;
