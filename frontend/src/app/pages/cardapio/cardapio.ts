import { httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATEGORIAS, Categoria, Produto } from '../../cardapio/produto';
import { formatarPreco } from '../../cardapio/preco';
import { IdiomaService } from '../../i18n/idioma';

type FiltroCategoria = 'todos' | Categoria;
type FiltroDieta = 'todos' | 'vegan' | 'vegetarian' | 'naoVegano';
type FiltroPreco = 'todos' | 'ate' | 'meio' | 'acima';
type Ordem = 'casa' | 'menor' | 'maior';

@Component({
  selector: 'app-cardapio',
  imports: [RouterLink],
  templateUrl: './cardapio.html',
  styleUrl: './cardapio.scss'
})
export class Cardapio {
  protected readonly i18n = inject(IdiomaService);

  // Busca os produtos no backend. Quando o idioma muda, busca de novo sozinho.
  protected readonly produtos = httpResource<Produto[]>(
    () => `/api/products?lang=${this.i18n.idioma()}`,
    { defaultValue: [] }
  );

  // ----- O que a pessoa escolheu na tela -----
  protected readonly categoria = signal<FiltroCategoria>('todos');
  protected readonly dieta = signal<FiltroDieta>('todos');
  protected readonly preco = signal<FiltroPreco>('todos');
  protected readonly ordem = signal<Ordem>('casa');
  protected readonly filtrosAbertos = signal(false);
  protected readonly ordemAberta = signal(false);
  protected readonly avisoVisivel = signal(true);
  protected readonly promoAtual = signal(0);

  // Listas usadas para desenhar os botões
  protected readonly categorias: FiltroCategoria[] = ['todos', ...CATEGORIAS];
  protected readonly dietas: FiltroDieta[] = ['todos', 'vegan', 'vegetarian', 'naoVegano'];
  protected readonly precos: FiltroPreco[] = ['todos', 'ate', 'meio', 'acima'];
  protected readonly ordens: Ordem[] = ['casa', 'menor', 'maior'];

  // ----- Tudo abaixo é "computed": recalcula sozinho quando algo acima muda -----

  // Produtos que passam nos filtros de dieta e preço, na ordem escolhida
  protected readonly filtrados = computed(() => {
    const [limiteBaixo, limiteAlto] = this.i18n.t().cardapio.limites;
    const dieta = this.dieta();
    const preco = this.preco();

    const lista = this.produtos.value().filter((p) => {
      const dietaOk =
        dieta === 'todos' ||
        (dieta === 'vegan' && p.diet === 'vegan') ||
        (dieta === 'vegetarian' && p.diet !== 'meat') || // quem é vegano também é vegetariano
        (dieta === 'naoVegano' && p.diet !== 'vegan');
      const precoOk =
        preco === 'todos' ||
        (preco === 'ate' && p.price <= limiteBaixo) ||
        (preco === 'meio' && p.price > limiteBaixo && p.price <= limiteAlto) ||
        (preco === 'acima' && p.price > limiteAlto);
      return dietaOk && precoOk;
    });

    if (this.ordem() === 'menor') return [...lista].sort((a, b) => a.price - b.price);
    if (this.ordem() === 'maior') return [...lista].sort((a, b) => b.price - a.price);
    return lista; // "sugestão da casa": a ordem que veio do banco
  });

  // As seções do cardápio (uma por categoria), sem as que ficaram vazias
  protected readonly secoes = computed(() => {
    const escolhida = this.categoria();
    const visiveis = escolhida === 'todos' ? CATEGORIAS : [escolhida];
    return visiveis
      .map((slug) => ({ slug, itens: this.filtrados().filter((p) => p.category === slug) }))
      .filter((secao) => secao.itens.length > 0);
  });

  protected readonly quantidade = computed(() =>
    this.secoes().reduce((total, secao) => total + secao.itens.length, 0)
  );

  // Quantos filtros (dieta e preço) estão ligados: aparece na bolinha do botão "Filtros"
  protected readonly filtrosAtivos = computed(
    () => (this.dieta() !== 'todos' ? 1 : 0) + (this.preco() !== 'todos' ? 1 : 0)
  );

  protected readonly temFiltro = computed(() => this.filtrosAtivos() > 0 || this.ordem() !== 'casa');

  // Com uma categoria ou um filtro escolhido, os produtos aparecem todos em grade.
  // No cardápio completo ("Tudo"), cada seção é um carrossel.
  protected readonly emGrade = computed(() => this.categoria() !== 'todos' || this.temFiltro());

  // O banner de promoções só aparece no cardápio completo, sem filtros
  protected readonly mostrarPromos = computed(() => this.categoria() === 'todos' && !this.temFiltro());

  protected readonly promo = computed(() => {
    const lista = this.i18n.t().cardapio.promos;
    return lista[this.promoAtual() % lista.length];
  });

  // "12 produtos" / "1 produto"
  protected textoQuantidade(n: number): string {
    const t = this.i18n.t().cardapio;
    return `${n} ${n === 1 ? t.produto : t.produtos}`;
  }

  protected formatarPreco(produto: Produto): string {
    return formatarPreco(produto.price, produto.currency, this.i18n.idioma());
  }

  // ----- Ações dos botões -----

  // Atalhos da barra: clicar de novo desliga
  protected alternarDieta(valor: FiltroDieta): void {
    this.dieta.update((atual) => (atual === valor ? 'todos' : valor));
  }

  protected alternarPreco(valor: FiltroPreco): void {
    this.preco.update((atual) => (atual === valor ? 'todos' : valor));
  }

  protected escolherOrdem(valor: Ordem): void {
    this.ordem.set(valor);
    this.ordemAberta.set(false);
  }

  protected limparFiltros(): void {
    this.dieta.set('todos');
    this.preco.set('todos');
    this.ordem.set('casa');
  }

  // Setas de patinha: rolam o carrossel uma "tela" para o lado
  protected rolar(trilho: HTMLElement, direcao: 1 | -1): void {
    trilho.scrollBy({ left: direcao * trilho.clientWidth, behavior: 'smooth' });
  }

  protected mudarPromo(passo: number): void {
    const total = this.i18n.t().cardapio.promos.length;
    this.promoAtual.update((atual) => (atual + passo + total) % total);
  }
}
