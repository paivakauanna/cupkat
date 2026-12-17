import { TestBed } from '@angular/core/testing';
import { IdiomaService } from '../../i18n/idioma';
import { Politicas } from './politicas';

describe('Politicas', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Politicas] });
    TestBed.inject(IdiomaService).trocar('pt');
  });

  it('abre na aba pedida pelo endereço (?aba=termos)', () => {
    const fixture = TestBed.createComponent(Politicas);
    fixture.componentRef.setInput('aba', 'termos');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('h2')?.textContent).toContain('Termos de uso');
  });

  it('sem aba (ou aba que não existe), mostra a privacidade', () => {
    const fixture = TestBed.createComponent(Politicas);
    fixture.componentRef.setInput('aba', 'xyz');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('h2')?.textContent).toContain('Política de privacidade');
  });
});
