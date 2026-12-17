import { TestBed } from '@angular/core/testing';
import { SacolaService } from './sacola';

describe('SacolaService', () => {
  let sacola: SacolaService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    sacola = TestBed.inject(SacolaService);
  });

  it('soma a quantidade quando o mesmo produto entra com as mesmas opções', () => {
    sacola.adicionar('latte-ronron', ['g', 'aveia'], 1);
    sacola.adicionar('latte-ronron', ['aveia', 'g'], 2);
    expect(sacola.itens().length).toBe(1);
    expect(sacola.quantidade()).toBe(3);
  });

  it('separa o mesmo produto com opções diferentes', () => {
    sacola.adicionar('latte-ronron', ['g'], 1);
    sacola.adicionar('latte-ronron', ['p'], 1);
    expect(sacola.itens().length).toBe(2);
  });

  it('não passa de 20 unidades e remove itens', () => {
    sacola.adicionar('cookie-da-casa', [], 15);
    sacola.adicionar('cookie-da-casa', [], 15);
    expect(sacola.quantidade()).toBe(20);
    sacola.remover(0);
    expect(sacola.itens()).toEqual([]);
  });
});
