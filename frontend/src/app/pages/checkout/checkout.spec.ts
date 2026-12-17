import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { IdiomaService } from '../../i18n/idioma';
import { CotacaoSacola, SacolaService } from '../../sacola/sacola';
import { Checkout } from './checkout';

const COTACAO: CotacaoSacola = {
  currency: 'BRL',
  lines: [{ index: 0, slug: 'latte-ronron', name: 'Latte Ronron', image: 'produtos/latte-ronron.jpg', options: [], unitPrice: 19, quantity: 2, lineTotal: 38 }],
  itemCount: 2,
  subtotal: 38,
  coupon: null,
  couponValid: false,
  discount: 0,
  total: 38
};

describe('Checkout', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [Checkout],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });
    TestBed.inject(IdiomaService).trocar('pt');
  });

  it('avisa quando a sacola está vazia', async () => {
    const fixture = TestBed.createComponent(Checkout);
    fixture.detectChanges();
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Sua sacola está vazia');
  });

  it('soma a taxa quando a pessoa escolhe entrega', async () => {
    TestBed.inject(SacolaService).adicionar('latte-ronron', [], 2);
    const fixture = TestBed.createComponent(Checkout);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('/api/cart/quote').flush(COTACAO);
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.pagar')?.textContent?.replace(/\s/g, ' ')).toContain('38,00');

    el.querySelector<HTMLInputElement>('input[value="delivery"]')!.click();
    fixture.detectChanges();
    expect(el.querySelector('#cep')).toBeTruthy();
    expect(el.querySelector('.pagar')?.textContent).toContain('44,90');
  });
});
