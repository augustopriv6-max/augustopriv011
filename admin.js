const senhaAdmin = '123';
const loginAdmin = document.querySelector('#login-admin');
const painelAdmin = document.querySelector('#painel-admin');
const navegacao = performance.getEntriesByType('navigation')[0];
const recarregouPagina = navegacao?.type === 'reload' || performance.navigation?.type === 1;
const turmasEscolares = [
  ...Array.from({ length: 9 }, (_, indice) => `${indice + 1}º Fundamental`),
  ...Array.from({ length: 3 }, (_, indice) => `${indice + 1}º Médio`)
];

if (recarregouPagina) {
  sessionStorage.removeItem('admin-logado');
  window.location.href = 'login.html';
}

function dinheiro(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function dataFormatada(data) {
  return new Date(data).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

function atualizarFiltroTurmas(usuarios, pedidos) {
  const filtro = document.querySelector('#filtro-turma');
  const turmaAtual = filtro.value;
  filtro.innerHTML = '<option value="todas">Todas as turmas</option>' + turmasEscolares.map((turma) => `<option value="${turma}">${turma}</option>`).join('');
  filtro.value = turmasEscolares.includes(turmaAtual) ? turmaAtual : 'todas';
}

function correspondeAoFiltro(turma, filtro) {
  if (filtro === 'todas') return true;
  return turma.toLowerCase().includes(filtro.toLowerCase());
}

function preencherTurmas() {
  document.querySelector('#nova-turma').innerHTML = '<option value="">Selecione a turma</option>' + turmasEscolares.map((turma) => `<option>${turma}</option>`).join('');
}

function mostrarContas() {
  const contas = BancoCantina.ler('contas');
  document.querySelector('#tabela-contas').innerHTML = contas.length ? contas.map((conta) => `
    <tr><td>${conta.nome}</td><td>${conta.login}</td><td>${conta.turma}</td></tr>
  `).join('') : '<tr><td colspan="3">Nenhuma conta cadastrada.</td></tr>';
}

function abrirAba(nomeAba) {
  document.querySelectorAll('.aba-admin').forEach((aba) => {
    const ativa = aba.dataset.aba === nomeAba;
    aba.classList.toggle('ativa', ativa);
    aba.setAttribute('aria-selected', ativa);
  });

  document.querySelectorAll('.painel-admin-aba').forEach((painel) => {
    painel.hidden = painel.dataset.painel !== nomeAba;
  });
}

abrirAba('pedidos');

function mostrarPainel() {
  const usuarios = BancoCantina.ler('usuarios');
  const pedidos = BancoCantina.ler('pedidos');
  atualizarFiltroTurmas(usuarios, pedidos);
  mostrarContas();
  const turmaSelecionada = document.querySelector('#filtro-turma').value;
  const usuariosFiltrados = usuarios.filter((usuario) => correspondeAoFiltro(usuario.turma, turmaSelecionada));
  const pedidosFiltrados = pedidos.filter((pedido) => correspondeAoFiltro(pedido.turma, turmaSelecionada));
  const valorTotal = pedidosFiltrados.reduce((total, pedido) => total + pedido.total, 0);

  document.querySelector('#total-usuarios').textContent = usuariosFiltrados.length;
  document.querySelector('#total-pedidos').textContent = pedidosFiltrados.length;
  document.querySelector('#valor-pedidos').textContent = dinheiro(valorTotal);
  document.querySelector('#tabela-usuarios').innerHTML = usuariosFiltrados.length ? usuariosFiltrados.map((usuario) => `
    <tr><td>${usuario.nome}</td><td>${usuario.turma}</td><td>${dataFormatada(usuario.data)}</td></tr>
  `).join('') : '<tr><td colspan="3">Nenhum acesso registrado.</td></tr>';
  document.querySelector('#tabela-pedidos').innerHTML = pedidosFiltrados.length ? pedidosFiltrados.map((pedido) => `
    <tr><td>${pedido.nome}</td><td>${pedido.turma}</td><td>${pedido.sala || 'Não informada'}</td><td>${pedido.itens}</td><td>${dinheiro(pedido.total)}</td><td>${dataFormatada(pedido.data)}</td></tr>
  `).join('') : '<tr><td colspan="6">Nenhum pedido realizado.</td></tr>';
}

function abrirPainel() {
  loginAdmin.hidden = true;
  painelAdmin.hidden = false;
  mostrarPainel();
}

if (sessionStorage.getItem('admin-logado') === 'true') {
  abrirPainel();
}

document.querySelector('#form-admin').addEventListener('submit', (evento) => {
  evento.preventDefault();
  const senha = document.querySelector('#senha-admin').value;
  const erro = document.querySelector('#erro-admin');

  if (senha !== senhaAdmin) {
    erro.textContent = 'Senha incorreta.';
    return;
  }

  sessionStorage.setItem('admin-logado', 'true');
  erro.textContent = '';
  abrirPainel();
});

document.querySelector('#sair-admin').addEventListener('click', () => {
  sessionStorage.removeItem('admin-logado');
  painelAdmin.hidden = true;
  loginAdmin.hidden = false;
  document.querySelector('#senha-admin').value = '';
});

document.querySelectorAll('.aba-admin').forEach((aba) => {
  aba.addEventListener('click', () => abrirAba(aba.dataset.aba));
});

document.querySelector('#atualizar-painel').addEventListener('click', mostrarPainel);
document.querySelector('#filtro-turma').addEventListener('change', mostrarPainel);

document.querySelector('#limpar-acessos').addEventListener('click', () => {
  if (!window.confirm('Deseja apagar todos os acessos registrados?')) return;
  BancoCantina.apagar('usuarios');
  mostrarPainel();
});

document.querySelector('#limpar-pedidos').addEventListener('click', () => {
  if (!window.confirm('Deseja apagar todos os pedidos registrados?')) return;
  BancoCantina.apagar('pedidos');
  mostrarPainel();
});

document.querySelector('#form-nova-conta').addEventListener('submit', (evento) => {
  evento.preventDefault();
  const contas = BancoCantina.ler('contas');
  const login = document.querySelector('#novo-login').value.trim();
  const mensagem = document.querySelector('#mensagem-conta');

  if (contas.some((conta) => conta.login.toLowerCase() === login.toLowerCase())) {
    mensagem.textContent = 'Este login já está cadastrado.';
    return;
  }

  BancoCantina.adicionar('contas', {
    nome: document.querySelector('#novo-nome').value.trim(),
    login,
    turma: document.querySelector('#nova-turma').value,
    senha: document.querySelector('#nova-senha').value
  });
  mensagem.textContent = 'Acesso cadastrado com sucesso.';
  evento.target.reset();
  mostrarContas();
});

document.querySelector('#form-alterar-senha').addEventListener('submit', (evento) => {
  evento.preventDefault();
  const contas = BancoCantina.ler('contas');
  const login = document.querySelector('#login-alterar').value.trim();
  const conta = contas.find((item) => item.login.toLowerCase() === login.toLowerCase());
  const mensagem = document.querySelector('#mensagem-senha');

  if (!conta) {
    mensagem.textContent = 'Login não encontrado.';
    return;
  }

  conta.senha = document.querySelector('#senha-alterar').value;
  BancoCantina.salvar('contas', contas);
  mensagem.textContent = 'Senha alterada com sucesso.';
  evento.target.reset();
});

preencherTurmas();
