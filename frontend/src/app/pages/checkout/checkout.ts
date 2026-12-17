import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatarPreco } from '../../cardapio/preco';
import { ContaService } from '../../conta/conta';
import { IdiomaService } from '../../i18n/idioma';
import { horariosDisponiveis, ModoEntrega, RespostaCheckout, taxaEntrega } from '../../pedido/pedido';
import { CotacaoSacola, SacolaService } from '../../sacola/sacola';

@Component({
  selector: 'app-checkout',
  imports: [RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss'
})
export class Checkout {
  protected readonly i18n = inject(IdiomaService);
  protected readonly sacola = inject(SacolaService);
  protected readonly contas = inject(ContaService);
  private readonly http = inject(HttpClient);

  // ---------- 1. Seus dados ----------
  protected readonly nome = signal('');
  protected readonly email = signal('');
  protected readonly celular = signal('');
  protected readonly sms = signal(false);

  // ---------- 2. Como quer receber ----------
  protected readonly modo = signal<ModoEntrega>('pickup');
  protected readonly cep = signal('');
  protected readonly rua = signal('');
  protected readonly complemento = signal('');
  protected readonly cidade = signal('');
  protected readonly horarios = horariosDisponiveis();
  protected readonly horario = signal('asap');

  // ---------- Envio ----------
  protected readonly enviando = signal(false);
  protected readonly erro = signal('');

  // Mesmo cálculo da sacola, feito pelo backend
  protected readonly cotacao = httpResource<CotacaoSacola>(() =>
    this.sacola.itens().length === 0
      ? undefined
      : { url: '/api/cart/quote', method: 'POST', body: this.corpoSacola() }
  );

  protected readonly resumo = linkedSignal<CotacaoSacola | undefined, CotacaoSacola | undefined>({
    source: () => (this.cotacao.hasValue() ? this.cotacao.value() : undefined),
    computation: (novo, anterior) => novo ?? anterior?.value
  });

  protected readonly vazia = computed(() => this.sacola.itens().length === 0);

  protected readonly taxa = computed(() => {
    const r = this.resumo();
    return r && this.modo() === 'delivery' ? taxaEntrega(r.currency) : 0;
  });

  protected readonly total = computed(() => (this.resumo()?.total ?? 0) + this.taxa());

  // Em reais a Mollie só aceita PayPal; em euro, iDEAL, cartão e PayPal
  protected readonly metodos = computed(() =>
    this.resumo()?.currency === 'BRL' ? ['PayPal'] : ['iDEAL', this.i18n.t().checkout.cartao, 'PayPal']
  );

  protected preco(valor: number): string {
    return formatarPreco(valor, this.resumo()?.currency ?? 'BRL', this.i18n.idioma());
  }

  protected precoEntrega(): string {
    const r = this.resumo();
    return r ? this.preco(taxaEntrega(r.currency)) : '';
  }

  protected nomeHorario(h: string): string {
    return h === 'asap' ? this.i18n.t().checkout.asap : h;
  }

  protected campo(sinal: { set(v: string): void }, evento: Event): void {
    sinal.set((evento.target as HTMLInputElement).value);
  }

  protected pagar(evento: Event): void {
    evento.preventDefault();
    const form = evento.target as HTMLFormElement;
    // O navegador confere os campos obrigatórios e o formato do e-mail
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    this.enviando.set(true);
    this.erro.set('');
    const entrega = this.modo() === 'delivery';
    this.http
      .post<RespostaCheckout>('/api/orders', {
        ...this.corpoSacola(),
        customer: { name: this.nome(), email: this.email(), phone: this.celular(), smsOptIn: this.sms() },
        fulfillment: this.modo(),
        address: entrega
          ? { postcode: this.cep(), street: this.rua(), complement: this.complemento(), city: this.cidade() }
          : null,
        timeSlot: this.horario()
      })
      .subscribe({
        // Vai para a página de pagamento (Mollie ou a simulada)
        next: (resposta) => window.location.assign(resposta.checkoutUrl),
        error: () => {
          this.enviando.set(false);
          this.erro.set(this.i18n.t().checkout.erroPagar);
        }
      });
  }

  constructor() {
    // Logado: já preenche os dados e o endereço salvos na conta
    this.contas.carregar().then((conta) => {
      if (!conta) return;
      this.nome.update((v) => v || conta.name);
      this.email.update((v) => v || conta.email);
      this.celular.update((v) => v || conta.phone);
      this.sms.set(conta.smsUpdates);
      if (conta.address) {
        this.cep.update((v) => v || conta.address!.postcode);
        this.rua.update((v) => v || conta.address!.street);
        this.complemento.update((v) => v || (conta.address!.complement ?? ''));
        this.cidade.update((v) => v || conta.address!.city);
      }
    });
  }

  private corpoSacola() {
    return {
      lang: this.i18n.idioma(),
      coupon: this.sacola.cupom(),
      items: this.sacola.itens().map((item) => ({ slug: item.slug, options: item.opcoes, quantity: item.quantidade }))
    };
  }
}
