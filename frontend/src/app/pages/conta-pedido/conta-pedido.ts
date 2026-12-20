import { httpResource } from '@angular/common/http';
import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { formatarData, formatarPreco } from '../../cardapio/preco';
import { IdiomaService } from '../../i18n/idioma';
import { Pedido } from '../../pedido/pedido';
import { SacolaService } from '../../sacola/sacola';

interface Passo {
  titulo: string;
  quando: string;
  feito: boolean;
  atual: boolean;
}

// Detalhe de um pedido da conta: andamento e recibo
@Component({
  selector: 'app-conta-pedido',
  imports: [RouterLink],
  templateUrl: './conta-pedido.html',
  styleUrl: './conta-pedido.scss'
})
export class ContaPedido {
  protected readonly i18n = inject(IdiomaService);
  private readonly sacola = inject(SacolaService);
  private readonly router = inject(Router);

  readonly code = input.required<string>();

  protected readonly pedido = httpResource<Pedido>(() => `/api/me/orders/${this.code()}`);
  protected readonly p = computed(() => (this.pedido.hasValue() ? this.pedido.value() : undefined));

  // O andamento: pagamento pelo Mollie, e o resto a loja marca no painel admin
  protected readonly passos = computed<Passo[]>(() => {
    const p = this.p();
    if (!p) return [];
    const t = this.i18n.t().contaPedido;
    const entrega = p.fulfillment === 'delivery';
    const etapa = p.stage ? ['new', 'preparing', 'ready', 'done'].indexOf(p.stage) : -1;
    const pago = p.status === 'paid';
    const feitos = [true, pago, etapa >= 1, etapa >= 2, etapa >= 3];
    const atual = feitos.indexOf(false);
    // A hora da última mudança aparece no passo mais recente
    const ultimo = feitos.lastIndexOf(true);
    const quandoEtapa = (i: number) => (i === ultimo && i >= 2 && p.stageChangedAt ? this.data(p.stageChangedAt) : '');
    return [
      { titulo: t.recebido, quando: this.data(p.createdAt) },
      { titulo: pago || p.status === 'pending' ? t.pago : this.i18n.t().conta.statusNomes[p.status], quando: p.paidAt ? this.data(p.paidAt) : '' },
      { titulo: t.preparando, quando: quandoEtapa(2) },
      { titulo: entrega ? t.saiu : t.pronto, quando: quandoEtapa(3) },
      { titulo: entrega ? t.entregue : t.retirado, quando: quandoEtapa(4) }
    ].map((passo, i) => ({ ...passo, feito: feitos[i], atual: i === atual && pago }));
  });

  protected preco(valor: number, p: Pedido): string {
    return formatarPreco(valor, p.currency, this.i18n.idioma());
  }

  protected data(iso: string): string {
    return formatarData(iso, this.i18n.idioma(), true);
  }

  protected imprimir(): void {
    window.print();
  }

  // Coloca os mesmos itens (com as mesmas opções) na sacola
  protected pedirDeNovo(p: Pedido): void {
    for (const linha of p.lines) {
      this.sacola.adicionar(linha.slug, linha.optionCodes, linha.quantity);
    }
    this.router.navigateByUrl('/sacola');
  }
}
