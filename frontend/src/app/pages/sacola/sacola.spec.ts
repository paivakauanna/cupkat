import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { IdiomaService } from '../../i18n/idioma';
import { CotacaoSacola, SacolaService } from '../../sacola/sacola';
import { Sacola } from './sacola';

const COTACAO: CotacaoSacola = {
  currency: 'BRL',
  lines: [
    { index: 0, slug: 'latte-ronron', name: 'Latte Ronron', image: 'produtos/latte-ronron.jpg', options: ['G · 400 ml', 'Aveia'], unitPrice: 19, quantity: 2, lineTotal: 38 }
  ],
  itemCount: 2,
  subtotal: 38,
  coupon: null,
  couponValid: false,
  discount: 0,
  total: 38
};

describe('Sacola', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [Sacola],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });
    TestBed.inject(IdiomaService).trocar('pt');
  });

  it('mostra o gatinho quando a sacola está vazia', async () => {
    const fixture = TestBed.createComponent(Sacola);
    fixture.detectChanges();
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('o gato comeu tudo');
  });

  it('pede o cálculo ao backend e mostra itens e total', async () => {
    TestBed.inject(SacolaService).adicionar('latte-ronron', ['g', 'aveia'], 2);
    const fixture = TestBed.createComponent(Sacola);
    fixture.detectChanges();
    const req = TestBed.inject(HttpTestingController).expectOne('/api/cart/quote');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.items).toEqual([{ slug: 'latte-ronron', options: ['aveia', 'g'], quantity: 2 }]);
    req.flush(COTACAO);
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.linha-nome')?.textContent).toContain('Latte Ronron');
    expect(el.querySelector('.resumo-total')?.textContent).toContain('38,00');
  });
});
