import { Routes } from '@angular/router';
import { Intro } from './pages/intro/intro';
import { Moldura } from './layout/moldura/moldura';
import { Home } from './pages/home/home';
import { precisaDeLogin } from './conta/conta';
import { precisaDeAdmin } from './admin/admin';

// As páginas (menos a entrada e a Home) só são baixadas quando a pessoa abre:
// o site carrega mais rápido na primeira visita ("lazy loading").
export const routes: Routes = [
  // Entrada: só o gatinho se desenhando, sem topo nem rodapé
  { path: '', component: Intro, title: 'Cupkat · Purrfect Bakery' },

  // Painel admin: só para a equipe, com o menu próprio (sem o topo e o rodapé da loja)
  {
    path: 'admin',
    loadComponent: () => import('./layout/admin-moldura/admin-moldura').then((m) => m.AdminMoldura),
    canActivate: [precisaDeAdmin],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'pedidos' },
      { path: 'pedidos', loadComponent: () => import('./pages/admin-pedidos/admin-pedidos').then((m) => m.AdminPedidos), title: 'Pedidos · Admin Cupkat' },
      { path: 'produtos', loadComponent: () => import('./pages/admin-produtos/admin-produtos').then((m) => m.AdminProdutos), title: 'Produtos · Admin Cupkat' },
      { path: 'mensagens', loadComponent: () => import('./pages/admin-mensagens/admin-mensagens').then((m) => m.AdminMensagens), title: 'Mensagens · Admin Cupkat' }
    ]
  },

  // Páginas da loja: todas dentro da moldura (topo + rodapé)
  {
    path: '',
    component: Moldura,
    children: [
      { path: 'home', component: Home, title: 'Home · Cupkat' },
      { path: 'cardapio', loadComponent: () => import('./pages/cardapio/cardapio').then((m) => m.Cardapio), title: 'Cardápio · Cupkat' },
      // :slug é a parte variável do endereço (/produto/latte-ronron)
      { path: 'produto/:slug', loadComponent: () => import('./pages/produto/produto').then((m) => m.ProdutoPagina), title: 'Cupkat' },
      { path: 'sacola', loadComponent: () => import('./pages/sacola/sacola').then((m) => m.Sacola), title: 'Sacola · Cupkat' },
      { path: 'checkout', loadComponent: () => import('./pages/checkout/checkout').then((m) => m.Checkout), title: 'Finalizar pedido · Cupkat' },
      // Só usada enquanto não há chave da Mollie no .env
      { path: 'pagamento-simulado/:code', loadComponent: () => import('./pages/pagamento-simulado/pagamento-simulado').then((m) => m.PagamentoSimulado), title: 'Pagamento · Cupkat' },
      // A Mollie manda o cliente de volta para cá depois de pagar
      { path: 'pedido/:code', loadComponent: () => import('./pages/pedido/pedido').then((m) => m.PedidoPagina), title: 'Seu pedido · Cupkat' },
      // O link do e-mail "esqueci minha senha" abre aqui
      { path: 'redefinir-senha', loadComponent: () => import('./pages/redefinir-senha/redefinir-senha').then((m) => m.RedefinirSenha), title: 'Senha nova · Cupkat' },
      { path: 'entrar', loadComponent: () => import('./pages/entrar/entrar').then((m) => m.Entrar), title: 'Entrar · Cupkat' },
      // Só com login (o "guard" manda para Entrar e volta depois)
      { path: 'conta', loadComponent: () => import('./pages/conta/conta').then((m) => m.ContaPagina), canActivate: [precisaDeLogin], title: 'Minha conta · Cupkat' },
      { path: 'conta/pedidos/:code', loadComponent: () => import('./pages/conta-pedido/conta-pedido').then((m) => m.ContaPedido), canActivate: [precisaDeLogin], title: 'Pedido · Cupkat' },
      { path: 'pedidos', redirectTo: 'conta' },
      { path: 'loja', loadComponent: () => import('./pages/loja/loja').then((m) => m.Loja), title: 'Nossa loja · Cupkat' },
      { path: 'contato', loadComponent: () => import('./pages/contato/contato').then((m) => m.Contato), title: 'Fale conosco · Cupkat' },
      // /politicas?aba=termos abre direto nos termos de uso
      { path: 'politicas', loadComponent: () => import('./pages/politicas/politicas').then((m) => m.Politicas), title: 'Políticas · Cupkat' },
      // Endereço que não existe: página 404 (sempre por último)
      { path: '**', loadComponent: () => import('./pages/nao-encontrada/nao-encontrada').then((m) => m.NaoEncontrada), title: 'Página não encontrada · Cupkat' }
    ]
  }
];
