// ============================================================
// TABULEIRO ROSA - Jogo Educacional de Frações (Estilo Block Blast)
// ============================================================

// Configuração das 8 rodadas com dificuldade crescente
// tamanhoGrade: 4 (16 casas) ou 6 (36 casas)
const RODADAS = [
  {
    numero: 1,
    tamanhoGrade: 4,
    numerador: 1,
    denominador: 2,
    casasAlvo: 8,
    dica: "1/2 significa metade! Em um tabuleiro de 16 casas, a metade são 8 casas."
  },
  {
    numero: 2,
    tamanhoGrade: 4,
    numerador: 1,
    denominador: 4,
    casasAlvo: 4,
    dica: "1/4 é dividir 16 casas em 4 partes iguais: 16 ÷ 4 = 4 casas."
  },
  {
    numero: 3,
    tamanhoGrade: 4,
    numerador: 3,
    denominador: 4,
    casasAlvo: 12,
    dica: "3/4 são três partes de 4. Como 1/4 vale 4 casas, 3 × 4 = 12 casas."
  },
  {
    numero: 4,
    tamanhoGrade: 4,
    numerador: 3,
    denominador: 8,
    casasAlvo: 6,
    dica: "3/8 de 16 casas: divida 16 por 8 (dá 2) e multiplique por 3 (2 × 3 = 6 casas)."
  },
  {
    numero: 5,
    tamanhoGrade: 6,
    numerador: 1,
    denominador: 3,
    casasAlvo: 12,
    dica: "Agora o tabuleiro é 6x6 (36 casas)! 1/3 de 36 é 36 ÷ 3 = 12 casas."
  },
  {
    numero: 6,
    tamanhoGrade: 6,
    numerador: 1,
    denominador: 2,
    casasAlvo: 18,
    dica: "Metade (1/2) de um tabuleiro de 36 casas são 18 casas ocupadas."
  },
  {
    numero: 7,
    tamanhoGrade: 6,
    numerador: 2,
    denominador: 3,
    casasAlvo: 24,
    dica: "2/3 de 36 casas: se 1/3 vale 12 casas, 2/3 valem 2 × 12 = 24 casas."
  },
  {
    numero: 8,
    tamanhoGrade: 6,
    numerador: 5,
    denominador: 6,
    casasAlvo: 30,
    dica: "Desafio final! 5/6 de 36 casas: cada sexto vale 6 casas, então 5 × 6 = 30 casas."
  }
];

// Catálogo de formatos de blocos (semelhantes aos do Block Blast)
const FORMATOS_BLOCOS = [
  { nome: "Unitário", matriz: [[1]] },
  { nome: "Dupla Horizontal", matriz: [[1, 1]] },
  { nome: "Dupla Vertical", matriz: [[1], [1]] },
  { nome: "Trio Horizontal", matriz: [[1, 1, 1]] },
  { nome: "Trio Vertical", matriz: [[1], [1], [1]] },
  { nome: "Quadrado 2x2", matriz: [[1, 1], [1, 1]] },
  { nome: "L Pequeno", matriz: [[1, 0], [1, 1]] },
  { nome: "L Invertido", matriz: [[0, 1], [1, 1]] },
  { nome: "T Pequeno", matriz: [[1, 1, 1], [0, 1, 0]] },
  { nome: "Barra 4", matriz: [[1, 1, 1, 1]] }
];

// Estado atual do jogo
let estado = {
  indiceRodada: 0,
  pontos: 0,
  rodadasVencidas: 0,
  grade: [],
  pecasDisponiveis: [],
  indicePecaSelecionada: null,
  tempoInicio: Date.now(),
  jogoFinalizado: false
};

