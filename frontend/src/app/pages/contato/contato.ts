import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { IdiomaService } from '../../i18n/idioma';

@Component({
  selector: 'app-contato',
  templateUrl: './contato.html',
  styleUrl: './contato.scss'
})
export class Contato {
  protected readonly i18n = inject(IdiomaService);
  private readonly http = inject(HttpClient);

  protected readonly assuntos = ['order', 'events', 'jobs', 'other'] as const;
  protected readonly enviando = signal(false);
  protected readonly enviado = signal(false);
  protected readonly erro = signal(false);

  protected enviar(evento: Event): void {
    evento.preventDefault();
    const form = evento.target as HTMLFormElement;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const d = new FormData(form);
    this.enviando.set(true);
    this.erro.set(false);
    this.http
      .post('/api/contact', {
        name: d.get('nome'),
        email: d.get('email'),
        subject: d.get('assunto'),
        orderCode: d.get('pedido'),
        message: d.get('mensagem'),
        lang: this.i18n.idioma(),
        website: d.get('website') // campo escondido contra robôs
      })
      .subscribe({
        next: () => {
          this.enviando.set(false);
          this.enviado.set(true);
        },
        error: () => {
          this.enviando.set(false);
          this.erro.set(true);
        }
      });
  }
}
