import { httpResource } from '@angular/common/http';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatarPreco } from '../../cardapio/preco';
import { IdiomaService } from '../../i18n/idioma';
import { CotacaoSacola, MAX_QUANTIDADE, SacolaService } from '../../sacola/sacola';

@Component({
  selector: 'app-sacola',
  imports: [RouterLink],
  templateUrl: './sacola.html',
  styleUrl: './sacola.scss'
})
export class Sacola {
  protected readonly i18n = inject(IdiomaService);
  protected readonly sacola = inject(SacolaService);
  protected readonly max = MAX_QUANTIDADE;

  // Pede ao backend para calcular a sacola. Recalcula sozinho quando
  // os itens, o cupom ou o idioma mudam. Sacola vazia: nem pergunta.
  protected readonly cotacao = httpResource<CotacaoSacola>(() =>
    this.sacola.itens().length === 0
      ? undefined
      : {
          url: '/api/cart/quote',
          method: 'POST',
          body: {
            lang: this.i18n.idioma(),
            coupon: this.sacola.cupom(),
            items: this.sacola.itens().map((item) => ({
              slug: item.slug,
              options: item.opcoes,
              quantity: item.quantidade
            }))
          }
        }
  );

  // Guarda o último cálculo, para a tela não piscar enquanto recalcula
  protected readonly resumo = linkedSignal<CotacaoSacola | undefined, CotacaoSacola | undefined>({
    source: () => (this.cotacao.hasValue() ? this.cotacao.value() : undefined),
    computation: (novo, anterior) => novo ?? anterior?.value
  });

  protected readonly vazia = computed(() => this.sacola.itens().length === 0);

  // O que a pessoa está digitando no campo do cupom
  protected readonly cupomDigitado = signal(this.sacola.cupom());

  protected preco(valor: number, cotacao: CotacaoSacola): string {
    return formatarPreco(valor, cotacao.currency, this.i18n.idioma());
  }

  protected textoItens(n: number): string {
    const t = this.i18n.t().sacola;
    return `${n} ${n === 1 ? t.item : t.itensPlural}`;
  }

  protected aplicarCupom(evento: Event): void {
    evento.preventDefault(); // o formulário não recarrega a página
    this.sacola.usarCupom(this.cupomDigitado().trim().toUpperCase());
  }

  protected tirarCupom(): void {
    this.sacola.usarCupom('');
    this.cupomDigitado.set('');
  }

  protected com(texto: string, cupom: string): string {
    return texto.replace('{c}', cupom);
  }
}