// Elementos da tela
const elBadgeRodada = document.getElementById("badge-rodada");
const elBadgePontos = document.getElementById("badge-pontos");
const elTextoMeta = document.getElementById("texto-meta");
const elBarraProgresso = document.getElementById("barra-progresso");
const elBarraProgressoWrap = document.getElementById("barra-progresso-wrap");
const elTextoCasasAtuais = document.getElementById("texto-casas-atuais");
const elFeedback = document.getElementById("mensagem-feedback");
const elGradeTabuleiro = document.getElementById("grade-tabuleiro");
const elBandejaPecas = document.getElementById("bandeja-pecas");
const elTelaFinal = document.getElementById("tela-final");
const elTituloFinal = document.getElementById("titulo-final");
const elResumoFinal = document.getElementById("resumo-final");
const elPontosFinais = document.getElementById("pontos-finais");
const elRodadasFinais = document.getElementById("rodadas-finais");

// Botões
const btnTema = document.getElementById("btn-tema");
const btnValidar = document.getElementById("btn-validar");
const btnLimparSelecao = document.getElementById("btn-limpar-selecao");
const btnJogarNovamente = document.getElementById("btn-jogar-novamente");

// ============================================================
// INTEGRAÇÃO COM O PORTAL DA ESCOLA (Contrato obrigatório)
// ============================================================
function avisarPortalPronto() {
  window.parent.postMessage({ type: "vrgame:ready" }, "*");
}

function avisarPortalTamanho() {
  const altura = document.documentElement.scrollHeight;
  window.parent.postMessage({ type: "vrgame:resize", height: altura }, "*");
}

function avisarPortalFim() {
  const tempoEmMs = Date.now() - estado.tempoInicio;
  const pontuacaoMaxima = RODADAS.length * 100;
  window.parent.postMessage(
    {
      type: "vrgame:finish",
      score: estado.pontos,
      maxScore: pontuacaoMaxima,
      timeMs: tempoEmMs,
      detail: { jogo: "tabuleiro-rosa" }
    },
    "*"
  );
}

