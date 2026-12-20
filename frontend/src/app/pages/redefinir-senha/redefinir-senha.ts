import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { IdiomaService } from '../../i18n/idioma';

// O link do e-mail "esqueci minha senha" abre aqui: /redefinir-senha?token=...
@Component({
  selector: 'app-redefinir-senha',
  imports: [RouterLink],
  templateUrl: './redefinir-senha.html',
  styleUrl: './redefinir-senha.scss'
})
export class RedefinirSenha {
  protected readonly i18n = inject(IdiomaService);
  private readonly http = inject(HttpClient);

  readonly token = input<string>();

  protected readonly enviando = signal(false);
  protected readonly erro = signal('');
  protected readonly pronto = signal(false);

  protected async salvar(evento: Event): Promise<void> {
    evento.preventDefault();
    const form = evento.target as HTMLFormElement;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const dados = new FormData(form);
    const t = this.i18n.t().redefinir;
    if (dados.get('senha') !== dados.get('confirmar')) {
      this.erro.set(t.diferentes);
      return;
    }
    this.enviando.set(true);
    this.erro.set('');
    try {
      await firstValueFrom(this.http.post('/api/auth/reset', { token: this.token(), password: dados.get('senha') }));
      this.pronto.set(true);
    } catch (e) {
      this.erro.set(e instanceof HttpErrorResponse && e.status === 400 ? t.expirado : this.i18n.t().entrar.erroGeral);
    } finally {
      this.enviando.set(false);
    }
  }
}
