import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, input, linkedSignal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { formatarPreco } from '../../cardapio/preco';
import { CATEGORIAS, Opcao, Produto, ProdutoDetalhe } from '../../cardapio/produto';
import { IdiomaService } from '../../i18n/idioma';
import { SacolaService } from '../../sacola/sacola';

@Component({
  selector: 'app-produto-pagina',
  imports: [RouterLink],
  templateUrl: './produto.html',
  styleUrl: './produto.scss'
})
export class ProdutoPagina {
  protected readonly i18n = inject(IdiomaService);
  private readonly titulo = inject(Title);
  private readonly sacola = inject(SacolaService);

  // O pedaço do endereço depois de /produto/ (ex.: latte-ronron). Vem da rota.
  readonly slug = input.required<string>();

  // O produto desta página, com todos os detalhes.
  // Busca de novo sozinho quando o endereço ou o idioma mudam.
  protected readonly produto = httpResource<ProdutoDetalhe>(
    () => `/api/products/${this.slug()}?lang=${this.i18n.idioma()}`
  );

  // O cardápio inteiro, para montar o "Combina com"
  private readonly cardapio = httpResource<Produto[]>(
    () => `/api/products?lang=${this.i18n.idioma()}`,
    { defaultValue: [] }
  );

  // Só dá para ler value() quando a busca deu certo; senão, devolve undefined
  private readonly atual = computed(() => (this.produto.hasValue() ? this.produto.value() : undefined));

  // As opções separadas por tipo
  protected readonly tamanhos = computed(() => this.opcoes('size'));
  protected readonly leites = computed(() => this.opcoes('milk'));
  protected readonly extras = computed(() => this.opcoes('extra'));

  // ----- O que a pessoa escolheu -----
  // "linkedSignal": volta para o padrão quando abre outro produto
  // (trocar de idioma não apaga a escolha, porque os códigos continuam os mesmos)
  private readonly codigosTamanho = computed(() => this.tamanhos().map((o) => o.code).join());
  private readonly codigosLeite = computed(() => this.leites().map((o) => o.code).join());

  protected readonly tamanho = linkedSignal({
    source: this.codigosTamanho,
    // o padrão é o tamanho sem acréscimo (o M, o Simples...)
    computation: () => (this.tamanhos().find((o) => o.price === 0) ?? this.tamanhos()[0])?.code
  });
  protected readonly leite = linkedSignal({
    source: this.codigosLeite,
    computation: () => (this.leites().find((o) => o.price === 0) ?? this.leites()[0])?.code
  });
  protected readonly extrasEscolhidos = linkedSignal<string, string[]>({
    source: this.slug,
    computation: () => []
  });
  protected readonly quantidade = linkedSignal({ source: this.slug, computation: () => 1 });
  protected readonly fotoAtual = linkedSignal({ source: this.slug, computation: () => 0 });
  protected readonly avisoSacola = linkedSignal({ source: this.slug, computation: () => false });

  // 404 = esse produto não existe
  protected readonly naoExiste = computed(() => {
    const erro = this.produto.error() as { status?: number } | undefined;
    return erro?.status === 404;
  });

  // Preço de 1 unidade com as opções escolhidas
  private readonly precoUnitario = computed(() => {
    const p = this.atual();
    if (!p) return 0;
    const escolhidas = (p.options ?? []).filter(
      (o) => o.code === this.tamanho() || o.code === this.leite() || this.extrasEscolhidos().includes(o.code)
    );
    const soma = escolhidas.reduce((total, o) => total + o.price, p.price);
    return Math.round(soma * 100) / 100; // evita 14.000000001
  });

  protected readonly total = computed(() => {
    const p = this.atual();
    return p ? this.preco(this.precoUnitario() * this.quantidade(), p) : '';
  });

  // Galeria: a foto principal + 3 miniaturas.
  // Primeiro entram as fotos extras do produto; se faltar, completa com fotos da loja.
  protected readonly fotos = computed(() => {
    const p = this.atual();
    if (!p) return [];
    const bebida = p.category === 'cafes' || p.category === 'gelados';
    const daLoja = (bebida ? ['dia2', 'dia6', 'dia5'] : ['dia3', 'dia1', 'dia5']).map((f) => `${f}.jpg`);
    const extras = [...(p.gallery ?? []), ...daLoja].slice(0, 3);
    return [p.image, ...extras].map((f) => 'img/' + f);
  });