// Escutar mensagens do portal (tema claro/escuro e tela cheia)
window.addEventListener("message", (evento) => {
  const dados = evento.data;
  if (!dados || typeof dados !== "object") return;

  if (dados.type === "vrgame:theme") {
    const tema = dados.theme === "light" ? "light" : "dark";
    aplicarTema(tema);
  }

  if (dados.type === "vrgame:fullscreen") {
    if (dados.fullscreen && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else if (!dados.fullscreen && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    setTimeout(avisarPortalTamanho, 150);
  }
});

window.addEventListener("resize", avisarPortalTamanho);

function aplicarTema(tema) {
  if (tema === "light") {
    document.documentElement.setAttribute("data-theme", "light");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
  avisarPortalTamanho();
}

// Botão manual de tema na barra superior
btnTema.addEventListener("click", () => {
  const ehClaro = document.documentElement.getAttribute("data-theme") === "light";
  aplicarTema(ehClaro ? "dark" : "light");
});

// ============================================================
// LÓGICA PRINCIPAL DO JOGO
// ============================================================

function iniciarJogo() {
  estado.indiceRodada = 0;
  estado.pontos = 0;
  estado.rodadasVencidas = 0;
  estado.tempoInicio = Date.now();
  estado.jogoFinalizado = false;

  elTelaFinal.classList.add("oculto");
  document.querySelector(".painel-desafio").classList.remove("oculto");
  document.querySelector(".area-tabuleiro").classList.remove("oculto");
  document.querySelector(".area-pecas").classList.remove("oculto");
  elFeedback.classList.remove("oculto");

  iniciarRodada(0);
}

function iniciarRodada(indice) {
  const rodada = RODADAS[indice];
  const tamanho = rodada.tamanhoGrade;

  // Cria matriz vazia (null = vazio, "rosa" ou "branca" = ocupado)
  estado.grade = Array.from({ length: tamanho }, () => Array(tamanho).fill(null));
  estado.indicePecaSelecionada = null;

  sortearTresPecas(tamanho);
  atualizarInterface();
  mostrarFeedback(
    `Rodada ${rodada.numero}: ${rodada.dica}`,
    "neutro"
  );
  avisarPortalTamanho();
}

function sortearTresPecas(tamanhoGrade) {
  // Filtra peças que cabem no tamanho atual da grade
  const opcoesValidas = FORMATOS_BLOCOS.filter(
    (b) => b.matriz.length <= tamanhoGrade && b.matriz[0].length <= tamanhoGrade
  );

  estado.pecasDisponiveis = [];
  for (let i = 0; i < 3; i++) {
    const sorteada = opcoesValidas[Math.floor(Math.random() * opcoesValidas.length)];
    // Alterna entre blocos rosa e blocos brancos
    const cor = i % 2 === 0 ? "rosa" : "branca";
    estado.pecasDisponiveis.push({
      nome: sorteada.nome,
      matriz: sorteada.matriz,
      cor: cor,
      usada: false
    });
  }
}

function contarCasasOcupadas() {
  let total = 0;
  for (let l = 0; l < estado.grade.length; l++) {
    for (let c = 0; c < estado.grade[l].length; c++) {
      if (estado.grade[l][c] !== null) {
        total++;
      }
    }
  }
  return total;
}

function calcularMDC(a, b) {
  while (b !== 0) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a;
}

function formatarFracaoAtual(ocupadas, totalCasas) {
  if (ocupadas === 0) return "0";
  const mdc = calcularMDC(ocupadas, totalCasas);
  return `${ocupadas / mdc}/${totalCasas / mdc}`;
}

function atualizarInterface() {
  const rodada = RODADAS[estado.indiceRodada];
  const tamanho = rodada.tamanhoGrade;
  const totalCasas = tamanho * tamanho;
  const ocupadas = contarCasasOcupadas();

  elBadgeRodada.textContent = `Rodada ${rodada.numero}/${RODADAS.length}`;
  elBadgePontos.textContent = `Pontos: ${estado.pontos}`;
  elTextoMeta.textContent = `Preencha ${rodada.numerador}/${rodada.denominador} do tabuleiro (${rodada.casasAlvo} de ${totalCasas} casas)`;

  const fracaoAtual = formatarFracaoAtual(ocupadas, totalCasas);
  elTextoCasasAtuais.textContent = `Ocupado: ${ocupadas}/${totalCasas} (${fracaoAtual})`;

  const porcentagem = Math.min(100, Math.round((ocupadas / rodada.casasAlvo) * 100));
  elBarraProgresso.style.width = `${porcentagem}%`;
  elBarraProgressoWrap.setAttribute("aria-valuenow", porcentagem);

  desenharTabuleiro();
  desenharBandejaPecas();
}

function desenharTabuleiro() {
  const tamanho = estado.grade.length;
  elGradeTabuleiro.innerHTML = "";
  elGradeTabuleiro.style.gridTemplateColumns = `repeat(${tamanho}, 1fr)`;

  for (let l = 0; l < tamanho; l++) {
    for (let c = 0; c < tamanho; c++) {
      const celula = document.createElement("button");
      celula.type = "button";
      celula.className = "celula";
      celula.dataset.linha = l;
      celula.dataset.coluna = c;
      celula.setAttribute("aria-label", `Linha ${l + 1}, Coluna ${c + 1}`);

      const valor = estado.grade[l][c];
      if (valor === "rosa") {
        celula.classList.add("ocupada-rosa");
      } else if (valor === "branca") {
        celula.classList.add("ocupada-branca");
      }

      // Eventos de toque/clique e pré-visualização no computador
      celula.addEventListener("mouseenter", () => mostrarPreVisualizacao(l, c));
      celula.addEventListener("mouseleave", limparPreVisualizacao);
      celula.addEventListener("click", () => tentarEncaixarPeca(l, c));

      // Suporte a soltar peça arrastada (Drag & Drop)
      celula.addEventListener("dragover", (e) => {
        e.preventDefault();
        mostrarPreVisualizacao(l, c);
      });
      celula.addEventListener("dragleave", limparPreVisualizacao);
      celula.addEventListener("drop", (e) => {
        e.preventDefault();
        limparPreVisualizacao();
        tentarEncaixarPeca(l, c);
      });

      elGradeTabuleiro.appendChild(celula);
    }
  }
}

function desenharBandejaPecas() {
  elBandejaPecas.innerHTML = "";

  estado.pecasDisponiveis.forEach((peca, indice) => {
    const slot = document.createElement("div");
    slot.className = "slot-peca";
    slot.setAttribute("role", "button");
    slot.setAttribute("tabindex", peca.usada ? "-1" : "0");
    slot.setAttribute("aria-label", `Peça ${indice + 1}: ${peca.nome}`);

    if (peca.usada) {
      slot.classList.add("usada");
    } else if (estado.indicePecaSelecionada === indice) {
      slot.classList.add("selecionada");
    }

    // Permite arrastar a peça no computador
    if (!peca.usada) {
      slot.draggable = true;
      slot.addEventListener("dragstart", () => {
        estado.indicePecaSelecionada = indice;
      });
      slot.addEventListener("click", () => selecionarPeca(indice));
      slot.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selecionarPeca(indice);
        }
      });
    }

    const linhas = peca.matriz.length;
    const colunas = peca.matriz[0].length;
    const miniGrade = document.createElement("div");
    miniGrade.className = "mini-grade-peca";
    miniGrade.style.gridTemplateColumns = `repeat(${colunas}, 18px)`;

    for (let l = 0; l < linhas; l++) {
      for (let c = 0; c < colunas; c++) {
        const bloco = document.createElement("div");
        bloco.className = "mini-bloco";
        if (peca.matriz[l][c] === 1) {
          bloco.classList.add(peca.cor === "rosa" ? "rosa" : "branco");
        } else {
          bloco.classList.add("vazio");
        }
        miniGrade.appendChild(bloco);
      }
    }

    slot.appendChild(miniGrade);
    elBandejaPecas.appendChild(slot);
  });
}

