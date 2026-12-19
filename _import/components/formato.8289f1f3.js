// Formatação de números, datas e nomes, em português: 1.134, 30%, 4,1, 23/03/2025, "Brasileiro A1".

// Número com `casas` decimais e vírgula. Arredonda como o Python (f"{x:.1f}"): no empate exato (2,5 com 0 casas),
// vai para o par (2), e não para cima (3), como faria o toFixed do JavaScript.
function fixo(valor, casas) {
  const escala = 10 ** casas;
  const escalado = valor * escala;
  if (Math.abs(escalado % 1) === 0.5) {
    const par = Math.floor(escalado) % 2 === 0 ? Math.floor(escalado) : Math.ceil(escalado);
    return (par / escala).toFixed(casas);
  }
  return valor.toFixed(casas);
}

// 1134 -> "1.134"
export function milhar(numero) {
  const inteiro = Math.trunc(numero);
  const sinal = inteiro < 0 ? "-" : "";
  return sinal + String(Math.abs(inteiro)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// (1134, 3722) -> "30%"; (5, 1357) -> "<1%" (não esconde a falta atrás de um 0%); total zero -> "–"
export function porcentagem(parte, total, casas = 0) {
  if (!total) return "–";
  const valor = (parte / total) * 100;
  const minimo = 10 ** -casas;
  if (valor > 0 && valor < minimo) return `<${String(minimo).replace(".", ",")}%`;
  return `${fixo(valor, casas).replace(".", ",")}%`;
}

// 4.13 -> "4,1"
export const decimal = (numero, casas = 1) => fixo(numero, casas).replace(".", ",");

// "2025-03-23" -> "23/03/2025"
export const dataBR = (iso) => iso.slice(0, 10).split("-").reverse().join("/");

// Número de 0 a 100 para larguras em CSS (barras dentro das células).
export const proporcao = (parte, total) => (total ? Math.round((parte / total) * 1000) / 10 : 0);

// "Brasileiro Feminino A1" -> "Brasileiro A1"
export const nomeCurto = (competicao) => competicao.replace("Brasileiro Feminino ", "Brasileiro ");

// "Brasileiro Feminino A1" -> "A1"
export const sigla = (competicao) => competicao.replace("Brasileiro Feminino ", "");

// Singular ou plural pela contagem: plural(1, "jogo", "jogos") -> "jogo"
export const plural = (n, singular, plural) => (n === 1 ? singular : plural);

// Número sem zeros sobrando, com vírgula ("%g" do Python): 3.5 -> "3,5", 4.0 -> "4"
export const numeroCurto = (n) => String(Number(n.toPrecision(6))).replace(".", ",");
