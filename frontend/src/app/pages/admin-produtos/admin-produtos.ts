import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { NOME_CATEGORIA, NOME_DIETA, ProdutoAdmin } from '../../admin/admin';
import { formatarPreco } from '../../cardapio/preco';

// Painel admin · Produtos: pausar, mudar preço e o selo de favorito
@Component({
  selector: 'app-admin-produtos',
  imports: [FormsModule],
  templateUrl: './admin-produtos.html',
  styleUrl: './admin-produtos.scss'
})
export class AdminProdutos {
  private readonly http = inject(HttpClient);

  protected readonly categorias = ['todos', ...Object.keys(NOME_CATEGORIA)];
  protected readonly nomeCategoria: Record<string, string> = { todos: 'Tudo', ...NOME_CATEGORIA };
  protected readonly nomeDieta = NOME_DIETA;

  protected readonly lista = httpResource<ProdutoAdmin[]>(() => '/api/admin/products');
  protected readonly produtos = computed(() => (this.lista.hasValue() ? this.lista.value() : []));

  protected readonly categoria = signal('todos');
  protected readonly busca = signal('');
  protected readonly selecionado = signal<string | null>(null);

  // O formulário de edição (uma cópia, para dar para desistir)
  protected readonly form = signal({ priceBrl: 0, priceEur: 0, favorite: false, active: true });
  protected readonly salvando = signal(false);
  protected readonly aviso = signal<{ tipo: 'ok' | 'erro'; texto: string } | null>(null);

  protected readonly filtrados = computed(() => {
    const q = this.busca().trim().toLowerCase();
    return this.produtos().filter((p) =>
      (this.categoria() === 'todos' || p.category === this.categoria()) &&
      (!q || p.name.toLowerCase().includes(q)));
  });

  protected readonly ativos = computed(() => this.produtos().filter((p) => p.active).length);
  protected readonly atual = computed(() => this.produtos().find((p) => p.slug === this.selecionado()));

  protected contar(cat: string): number {
    return cat === 'todos' ? this.produtos().length : this.produtos().filter((p) => p.category === cat).length;
  }

  protected escolher(p: ProdutoAdmin): void {
    this.selecionado.set(p.slug);
    this.form.set({ priceBrl: p.priceBrl, priceEur: p.priceEur, favorite: p.favorite, active: p.active });
    this.aviso.set(null);
    if (window.matchMedia?.('(max-width: 1100px)').matches) {
      setTimeout(() => document.getElementById('editar')?.scrollIntoView({ behavior: 'smooth' }));
    }
  }

  protected mudar<K extends 'priceBrl' | 'priceEur' | 'favorite' | 'active'>(campo: K, valor: unknown): void {
    this.form.update((f) => ({ ...f, [campo]: valor }));
  }

  // O botão liga/desliga da lista salva na hora
  protected async alternar(p: ProdutoAdmin, evento: Event): Promise<void> {
    evento.stopPropagation();
    await this.enviar(p.slug, { active: !p.active }, p.active ? `${p.name} saiu do cardápio.` : `${p.name} voltou para o cardápio.`);
  }

  protected async salvar(): Promise<void> {
    const p = this.atual();
    if (!p) return;
    const f = this.form();
    if (!(f.priceBrl >= 0.5 && f.priceBrl <= 999.99 && f.priceEur >= 0.5 && f.priceEur <= 999.99)) {
      this.aviso.set({ tipo: 'erro', texto: 'Os preços precisam ficar entre 0,50 e 999,99.' });
      return;
    }
    await this.enviar(p.slug, {
      priceBrl: Math.round(f.priceBrl * 100) / 100,
      priceEur: Math.round(f.priceEur * 100) / 100,
      favorite: f.favorite,
      active: f.active
    }, 'Salvo! Já aparece assim na loja.');
  }

  private async enviar(slug: string, mudancas: Partial<ProdutoAdmin>, ok: string): Promise<void> {
    this.salvando.set(true);
    this.aviso.set(null);
    try {
      const novo = await firstValueFrom(this.http.patch<ProdutoAdmin>(`/api/admin/products/${slug}`, mudancas));
      this.lista.update((lista) => lista?.map((p) => (p.slug === slug ? novo : p)));
      if (this.selecionado() === slug) {
        this.form.set({ priceBrl: novo.priceBrl, priceEur: novo.priceEur, favorite: novo.favorite, active: novo.active });
      }
      this.aviso.set({ tipo: 'ok', texto: ok });
    } catch {
      this.aviso.set({ tipo: 'erro', texto: 'Não deu para salvar. Tente de novo.' });
    } finally {
      this.salvando.set(false);
    }
  }

  protected brl(v: number): string {
    return formatarPreco(v, 'BRL', 'pt');
  }

  protected eur(v: number): string {
    return formatarPreco(v, 'EUR', 'pt');
  }
}