function selecionarPeca(indice) {
  if (estado.pecasDisponiveis[indice].usada) return;
  estado.indicePecaSelecionada = indice;
  desenharBandejaPecas();
}

btnLimparSelecao.addEventListener("click", () => {
  estado.indicePecaSelecionada = null;
  limparPreVisualizacao();
  desenharBandejaPecas();
});

function podeEncaixar(matrizPeca, linhaInicio, colunaInicio) {
  const tamanho = estado.grade.length;
  for (let l = 0; l < matrizPeca.length; l++) {
    for (let c = 0; c < matrizPeca[l].length; c++) {
      if (matrizPeca[l][c] === 1) {
        const linhaAlvo = linhaInicio + l;
        const colunaAlvo = colunaInicio + c;

        if (
          linhaAlvo < 0 ||
          linhaAlvo >= tamanho ||
          colunaAlvo < 0 ||
          colunaAlvo >= tamanho
        ) {
          return false;
        }
        if (estado.grade[linhaAlvo][colunaAlvo] !== null) {
          return false;
        }
      }
    }
  }
  return true;
}

function mostrarPreVisualizacao(linhaInicio, colunaInicio) {
  limparPreVisualizacao();
  if (estado.indicePecaSelecionada === null) return;

  const peca = estado.pecasDisponiveis[estado.indicePecaSelecionada];
  if (!peca || peca.usada) return;

  const valido = podeEncaixar(peca.matriz, linhaInicio, colunaInicio);
  const tamanho = estado.grade.length;

  for (let l = 0; l < peca.matriz.length; l++) {
    for (let c = 0; c < peca.matriz[l].length; c++) {
      if (peca.matriz[l][c] === 1) {
        const r = linhaInicio + l;
        const col = colunaInicio + c;
        if (r >= 0 && r < tamanho && col >= 0 && col < tamanho) {
          const celula = elGradeTabuleiro.querySelector(
            `[data-linha="${r}"][data-coluna="${col}"]`
          );
          if (celula) {
            celula.classList.add(
              valido ? "pre-visualizacao" : "pre-visualizacao-invalida"
            );
          }
        }
      }
    }
  }
}

