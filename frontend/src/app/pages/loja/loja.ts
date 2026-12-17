import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IdiomaService } from '../../i18n/idioma';

@Component({
  selector: 'app-loja',
  imports: [RouterLink],
  templateUrl: './loja.html',
  styleUrl: './loja.scss'
})
export class Loja {
  protected readonly i18n = inject(IdiomaService);
}
