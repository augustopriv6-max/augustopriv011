const aluno = sessionStorage.getItem('aluno');
const entradaConfirmada = new URLSearchParams(window.location.search).get('entrada') === '1';
const navegacao = performance.getEntriesByType('navigation')[0];
const recarregouPagina = navegacao?.type === 'reload' || performance.navigation?.type === 1;

if (!aluno && !window.location.pathname.endsWith('login.html')) {
  window.location.href = 'login.html';
}

if (aluno && recarregouPagina && !window.location.pathname.endsWith('login.html')) {
  sessionStorage.removeItem('aluno');
  window.location.href = 'login.html';
}

if (aluno && window.location.pathname.endsWith('index.html')) {
  if (!entradaConfirmada) {
    sessionStorage.removeItem('aluno');
    window.location.href = 'login.html';
  } else {
    window.history.replaceState({}, document.title, 'index.html');
  }
}

const produtos = [
  { nome: 'Coxinha', detalhe: 'Frango', preco: 6 },
  { nome: 'Pão de queijo', detalhe: 'Quentinho', preco: 4 },
  { nome: 'Mini pizza', detalhe: 'Mussarela', preco: 7 },
  { nome: 'Suco natural', detalhe: '300 ml', preco: 5 },
  { nome: 'Brigadeiro', detalhe: 'Chocolate', preco: 3 },
  { nome: 'Sanduíche', detalhe: 'Natural', preco: 8 }
];

const alunoLogado = JSON.parse(sessionStorage.getItem('aluno') || '{}');

function lerCarrinho() {
  try {
    return BancoCantina.ler('carrinho', {});
  } catch (erro) {
    return {};
  }
}

function salvarCarrinho(carrinho) {
  BancoCantina.salvar('carrinho', carrinho);
  atualizarContador(carrinho);
}

function dinheiro(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function atualizarContador(carrinho = lerCarrinho()) {
  const contador = document.querySelector('#carrinho-contador');
  if (!contador) return;
  const quantidade = Object.values(carrinho).reduce((soma, item) => soma + item, 0);
  contador.textContent = quantidade;
  contador.hidden = quantidade === 0;
}

function adicionarProduto(indice) {
  const carrinho = lerCarrinho();
  carrinho[indice] = (carrinho[indice] || 0) + 1;
  salvarCarrinho(carrinho);
}

function mostrarProdutos() {
  const area = document.querySelector('#produtos-pedido');
  if (!area) return;
  area.innerHTML = produtos.map((produto, indice) => `
    <article class="produto-pedido">
      <div class="produto-detalhes">
        <h3>${produto.nome}</h3>
        <p>${produto.detalhe}</p>
        <strong>${dinheiro(produto.preco)}</strong>
      </div>
      <button class="adicionar" type="button" data-adicionar="${indice}">Adicionar</button>
    </article>
  `).join('');
}

function mostrarCarrinho() {
  const area = document.querySelector('#itens-pedido');
  const totalElemento = document.querySelector('#total');
  if (!area || !totalElemento) return;

  const carrinho = lerCarrinho();
  const itens = Object.entries(carrinho).filter(([, quantidade]) => quantidade > 0);
  let total = 0;

  if (itens.length === 0) {
    area.innerHTML = '<p class="vazio">Você ainda não escolheu nada.</p>';
  } else {
    area.innerHTML = itens.map(([indice, quantidade]) => {
      const produto = produtos[indice];
      total += produto.preco * quantidade;
      return `
        <div class="item-pedido">
          <div>
            <strong>${produto.nome}</strong>
            <span>${dinheiro(produto.preco)} cada</span>
          </div>
          <div class="quantidade">
            <button type="button" data-acao="diminuir" data-indice="${indice}" aria-label="Diminuir ${produto.nome}">-</button>
            <span>${quantidade}</span>
            <button type="button" data-acao="aumentar" data-indice="${indice}" aria-label="Aumentar ${produto.nome}">+</button>
          </div>
        </div>
      `;
    }).join('');
  }

  totalElemento.textContent = dinheiro(total);
}

document.addEventListener('click', (evento) => {
  const botaoAdicionar = evento.target.closest('[data-adicionar]');
  if (botaoAdicionar) {
    adicionarProduto(botaoAdicionar.dataset.adicionar);
    botaoAdicionar.textContent = 'Adicionado';
    setTimeout(() => { botaoAdicionar.textContent = 'Adicionar'; }, 1200);
    mostrarCarrinho();
    return;
  }

  const botaoQuantidade = evento.target.closest('[data-acao]');
  if (!botaoQuantidade) return;
  const carrinho = lerCarrinho();
  const indice = botaoQuantidade.dataset.indice;
  carrinho[indice] += botaoQuantidade.dataset.acao === 'aumentar' ? 1 : -1;
  if (carrinho[indice] <= 0) delete carrinho[indice];
  salvarCarrinho(carrinho);
  mostrarCarrinho();
});

document.querySelector('#form-pedido')?.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const carrinho = lerCarrinho();
  const total = Object.entries(carrinho).reduce((soma, [indice, quantidade]) => soma + produtos[indice].preco * quantidade, 0);
  const mensagem = document.querySelector('#mensagem');
  const nome = alunoLogado.nome || 'Aluno';
  const turma = document.querySelector('#turma').value;
  const sala = document.querySelector('#sala').value;

  if (total === 0) {
    mensagem.textContent = 'Adicione pelo menos um produto ao pedido.';
    return;
  }

  const alunoAtual = JSON.parse(sessionStorage.getItem('aluno') || '{}');
  const itensPedido = Object.entries(carrinho).map(([indice, quantidade]) => `${produtos[indice].nome} (${quantidade}x)`).join(', ');
  BancoCantina.adicionar('pedidos', {
    nome: alunoAtual.nome || nome,
    turma: turma || alunoAtual.turma || 'Não informada',
    sala,
    itens: itensPedido,
    total,
    data: new Date().toISOString()
  });
  mensagem.textContent = `Pedido de ${nome} confirmado. Total: ${dinheiro(total)}. Retire no próximo intervalo.`;
  BancoCantina.apagar('carrinho');
  mostrarCarrinho();
  atualizarContador({});
});

mostrarProdutos();
mostrarCarrinho();
atualizarContador();

const campoTurma = document.querySelector('#turma');
if (campoTurma && alunoLogado.turma) {
  campoTurma.value = alunoLogado.turma;
}
