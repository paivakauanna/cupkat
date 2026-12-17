import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IdiomaService } from '../../i18n/idioma';

@Component({
  selector: 'app-rodape',
  imports: [RouterLink],
  templateUrl: './rodape.html',
  styleUrl: './rodape.scss'
})
export class Rodape {
  protected readonly i18n = inject(IdiomaService);
  protected readonly ano = new Date().getFullYear();
}
