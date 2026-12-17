import { HttpClient, httpResource } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { formatarPreco } from '../../cardapio/preco';
import { IdiomaService } from '../../i18n/idioma';
import { Pedido } from '../../pedido/pedido';

// Página de pagamento de mentirinha, usada enquanto não há chave da Mollie.
// Faz o papel da página da Mollie: aprovar ou recusar o pagamento.
@Component({
  selector: 'app-pagamento-simulado',
  templateUrl: './pagamento-simulado.html',
  styleUrl: './pagamento-simulado.scss'
})
export class PagamentoSimulado {
  protected readonly i18n = inject(IdiomaService);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  // O código vem do endereço: /pagamento-simulado/CK-7KQ2MZ
  readonly code = input.required<string>();

  protected readonly pedido = httpResource<Pedido>(() => `/api/orders/${this.code()}`);
  protected readonly enviando = signal(false);

  protected preco(p: Pedido): string {
    return formatarPreco(p.total, p.currency, this.i18n.idioma());
  }

  protected responder(aprovar: boolean): void {
    this.enviando.set(true);
    this.http
      .post(`/api/orders/${this.code()}/simulate?approve=${aprovar}`, null)
      .subscribe({
        next: () => this.router.navigate(['/pedido', this.code()]),
        error: () => this.enviando.set(false)
      });
  }
}