  // Fotos do próprio produto (a principal e as extras) mostram o nome dele no texto alternativo
  protected readonly fotoDoProduto = computed(() => this.fotoAtual() <= (this.atual()?.gallery?.length ?? 0));

  // ("?? []" protege a página se o backend ainda for a versão antiga, sem esses campos)
  protected readonly alergenos = computed(() => this.atual()?.allergens ?? []);

  // Tabela nutricional
  protected readonly nutricao = computed(() => {
    const p = this.atual();
    if (!p) return [];
    const n = p.nutrition;
    if (!n) return [];
    const rotulo = this.i18n.t().produto.nutrientes;
    const num = (v: number) => v.toLocaleString(this.local());
    return [
      { nome: rotulo.kcal, valor: `${n.kcal} kcal` },
      { nome: rotulo.carbs, valor: `${num(n.carbsG)} g` },
      { nome: rotulo.sugars, valor: `${num(n.sugarsG)} g` },
      { nome: rotulo.protein, valor: `${num(n.proteinG)} g` },
      { nome: rotulo.fat, valor: `${num(n.fatG)} g` },
      { nome: rotulo.saturated, valor: `${num(n.saturatedFatG)} g` },
      { nome: rotulo.sodium, valor: `${n.sodiumMg} mg` },
      { nome: rotulo.caffeine, valor: `${p.caffeineMg} mg` }
    ];
  });

  // Um produto de cada outra categoria, dando preferência aos favoritos
  protected readonly combinaCom = computed(() => {
    const p = this.atual();
    if (!p) return [];
    return CATEGORIAS.filter((c) => c !== p.category)
      .map((c) => {
        const daCategoria = this.cardapio.value().filter((item) => item.category === c);
        return daCategoria.find((item) => item.favorite) ?? daCategoria[0];
      })
      .filter((item): item is Produto => !!item);
  });

  constructor() {
    // O nome do produto aparece na aba do navegador
    effect(() => {
      const p = this.atual();
      if (p) this.titulo.setTitle(`${p.name} · Cupkat`);
    });
  }

  private opcoes(tipo: Opcao['kind']): Opcao[] {
    return this.atual()?.options?.filter((o) => o.kind === tipo) ?? [];
  }

  private local(): string {
    return { pt: 'pt-BR', en: 'en-IE', es: 'es-ES', nl: 'nl-NL' }[this.i18n.idioma()];
  }

  protected preco(valor: number, p: Produto): string {
    return formatarPreco(valor, p.currency, this.i18n.idioma());
  }

  // "+ R$ 2,00" para mostrar ao lado de uma opção (nada quando é grátis)
  protected acrescimo(o: Opcao, p: Produto): string {
    return o.price > 0 ? '+ ' + this.preco(o.price, p) : '';
  }

  // Troca o {n} de um texto pelo número
  protected com(texto: string, n: number | null): string {
    return texto.replace('{n}', String(n ?? ''));
  }

  protected alternarExtra(code: string): void {
    this.extrasEscolhidos.update((lista) =>
      lista.includes(code) ? lista.filter((c) => c !== code) : [...lista, code]
    );
  }

  protected mudarQuantidade(passo: number): void {
    this.quantidade.update((q) => Math.min(20, Math.max(1, q + passo)));
  }

  // Coloca na sacola com as opções escolhidas e mostra o aviso com o link
  protected adicionar(): void {
    const opcoes = [this.tamanho(), this.leite(), ...this.extrasEscolhidos()].filter((c): c is string => !!c);
    this.sacola.adicionar(this.slug(), opcoes, this.quantidade());
    this.avisoSacola.set(true);
  }

  protected rolar(trilho: HTMLElement, direcao: 1 | -1): void {
    trilho.scrollBy({ left: direcao * trilho.clientWidth, behavior: 'smooth' });
  }
}
