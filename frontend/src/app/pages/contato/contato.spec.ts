import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { IdiomaService } from '../../i18n/idioma';
import { Contato } from './contato';

describe('Contato', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Contato],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    TestBed.inject(IdiomaService).trocar('pt');
  });

  it('envia a mensagem e mostra "Mensagem recebida!"', async () => {
    const fixture = TestBed.createComponent(Contato);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    el.querySelector<HTMLInputElement>('input[name=nome]')!.value = 'Ana';
    el.querySelector<HTMLInputElement>('input[name=email]')!.value = 'ana@example.com';
    el.querySelector<HTMLTextAreaElement>('textarea')!.value = 'Festa de 20 pessoas';
    el.querySelector('form')!.dispatchEvent(new Event('submit'));

    const req = TestBed.inject(HttpTestingController).expectOne('/api/contact');
    expect(req.request.body).toMatchObject({ name: 'Ana', email: 'ana@example.com', subject: 'order', lang: 'pt' });
    req.flush(null, { status: 201, statusText: 'Created' });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.textContent).toContain('Mensagem recebida!');
  });
});