function limparPreVisualizacao() {
  const celulas = elGradeTabuleiro.querySelectorAll(".celula");
  celulas.forEach((cel) => {
    cel.classList.remove("pre-visualizacao", "pre-visualizacao-invalida");
  });
}

function tentarEncaixarPeca(linhaInicio, colunaInicio) {
  if (estado.indicePecaSelecionada === null) {
    mostrarFeedback("Toque em uma das 3 peças lá embaixo primeiro para escolher!", "neutro");
    return;
  }

  const peca = estado.pecasDisponiveis[estado.indicePecaSelecionada];
  if (!peca || peca.usada) return;

  if (!podeEncaixar(peca.matriz, linhaInicio, colunaInicio)) {
    mostrarFeedback("Essa peça não cabe aí! Escolha um espaço vazio onde todos os quadradinhos entrem.", "erro");
    return;
  }

  // Encaixa os blocos na grade
  const corClasse = peca.cor === "rosa" ? "rosa" : "branca";
  for (let l = 0; l < peca.matriz.length; l++) {
    for (let c = 0; c < peca.matriz[l].length; c++) {
      if (peca.matriz[l][c] === 1) {
        estado.grade[linhaInicio + l][colunaInicio + c] = corClasse;
      }
    }
  }

  peca.usada = true;
  estado.indicePecaSelecionada = null;

  // Regra Block Blast: verifica e limpa linhas ou colunas completas
  const linhasLimpas = verificarELimparLinhasColunas();
  if (linhasLimpas > 0) {
    estado.pontos += linhasLimpas * 20;
    mostrarFeedback(
      `Boa! Você completou ${linhasLimpas} linha(s)/coluna(s) inteira(s) (+${linhasLimpas * 20} pontos) e liberou espaço!`,
      "acerto"
    );
  }

  // Se todas as 3 peças foram usadas, sorteia novo trio
  if (estado.pecasDisponiveis.every((p) => p.usada)) {
    sortearTresPecas(estado.grade.length);
  }

  atualizarInterface();

  // Verifica se o jogador atingiu a meta exata automaticamente ou se ficou sem espaço
  const rodada = RODADAS[estado.indiceRodada];
  const ocupadas = contarCasasOcupadas();

  if (ocupadas === rodada.casasAlvo) {
    concluirRodadaComSucesso();
    return;
  }

  if (!existeMovimentoPossivel()) {
    perderRodadaPorFaltaDeEspaco();
  }
}

function verificarELimparLinhasColunas() {
  const tamanho = estado.grade.length;
  const linhasParaLimpar = [];
  const colunasParaLimpar = [];

  for (let l = 0; l < tamanho; l++) {
    if (estado.grade[l].every((cel) => cel !== null)) {
      linhasParaLimpar.push(l);
    }
  }

  for (let c = 0; c < tamanho; c++) {
    let colunaCheia = true;
    for (let l = 0; l < tamanho; l++) {
      if (estado.grade[l][c] === null) {
        colunaCheia = false;
        break;
      }
    }
    if (colunaCheia) {
      colunasParaLimpar.push(c);
    }
  }

  linhasParaLimpar.forEach((l) => {
    for (let c = 0; c < tamanho; c++) {
      estado.grade[l][c] = null;
    }
  });

  colunasParaLimpar.forEach((c) => {
    for (let l = 0; l < tamanho; l++) {
      estado.grade[l][c] = null;
    }
  });

  return linhasParaLimpar.length + colunasParaLimpar.length;
}

function existeMovimentoPossivel() {
  const tamanho = estado.grade.length;
  const pecasRestantes = estado.pecasDisponiveis.filter((p) => !p.usada);

  for (const peca of pecasRestantes) {
    for (let l = 0; l < tamanho; l++) {
      for (let c = 0; c < tamanho; c++) {
        if (podeEncaixar(peca.matriz, l, c)) {
          return true;
        }
      }
    }
  }
  return false;
}

