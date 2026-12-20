import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { IdiomaService } from '../../i18n/idioma';
import { Entrar } from './entrar';

describe('Entrar', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Entrar],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });
    TestBed.inject(IdiomaService).trocar('pt');
  });

  it('mostra "e-mail ou senha incorretos" quando o login falha', async () => {
    const fixture = TestBed.createComponent(Entrar);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    el.querySelector<HTMLInputElement>('input[name=email]')!.value = 'ana@example.com';
    el.querySelector<HTMLInputElement>('input[name=senha]')!.value = 'errada123';
    el.querySelector('form')!.dispatchEvent(new Event('submit'));

    const req = TestBed.inject(HttpTestingController).expectOne('/api/auth/login');
    expect(req.request.body).toEqual({ email: 'ana@example.com', password: 'errada123', remember: false });
    req.flush(null, { status: 401, statusText: 'Unauthorized' });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('.erro')?.textContent).toContain('E-mail ou senha incorretos');
  });

  it('troca para "Criar conta"', () => {
    const fixture = TestBed.createComponent(Entrar);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    el.querySelectorAll<HTMLButtonElement>('[role=tab]')[1].click();
    fixture.detectChanges();
    expect(el.querySelector('h1')?.textContent).toContain('Criar conta');
    expect(el.querySelector('input[name=termos]')).toBeTruthy();
  });

  it('"Sou da equipe": conta que não é admin recebe aviso e sai', async () => {
    const fixture = TestBed.createComponent(Entrar);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    el.querySelector<HTMLButtonElement>('.link.equipe')!.click();
    fixture.detectChanges();
    expect(el.querySelector('h1')?.textContent).toContain('Entrar no painel');
    el.querySelector<HTMLInputElement>('input[name=email]')!.value = 'ana@example.com';
    el.querySelector<HTMLInputElement>('input[name=senha]')!.value = 'senha1234';
    el.querySelector('form')!.dispatchEvent(new Event('submit'));

    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/auth/login').flush({ name: 'Ana', email: 'ana@example.com', phone: '', marketing: false, admin: false });
    await new Promise((r) => setTimeout(r));
    http.match('/api/me').forEach((r) => r.flush({ name: 'Ana', email: 'ana@example.com', phone: '', marketing: false, admin: false }));
    await new Promise((r) => setTimeout(r));
    http.expectOne('/api/auth/logout').flush(null);
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('.erro')?.textContent).toContain('não é da equipe');
  });
});
