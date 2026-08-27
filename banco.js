const BancoCantina = {
  chaves: {
    usuarios: 'cantina-usuarios',
    pedidos: 'cantina-pedidos',
    carrinho: 'cantina-carrinho',
    contas: 'cantina-contas-alunos'
  },

  ler(nome, padrao = []) {
    try {
      return JSON.parse(localStorage.getItem(this.chaves[nome])) || padrao;
    } catch (erro) {
      return padrao;
    }
  },

  salvar(nome, dados) {
    localStorage.setItem(this.chaves[nome], JSON.stringify(dados));
  },

  adicionar(nome, registro) {
    const dados = this.ler(nome);
    dados.push(registro);
    this.salvar(nome, dados);
  },

  apagar(nome) {
    localStorage.removeItem(this.chaves[nome]);
  }
};
