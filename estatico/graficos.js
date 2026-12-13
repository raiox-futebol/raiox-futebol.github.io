// Desenha os gráficos da página. Este arquivo não muda quando um gráfico novo é criado:
// os gráficos são escritos em Python (gerador_de_pagina/graficos.py) e chegam aqui como JSON.
(function () {
  'use strict';

  // números em português: 1.134 e 30,5%
  var LOCALE = { decimal: ',', thousands: '.', grouping: [3], currency: ['R$ ', ''] };

  document.querySelectorAll('[data-grafico]').forEach(function (alvo) {
    var especificacao = JSON.parse(document.getElementById(alvo.dataset.grafico).textContent);
    vegaEmbed(alvo, especificacao, { actions: false, renderer: 'svg', formatLocale: LOCALE })
      .then(function () { alvo.classList.add('desenhado'); })
      .catch(function (erro) { console.error(erro); });
  });
})();
