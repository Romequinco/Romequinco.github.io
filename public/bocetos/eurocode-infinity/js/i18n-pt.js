// Eurocode Infinity · textos da interface em português europeu (pt-PT).
// Carrega-se antes de js/main.js, que os junta aos textos base (mesmas chaves).
window.ECI_I18N = {
  add: 'Adicionar',
  added: 'Adicionado',
  pedido: 'A minha encomenda',
  mas: (n) => `Ver mais produtos (${n})`,
  lines: (n) => `${n} linha${n === 1 ? '' : 's'}`,
  msgHead: 'Gostaria de um orçamento para:',
  falta: (x, m) => `Faltam ${x} para a encomenda mínima de ${m} sem IVA.`,
  alcanzado: 'Encomenda mínima atingida.',
  sent: 'Obrigado. O formulário ainda não está ligado: escreva-nos ou telefone-nos e respondemos em menos de 24 horas úteis.',
  invalid: 'Verifique os campos obrigatórios assinalados no formulário.',
  revisa: 'Verifique este campo.',
  largo: (n) => `Este campo é demasiado longo (máximo de ${n} caracteres).`,
  email: 'Escreva um e-mail válido, por exemplo nome@empresa.pt.',
  tel: 'Escreva um número de telefone válido, de 9 a 15 algarismos.',
  cif: 'Esse número não parece válido. Indique o NIF-IVA com o código do país (por exemplo, PT123456789) ou deixe o campo em branco.',
  limite: 'Já enviou vários pedidos a partir desta página. Se precisar de mais alguma coisa, telefone-nos ou escreva-nos por e-mail.',
  ok: 'Obrigado. Recebemos o seu pedido e respondemos em menos de 24 horas úteis.',
  error: 'Não foi possível enviar o seu pedido. Tente novamente dentro de alguns minutos ou escreva-nos por e-mail.',
  quitarUno: 'Retirar uma unidade: ',
  anadirUno: 'Adicionar uma unidade: '
};
