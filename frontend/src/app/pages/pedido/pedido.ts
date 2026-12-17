import { HttpClient, httpResource } from '@angular/common/http';
import { Component, DestroyRef, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatarPreco } from '../../cardapio/preco';
import { IdiomaService } from '../../i18n/idioma';
import { Pedido, RespostaCheckout } from '../../pedido/pedido';
import { SacolaService } from '../../sacola/sacola';

// Para onde a Mollie (ou a página simulada) manda o cliente depois de pagar
@Component({
  selector: 'app-pedido',
  imports: [RouterLink],
  templateUrl: './pedido.html',
  styleUrl: './pedido.scss'
})
export class PedidoPagina {
  protected readonly i18n = inject(IdiomaService);
  private readonly sacola = inject(SacolaService);
  private readonly http = inject(HttpClient);

  readonly code = input.required<string>();

  protected readonly pedido = httpResource<Pedido>(() => `/api/orders/${this.code()}`);
  protected readonly p = computed(() => (this.pedido.hasValue() ? this.pedido.value() : undefined));
  protected readonly tentando = signal(false);

  private tentativas = 0;

  constructor() {
    // Enquanto o pagamento está "pendente", pergunta de novo a cada 3 segundos (até 1 minuto)
    const timer = setInterval(() => {
      if (this.p()?.status === 'pending' && !this.pedido.isLoading() && this.tentativas++ < 20) {
        this.pedido.reload();
      }
    }, 3000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));

    // Pagou: a sacola fica vazia
    effect(() => {
      if (this.p()?.status === 'paid' && this.sacola.itens().length > 0) {
        this.sacola.esvaziar();
      }
    });
  }

  protected preco(valor: number, p: Pedido): string {
    return formatarPreco(valor, p.currency, this.i18n.idioma());
  }

  protected quando(p: Pedido): string {
    const t = this.i18n.t().pedido;
    const prazo = p.fulfillment === 'delivery' ? t.prazoEntrega : t.prazoRetirada;
    return p.timeSlot === 'asap' ? prazo : t.as.replace('{h}', p.timeSlot);
  }

  protected com(texto: string, valor: string): string {
    return texto.replace('{n}', valor);
  }

  protected tentarDeNovo(): void {
    this.tentando.set(true);
    this.http.post<RespostaCheckout>(`/api/orders/${this.code()}/retry`, null).subscribe({
      next: (r) => window.location.assign(r.checkoutUrl),
      error: () => this.tentando.set(false)
    });
  }
}
