import { httpResource } from '@angular/common/http';
import { Component, effect, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { formatarData, formatarPreco } from '../../cardapio/preco';
import { ContaService, ResumoPedido } from '../../conta/conta';
import { IdiomaService } from '../../i18n/idioma';

type Aba = 'pedidos' | 'dados' | 'endereco' | 'avisos';

@Component({
  selector: 'app-conta',
  imports: [RouterLink, NgTemplateOutlet],
  templateUrl: './conta.html',
  styleUrl: './conta.scss'
})
export class ContaPagina {
  protected readonly i18n = inject(IdiomaService);
  protected readonly contas = inject(ContaService);
  private readonly router = inject(Router);

  protected readonly abas: Aba[] = ['pedidos', 'dados', 'endereco', 'avisos'];
  protected readonly aba = signal<Aba>('pedidos');
  protected readonly pedidos = httpResource<ResumoPedido[]>(() => '/api/me/orders');

  protected readonly carimbos = Array.from({ length: 10 }, (_, i) => i);
  protected readonly salvando = signal(false);
  protected readonly salvo = signal(false);
  protected readonly erro = signal('');

  constructor() {
    // Trocou de aba: some o "Salvo!"
    effect(() => {
      this.aba();
      this.salvo.set(false);
      this.erro.set('');
    });
  }

  protected primeiroNome(nome: string): string {
    return nome.trim().split(/\s+/)[0];
  }

  protected preco(p: ResumoPedido): string {
    return formatarPreco(p.total, p.currency, this.i18n.idioma());
  }

  protected data(p: ResumoPedido): string {
    return formatarData(p.createdAt, this.i18n.idioma());
  }

  protected async salvar(evento: Event, parte: 'profile' | 'address' | 'notifications'): Promise<void> {
    evento.preventDefault();
    const form = evento.target as HTMLFormElement;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const d = new FormData(form);
    const dados =
      parte === 'profile'
        ? { name: d.get('nome'), phone: d.get('celular') }
        : parte === 'address'
          ? { postcode: d.get('cep'), street: d.get('rua'), complement: d.get('complemento'), city: d.get('cidade') }
          : { emailUpdates: d.has('email'), smsUpdates: d.has('sms'), marketing: d.has('novidades') };

    this.salvando.set(true);
    this.salvo.set(false);
    this.erro.set('');
    try {
      await this.contas.salvar(parte, dados);
      this.salvo.set(true);
    } catch {
      this.erro.set(this.i18n.t().conta.erroSalvar);
    } finally {
      this.salvando.set(false);
    }
  }

  protected async sair(): Promise<void> {
    await this.contas.sair();
    await this.router.navigateByUrl('/home');
  }
}
