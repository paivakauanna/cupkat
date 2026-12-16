import { Routes } from '@angular/router';
import { Intro } from './pages/intro/intro';
import { Moldura } from './layout/moldura/moldura';
import { Home } from './pages/home/home';

export const routes: Routes = [
  // Entrada: só o gatinho se desenhando, sem topo nem rodapé
  { path: '', component: Intro, title: 'Cupkat · Purrfect Bakery' },

  // Páginas da loja: todas dentro da moldura (topo + rodapé)
  {
    path: '',
    component: Moldura,
    children: [
      { path: 'home', component: Home, title: 'Home · Cupkat' }
      // aqui vão entrar: cardapio, sacola, checkout...
    ]
  },

  // Endereço que não existe volta para a entrada (a página 404 entra depois)
  { path: '**', redirectTo: '' }
];
