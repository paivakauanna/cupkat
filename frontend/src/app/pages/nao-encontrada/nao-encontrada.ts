import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IdiomaService } from '../../i18n/idioma';

// Qualquer endereço que não existe cai aqui
@Component({
  selector: 'app-nao-encontrada',
  imports: [RouterLink],
  templateUrl: './nao-encontrada.html',
  styleUrl: './nao-encontrada.scss'
})
export class NaoEncontrada {
  protected readonly i18n = inject(IdiomaService);
}
