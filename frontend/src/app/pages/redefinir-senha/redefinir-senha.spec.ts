import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { IdiomaService } from '../../i18n/idioma';
import { RedefinirSenha } from './redefinir-senha';

describe('RedefinirSenha', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RedefinirSenha],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });
    TestBed.inject(IdiomaService).trocar('pt');
  });

  function preencher(el: HTMLElement, senha: string, confirmar: string): void {
    el.querySelector<HTMLInputElement>('input[name=senha]')!.value = senha;
    el.querySelector<HTMLInputElement>('input[name=confirmar]')!.value = confirmar;
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
  }

  it('salva a senha nova com o código do link', async () => {
    const fixture = TestBed.createComponent(RedefinirSenha);
    fixture.componentRef.setInput('token', 'abc123');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    preencher(el, 'novasenha1', 'outrasenha1');
    fixture.detectChanges();
    expect(el.querySelector('.erro')?.textContent).toContain('não são iguais');

    preencher(el, 'novasenha1', 'novasenha1');
    const req = TestBed.inject(HttpTestingController).expectOne('/api/auth/reset');
    expect(req.request.body).toEqual({ token: 'abc123', password: 'novasenha1' });
    req.flush(null, { status: 204, statusText: 'No Content' });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('.ok')?.textContent).toContain('Senha nova salva');
  });

  it('avisa quando o link expirou', async () => {
    const fixture = TestBed.createComponent(RedefinirSenha);
    fixture.componentRef.setInput('token', 'velho');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    preencher(el, 'novasenha1', 'novasenha1');
    TestBed.inject(HttpTestingController).expectOne('/api/auth/reset').flush(null, { status: 400, statusText: 'Bad Request' });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('.erro')?.textContent).toContain('expirou');
  });
});