// Botão para o jogador conferir a fração manualmente quando achar que terminou
btnValidar.addEventListener("click", () => {
  const rodada = RODADAS[estado.indiceRodada];
  const totalCasas = rodada.tamanhoGrade * rodada.tamanhoGrade;
  const ocupadas = contarCasasOcupadas();

  if (ocupadas === rodada.casasAlvo) {
    concluirRodadaComSucesso();
  } else if (ocupadas < rodada.casasAlvo) {
    const faltam = rodada.casasAlvo - ocupadas;
    mostrarFeedback(
      `Ainda falta um pouco! Você preencheu ${ocupadas}/${totalCasas}, mas ${rodada.numerador}/${rodada.denominador} equivale a ${rodada.casasAlvo}/${totalCasas}. Encaixe mais ${faltam} quadradinho(s).`,
      "erro"
    );
  } else {
    const passou = ocupadas - rodada.casasAlvo;
    mostrarFeedback(
      `Passou da fração! Você tem ${ocupadas}/${totalCasas} (${passou} a mais que ${rodada.numerador}/${rodada.denominador}). Complete uma linha ou coluna para limpar blocos!`,
      "erro"
    );
  }
});

function concluirRodadaComSucesso() {
  const rodada = RODADAS[estado.indiceRodada];
  const totalCasas = rodada.tamanhoGrade * rodada.tamanhoGrade;

  estado.pontos += 100;
  estado.rodadasVencidas++;

  mostrarFeedback(
    `Perfeito! ${rodada.casasAlvo} de ${totalCasas} casas representa exatamente ${rodada.numerador}/${rodada.denominador} do tabuleiro!`,
    "acerto"
  );

  avancarParaProximaRodada();
}

function perderRodadaPorFaltaDeEspaco() {
  const rodada = RODADAS[estado.indiceRodada];
  mostrarFeedback(
    `Sem espaço para encaixar as peças restantes! Lembre-se: ${rodada.dica} Vamos para a próxima rodada.`,
    "erro"
  );

  avancarParaProximaRodada();
}

function avancarParaProximaRodada() {
  btnValidar.disabled = true;
  setTimeout(() => {
    btnValidar.disabled = false;
    if (estado.indiceRodada + 1 < RODADAS.length) {
      estado.indiceRodada++;
      iniciarRodada(estado.indiceRodada);
    } else {
      finalizarPartida();
    }
  }, 1800);
}

function mostrarFeedback(texto, tipo) {
  elFeedback.textContent = texto;
  elFeedback.className = `feedback ${tipo}`;
  avisarPortalTamanho();
}

function finalizarPartida() {
  estado.jogoFinalizado = true;

  document.querySelector(".painel-desafio").classList.add("oculto");
  document.querySelector(".area-tabuleiro").classList.add("oculto");
  document.querySelector(".area-pecas").classList.add("oculto");
  elFeedback.classList.add("oculto");

  elTelaFinal.classList.remove("oculto");
  elPontosFinais.textContent = estado.pontos;
  elRodadasFinais.textContent = `${estado.rodadasVencidas}/${RODADAS.length}`;

  if (estado.rodadasVencidas >= 6) {
    elTituloFinal.textContent = "Mandou muito bem no Tabuleiro Rosa!";
    elResumoFinal.textContent =
      "Você dominou o encaixe dos blocos e acertou a maioria das frações!";
  } else {
    elTituloFinal.textContent = "Bom treino de Frações!";
    elResumoFinal.textContent =
      "Continue praticando dividir o total de casas pelo denominador para achar o espaço certo.";
  }

  avisarPortalTamanho();
  avisarPortalFim();
}

btnJogarNovamente.addEventListener("click", iniciarJogo);

// Inicializa o jogo ao abrir a página
window.addEventListener("DOMContentLoaded", () => {
  iniciarJogo();
  avisarPortalPronto();
  avisarPortalTamanho();
});