import { Injectable, computed, signal } from '@angular/core';

// Um item da sacola. Guardamos só os códigos: nome e preço vêm sempre do backend.
export interface ItemSacola {
  slug: string;
  opcoes: string[]; // ex.: ['g', 'aveia', 'chantilly']
  quantidade: number;
}

// A sacola calculada pelo backend (POST /api/cart/quote)
export interface CotacaoSacola {
  currency: 'BRL' | 'EUR';
  lines: LinhaSacola[];
  itemCount: number;
  subtotal: number;
  coupon: string | null;
  couponValid: boolean;
  discount: number;
  total: number;
}

export interface LinhaSacola {
  index: number; // posição do item na sacola
  slug: string;
  name: string;
  image: string;
  options: string[];
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export const MAX_QUANTIDADE = 20;
const CHAVE_ITENS = 'cupkat-sacola';
const CHAVE_CUPOM = 'cupkat-cupom';

// A sacola do cliente. Fica salva no navegador (localStorage),
// então continua lá mesmo se a pessoa fechar a aba.
@Injectable({ providedIn: 'root' })
export class SacolaService {
  private readonly lista = signal<ItemSacola[]>(lerItens());

  private readonly cupomAtual = signal(localStorage.getItem(CHAVE_CUPOM) ?? '');

  readonly itens = this.lista.asReadonly();
  readonly cupom = this.cupomAtual.asReadonly();

  // Total de unidades (aparece na bolinha do ícone da sacola)
  readonly quantidade = computed(() => this.lista().reduce((total, item) => total + item.quantidade, 0));

  // Se já existe o mesmo produto com as mesmas opções, só soma a quantidade
  adicionar(slug: string, opcoes: string[], quantidade: number): void {
    const ordenadas = [...opcoes].sort();
    const mesmaCoisa = (item: ItemSacola) => item.slug === slug && item.opcoes.join() === ordenadas.join();
    this.mudar((lista) =>
      lista.some(mesmaCoisa)
        ? lista.map((item) =>
            mesmaCoisa(item) ? { ...item, quantidade: Math.min(MAX_QUANTIDADE, item.quantidade + quantidade) } : item
          )
        : [...lista, { slug, opcoes: ordenadas, quantidade: Math.min(MAX_QUANTIDADE, quantidade) }]
    );
  }

  mudarQuantidade(posicao: number, quantidade: number): void {
    const nova = Math.max(1, Math.min(MAX_QUANTIDADE, quantidade));
    this.mudar((lista) => lista.map((item, i) => (i === posicao ? { ...item, quantidade: nova } : item)));
  }

  remover(posicao: number): void {
    this.mudar((lista) => lista.filter((_, i) => i !== posicao));
  }

  usarCupom(codigo: string): void {
    this.cupomAtual.set(codigo);
    localStorage.setItem(CHAVE_CUPOM, codigo);
  }

  esvaziar(): void {
    this.mudar(() => []);
    this.usarCupom('');
  }

  // Toda mudança passa por aqui: atualiza a lista e já salva no navegador
  private mudar(alteracao: (lista: ItemSacola[]) => ItemSacola[]): void {
    this.lista.update(alteracao);
    localStorage.setItem(CHAVE_ITENS, JSON.stringify(this.lista()));
  }
}

// Lê a sacola salva. Se estiver estragada, começa vazia.
function lerItens(): ItemSacola[] {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE_ITENS) ?? '[]');
    return Array.isArray(salvo) ? salvo : [];
  } catch {
    return [];
  }
}
