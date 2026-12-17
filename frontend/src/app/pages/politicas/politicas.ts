import { Component, inject, input, linkedSignal } from '@angular/core';
import { IdiomaService } from '../../i18n/idioma';

type Aba = 'privacidade' | 'termos' | 'etica';
const ABAS: Aba[] = ['privacidade', 'termos', 'etica'];

@Component({
  selector: 'app-politicas',
  templateUrl: './politicas.html',
  styleUrl: './politicas.scss'
})
export class Politicas {
  protected readonly i18n = inject(IdiomaService);
  protected readonly abas = ABAS;

  // /politicas?aba=termos já abre na aba certa (os links do rodapé usam isso)
  readonly aba = input<string>();
  protected readonly atual = linkedSignal<Aba>(() => (ABAS.includes(this.aba() as Aba) ? (this.aba() as Aba) : 'privacidade'));
}
