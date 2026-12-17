import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IdiomaService } from '../../i18n/idioma';

// Página de entrada: o gatinho se desenha e o botão leva para a Home
@Component({
  selector: 'app-intro',
  imports: [RouterLink],
  templateUrl: './intro.html',
  styleUrl: './intro.scss'
})
export class Intro {
  protected readonly i18n = inject(IdiomaService);
}
