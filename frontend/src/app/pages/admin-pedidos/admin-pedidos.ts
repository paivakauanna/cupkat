import { HttpClient, httpResource } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  Aba, AdminService, DetalhePedido, Etapa, LinhaPedido, ListaPedidos, NOME_ABA,
  corStatus, nomeStatus, textoAvancar
} from '../../admin/admin';
import { formatarPreco } from '../../cardapio/preco';
import { Moeda } from '../../pedido/pedido';

// Painel admin · Pedidos: a fila da loja
@Component({
  selector: 'app-admin-pedidos',
  templateUrl: './admin-pedidos.html',
  styleUrl: './admin-pedidos.scss'
})
export class AdminPedidos {
  protected readonly admin = inject(AdminService);
  private readonly http = inject(HttpClient);

  protected readonly abas: Aba[] = ['new', 'preparing', 'ready', 'done', 'unpaid', 'all'];
  protected readonly nomeAba = NOME_ABA;
  protected readonly nomeStatus = nomeStatus;
  protected readonly corStatus = corStatus;
  protected readonly statusAviso = { sent: 'enviado pela Bird', simulated: 'simulado (sem a chave da Bird)', failed: 'não foi enviado' };

  protected readonly aba = signal<Aba>('new');
  protected readonly busca = signal('');
  protected readonly selecionado = signal<string | null>(null);
  protected readonly salvando = signal(false);
  protected readonly erro = signal('');

  // A lista muda quando a aba ou a busca mudam (o httpResource busca de novo sozinho)
  protected readonly lista = httpResource<ListaPedidos>(() => ({
    url: '/api/admin/orders',
    params: { tab: this.aba(), q: this.busca() }
  }));

  protected readonly detalhe = httpResource<DetalhePedido>(() => {
    const code = this.selecionado();
    return code ? `/api/admin/orders/${code}` : undefined;
  });

  protected readonly pedidos = computed(() => (this.lista.hasValue() ? this.lista.value().orders : []));
  protected readonly contagem = computed(() => (this.lista.hasValue() ? this.lista.value().counts : undefined));
  protected readonly d = computed(() => (this.detalhe.hasValue() ? this.detalhe.value() : undefined));
  protected readonly resumo = computed(() => (this.admin.resumo.hasValue() ? this.admin.resumo.value() : undefined));

  protected readonly hoje = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
    .format(new Date());

  private esperaBusca?: ReturnType<typeof setTimeout>;

  constructor() {
    // A fila se atualiza sozinha a cada 20 segundos
    const timer = setInterval(() => {
      this.lista.reload();
      if (this.selecionado()) this.detalhe.reload();
    }, 20_000);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(timer);
      clearTimeout(this.esperaBusca);
    });
  }

  // Espera a pessoa parar de digitar antes de buscar
  protected buscar(texto: string): void {
    clearTimeout(this.esperaBusca);
    this.esperaBusca = setTimeout(() => this.busca.set(texto.trim()), 300);
  }

  protected escolher(linha: LinhaPedido): void {
    this.erro.set('');
    this.selecionado.set(linha.code);
    // No celular o detalhe fica embaixo da lista: rola até ele
    if (window.matchMedia?.('(max-width: 1100px)').matches) {
      setTimeout(() => document.getElementById('detalhe')?.scrollIntoView({ behavior: 'smooth' }));
    }
  }

  protected textoAvancar(d: DetalhePedido): string {
    return d.nextStage ? textoAvancar(d.nextStage, d.fulfillment === 'delivery') : '';
  }

  protected async avancar(d: DetalhePedido, etapa: Etapa): Promise<void> {
    this.salvando.set(true);
    this.erro.set('');
    try {
      const novo = await firstValueFrom(this.http.post<DetalhePedido>(`/api/admin/orders/${d.code}/stage`, { stage: etapa }));
      this.detalhe.set(novo);
      this.lista.reload();
      this.admin.resumo.reload();
    } catch {
      this.erro.set('Não deu para mudar o status. Tente de novo.');
    } finally {
      this.salvando.set(false);
    }
  }

  protected preco(valor: number, moeda: Moeda): string {
    return formatarPreco(valor, moeda, 'pt');
  }

  // Faturamento com as duas moedas, quando tem: "R$ 120,00 · € 18,50"
  protected porMoeda(valores: Partial<Record<Moeda, number>> | undefined): string {
    const partes = (['BRL', 'EUR'] as Moeda[])
      .filter((m) => valores?.[m] !== undefined)
      .map((m) => this.preco(valores![m]!, m));
    return partes.length ? partes.join(' · ') : this.preco(0, 'BRL');
  }

  protected hora(iso: string): string {
    return new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  }

  protected dataHora(iso: string): string {
    return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
      .format(new Date(iso));
  }

  protected tipo(l: LinhaPedido): string {
    const quando = l.timeSlot === 'asap' ? 'o quanto antes' : l.timeSlot;
    return (l.fulfillment === 'delivery' ? 'Entrega' : 'Retirada') + ' · ' + quando;
  }

  protected imprimir(): void {
    window.print();
  }
}
