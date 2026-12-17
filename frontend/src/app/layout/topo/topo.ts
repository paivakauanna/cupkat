import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IdiomaService } from '../../i18n/idioma';
import { SacolaService } from '../../sacola/sacola';
import { Textos } from '../../i18n/textos';

// Um link do menu. "pronta: false" mostra a etiqueta "em breve".
interface ItemMenu {
  rota: string;
  chave: keyof Textos['menu'];
  pronta: boolean;
}

@Component({
  selector: 'app-topo',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './topo.html',
  styleUrl: './topo.scss',
  host: {
    // a tecla Esc fecha o menu
    '(document:keydown.escape)': 'fecharMenu()'
  }
})
export class Topo {
  protected readonly i18n = inject(IdiomaService);

  // Quantidade de itens na sacola (a bolinha no ícone)
  protected readonly itensNaSacola = inject(SacolaService).quantidade;

  // Menu retrátil: aberto ou fechado
  protected readonly menuAberto = signal(false);

  protected readonly itensMenu: ItemMenu[] = [
    { rota: '/home', chave: 'home', pronta: true },
    { rota: '/cardapio', chave: 'cardapio', pronta: true },
    { rota: '/loja', chave: 'loja', pronta: true },
    { rota: '/pedidos', chave: 'pedidos', pronta: true },
    { rota: '/contato', chave: 'contato', pronta: true },
  ];

  abrirMenu(): void {
    this.menuAberto.set(true);
  }

  alternarMenu(): void {
    this.menuAberto.update((aberto) => !aberto);
  }

  fecharMenu(): void {
    this.menuAberto.set(false);
  }
}
