// Calculadora de média: simples ou ponderada, com situação (aprovado, exame ou reprovado).
const lista = document.getElementById('lista');
const elMedia = document.getElementById('media');
const elSituacao = document.getElementById('situacao');
const elDetalhe = document.getElementById('detalhe');
const anel = document.getElementById('anel');
const minAprov = document.getElementById('min-aprov');
const minExame = document.getElementById('min-exame');
const btnSimples = document.getElementById('modo-simples');
const btnPonderada = document.getElementById('modo-ponderada');

let ponderada = false;

// Aceita vírgula ou ponto como separador decimal ("7,5" ou "7.5").
function lerNumero(texto) {
  const valor = String(texto).trim().replace(',', '.');
  if (valor === '') return null;
  const n = Number(valor);
  return Number.isFinite(n) ? n : NaN;
}

const formatar = n => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 });

function criarLinha(nome = '', nota = '', peso = '1') {
  const li = document.createElement('li');
  li.className = 'item';
  const indice = lista.children.length + 1;
  li.innerHTML = `
    <input type="text" class="nome" aria-label="Nome da avaliação">
    <input type="text" class="nota" inputmode="decimal" placeholder="0 a 10" aria-label="Nota">
    <input type="text" class="peso" inputmode="decimal" aria-label="Peso">
    <button type="button" class="rm" aria-label="Remover nota">×</button>`;
  // valores definidos por propriedade (nunca como HTML) para evitar injeção de código
  li.querySelector('.nome').value = nome || `Avaliação ${indice}`;
  li.querySelector('.nota').value = nota;
  li.querySelector('.peso').value = peso;
  li.querySelector('.rm').addEventListener('click', () => { li.remove(); atualizarBotoes(); calcular(); });
  li.querySelectorAll('input').forEach(input => input.addEventListener('input', calcular));
  lista.appendChild(li);
  atualizarBotoes();
  return li;
}

function atualizarBotoes() {
  const botoes = lista.querySelectorAll('.rm');
  botoes.forEach(b => { b.disabled = botoes.length === 1; });
}

function calcular() {
  let somaPonderada = 0, somaPesos = 0, validas = 0, erro = '';

  lista.querySelectorAll('.item').forEach(item => {
    const campoNota = item.querySelector('.nota');
    const campoPeso = item.querySelector('.peso');
    const nota = lerNumero(campoNota.value);
    const peso = ponderada ? lerNumero(campoPeso.value) : 1;

    const notaInvalida = nota !== null && (Number.isNaN(nota) || nota < 0 || nota > 10);
    const pesoInvalido = ponderada && (peso === null || Number.isNaN(peso) || peso <= 0);
    campoNota.classList.toggle('invalido', notaInvalida);
    campoPeso.classList.toggle('invalido', pesoInvalido && nota !== null);

    if (notaInvalida) { erro = 'As notas devem ficar entre 0 e 10.'; return; }
    if (nota === null) return;
    if (pesoInvalido) { erro = 'Os pesos devem ser maiores que zero.'; return; }

    somaPonderada += nota * peso;
    somaPesos += peso;
    validas++;
  });

  anel.classList.remove('ok', 'exame', 'bad');
  elSituacao.className = 'situacao';

  if (erro || validas === 0) {
    elMedia.textContent = '–';
    anel.style.setProperty('--p', 0);
    elSituacao.textContent = erro || 'Preencha ao menos uma nota.';
    elDetalhe.textContent = '';
    return;
  }

  const media = Math.round((somaPonderada / somaPesos) * 100) / 100;
  const aprov = lerNumero(minAprov.value) ?? 7;
  const exame = lerNumero(minExame.value) ?? 5;

  elMedia.textContent = formatar(media);
  anel.style.setProperty('--p', media * 10);

  let classe, texto, detalhe;
  if (media >= aprov) {
    classe = 'ok'; texto = 'Aprovado(a)! 🎉';
    detalhe = `Ficou ${formatar(media - aprov)} acima da média ${formatar(aprov)}.`;
  } else if (media >= exame) {
    classe = 'exame'; texto = 'Em exame';
    detalhe = `Faltaram ${formatar(aprov - media)} ponto(s) para a média ${formatar(aprov)}.`;
  } else {
    classe = 'bad'; texto = 'Reprovado(a)';
    detalhe = `A média mínima para exame é ${formatar(exame)}.`;
  }
  anel.classList.add(classe);
  elSituacao.classList.add(classe);
  elSituacao.textContent = texto;
  elDetalhe.textContent = `${detalhe} (${validas} nota${validas > 1 ? 's' : ''}, média ${ponderada ? 'ponderada' : 'simples'})`;
}

function definirModo(pond) {
  ponderada = pond;
  document.body.classList.toggle('ponderada', pond);
  btnSimples.setAttribute('aria-pressed', String(!pond));
  btnPonderada.setAttribute('aria-pressed', String(pond));
  calcular();
}

btnSimples.addEventListener('click', () => definirModo(false));
btnPonderada.addEventListener('click', () => definirModo(true));
document.getElementById('add').addEventListener('click', () => criarLinha().querySelector('.nota').focus());
document.getElementById('limpar').addEventListener('click', () => {
  lista.innerHTML = '';
  for (let i = 0; i < 3; i++) criarLinha();
  calcular();
});
[minAprov, minExame].forEach(input => input.addEventListener('input', calcular));

// começa com três avaliações
for (let i = 0; i < 3; i++) criarLinha();
calcular();
