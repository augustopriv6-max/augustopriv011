const formularioLogin = document.querySelector('#form-login');
const erroLogin = document.querySelector('#erro-login');
const formularioAdmin = document.querySelector('#form-login-admin');
const erroAdmin = document.querySelector('#erro-admin-login');

formularioLogin.addEventListener('submit', (evento) => {
  evento.preventDefault();

  const login = document.querySelector('#login-aluno').value.trim();
  const senha = document.querySelector('#senha-aluno').value;

  const contas = BancoCantina.ler('contas');
  const conta = contas.find((item) => item.login === login && item.senha === senha);

  if (!conta) {
    erroLogin.textContent = 'Login ou senha inválidos. Procure a administração.';
    return;
  }

  BancoCantina.adicionar('usuarios', { nome: conta.nome, turma: conta.turma, data: new Date().toISOString() });
  sessionStorage.setItem('aluno', JSON.stringify({ nome: conta.nome, turma: conta.turma, login: conta.login }));
  window.location.href = 'index.html?entrada=1';
});

formularioAdmin.addEventListener('submit', (evento) => {
  evento.preventDefault();

  if (document.querySelector('#senha-admin-login').value !== '123') {
    erroAdmin.textContent = 'Senha incorreta.';
    return;
  }

  sessionStorage.setItem('admin-logado', 'true');
  window.location.href = 'admin.html';
});
