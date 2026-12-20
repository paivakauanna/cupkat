import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AdminService, Mensagem, NOME_ASSUNTO } from '../../admin/admin';

// Painel admin · Mensagens do "Fale conosco"
@Component({
  selector: 'app-admin-mensagens',
  templateUrl: './admin-mensagens.html',
  styleUrl: './admin-mensagens.scss'
})
export class AdminMensagens {
  private readonly http = inject(HttpClient);
  private readonly admin = inject(AdminService);

  protected readonly nomeAssunto = NOME_ASSUNTO;
  protected readonly lista = httpResource<Mensagem[]>(() => '/api/admin/messages');
  protected readonly todas = computed(() => (this.lista.hasValue() ? this.lista.value() : []));
  protected readonly abertas = computed(() => this.todas().filter((m) => !m.answered));

  protected readonly aba = signal<'abertas' | 'todas'>('abertas');
  protected readonly mostradas = computed(() => (this.aba() === 'abertas' ? this.abertas() : this.todas()));
  protected readonly erro = signal('');

  protected async marcar(m: Mensagem, respondida: boolean): Promise<void> {
    this.erro.set('');
    try {
      const nova = await firstValueFrom(this.http.post<Mensagem>(`/api/admin/messages/${m.id}/answered`, { answered: respondida }));
      this.lista.update((lista) => lista?.map((x) => (x.id === m.id ? nova : x)));
      this.admin.resumo.reload();
    } catch {
      this.erro.set('Não deu para salvar. Tente de novo.');
    }
  }

  // Abre o programa de e-mail com a resposta já endereçada
  protected responder(m: Mensagem): string {
    return `mailto:${m.email}?subject=${encodeURIComponent('Re: sua mensagem para a Cupkat')}`;
  }

  protected data(iso: string): string {
    return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
      .format(new Date(iso));
  }
}
