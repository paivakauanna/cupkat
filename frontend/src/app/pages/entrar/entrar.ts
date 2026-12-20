import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ContaService } from '../../conta/conta';
import { IdiomaService } from '../../i18n/idioma';

@Component({
  selector: 'app-entrar',
  imports: [RouterLink],
  templateUrl: './entrar.html',
  styleUrl: './entrar.scss'
})
export class Entrar {
  protected readonly i18n = inject(IdiomaService);
  private readonly contas = inject(ContaService);
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);

  // ?voltar=/checkout → depois de entrar, volta para lá
  readonly voltar = input<string>();

  // Carrossel de fotos ao lado do formulário (troca a cada 6 segundos)
  protected readonly fotos = ['img/entrar.jpg', 'img/dia6.jpg', 'img/dia1.jpg', 'img/dia4.jpg'];
  protected readonly fotoAtual = signal(0);

  protected readonly aba = signal<'entrar' | 'criar' | 'esqueci' | 'equipe'>('entrar');
  protected readonly enviando = signal(false);
  protected readonly erro = signal('');
  protected readonly aviso = signal('');

  constructor() {
    // Quem pediu menos movimento no sistema não vê a troca automática
    const semMovimento = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!semMovimento) {
      const timer = setInterval(() => this.fotoAtual.update((i) => (i + 1) % this.fotos.length), 6000);
      inject(DestroyRef).onDestroy(() => clearInterval(timer));
    }
  }

  protected trocar(aba: 'entrar' | 'criar' | 'esqueci' | 'equipe'): void {
    this.aba.set(aba);
    this.erro.set('');
    this.aviso.set('');
  }

  protected async entrar(evento: Event): Promise<void> {
    const dados = this.ler(evento);
    if (!dados) return;
    await this.enviar(() => this.contas.entrar(dados.get('email') as string, dados.get('senha') as string, dados.has('lembrar')), (status) =>
      status === 401 ? this.i18n.t().entrar.erroLogin : this.i18n.t().entrar.erroGeral
    );
  }

  protected async criar(evento: Event): Promise<void> {
    const dados = this.ler(evento);
    if (!dados) return;
    await this.enviar(
      () =>
        this.contas.criar({
          name: dados.get('nome') as string,
          email: dados.get('email') as string,
          phone: dados.get('celular') as string,
          password: dados.get('senha') as string,
          acceptTerms: dados.has('termos'),
          marketing: dados.has('novidades')
        }),
      (status) => (status === 409 ? this.i18n.t().entrar.erroEmailUsado : this.i18n.t().entrar.erroGeral)
    );
  }

  // Login da equipe: só entra quem tem conta de admin, e vai direto para o painel.
  // A conta de admin não é criada aqui (senão qualquer pessoa viraria admin):
  // ela nasce sozinha a partir do ADMIN_EMAIL e ADMIN_PASSWORD da configuração.
  protected async equipe(evento: Event): Promise<void> {
    const dados = this.ler(evento);
    if (!dados) return;
    this.enviando.set(true);
    this.erro.set('');
    try {
      await this.contas.entrar(dados.get('email') as string, dados.get('senha') as string, false);
      if (!this.contas.conta()?.admin) {
        await this.contas.sair();
        this.erro.set(this.i18n.t().entrar.erroNaoAdmin);
        return;
      }
      await this.router.navigateByUrl('/admin');
    } catch (e) {
      const status = e instanceof HttpErrorResponse ? e.status : 0;
      this.erro.set(status === 401 ? this.i18n.t().entrar.erroLogin : this.i18n.t().entrar.erroGeral);
    } finally {
      this.enviando.set(false);
    }
  }

  // "Esqueci minha senha": o backend sempre responde igual, exista a conta ou não
  protected async esqueci(evento: Event): Promise<void> {
    const dados = this.ler(evento);
    if (!dados) return;
    this.enviando.set(true);
    this.erro.set('');
    try {
      await firstValueFrom(this.http.post('/api/auth/forgot', { email: dados.get('email'), lang: this.i18n.idioma() }));
      this.aviso.set(this.i18n.t().entrar.linkEnviado);
      (evento.target as HTMLFormElement).reset();
    } catch {
      this.erro.set(this.i18n.t().entrar.erroGeral);
    } finally {
      this.enviando.set(false);
    }
  }

  // O navegador confere os campos (obrigatório, e-mail, mínimo de caracteres)
  private ler(evento: Event): FormData | null {
    evento.preventDefault();
    const form = evento.target as HTMLFormElement;
    if (!form.checkValidity()) {
      form.reportValidity();
      return null;
    }
    return new FormData(form);
  }

  private async enviar(acao: () => Promise<void>, mensagem: (status: number) => string): Promise<void> {
    this.enviando.set(true);
    this.erro.set('');
    try {
      await acao();
      // Só aceita voltar para uma página do próprio site; admin sem destino vai para o painel
      const padrao = this.contas.conta()?.admin ? '/admin' : '/conta';
      const destino = this.voltar()?.startsWith('/') && !this.voltar()!.startsWith('//') ? this.voltar()! : padrao;
      await this.router.navigateByUrl(destino);
    } catch (e) {
      this.erro.set(mensagem(e instanceof HttpErrorResponse ? e.status : 0));
    } finally {
      this.enviando.set(false);
    }
  }
}
