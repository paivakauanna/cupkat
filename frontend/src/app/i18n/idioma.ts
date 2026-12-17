import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { IDIOMAS, Idioma, TEXTOS } from './textos';

const CHAVE = 'cupkat-idioma';

// Guarda o idioma escolhido e entrega os textos certos para qualquer página.
// Qualquer componente faz: protected readonly i18n = inject(IdiomaService)
// e no HTML usa: {{ i18n.t().home.marcaTitulo }}
@Injectable({ providedIn: 'root' })
export class IdiomaService {
  private readonly documento = inject(DOCUMENT);

  readonly idiomas = IDIOMAS;
  readonly idioma = signal<Idioma>(this.idiomaInicial());

  // Quando o idioma muda, "t" muda junto e a tela se atualiza sozinha
  readonly t = computed(() => TEXTOS[this.idioma()]);

  constructor() {
    effect(() => {
      const idioma = this.idioma();
      // avisa o navegador e os leitores de tela em que idioma a página está
      this.documento.documentElement.lang = idioma === 'pt' ? 'pt-BR' : idioma;
      try {
        localStorage.setItem(CHAVE, idioma);
      } catch {
        // navegador sem localStorage: só não lembra a escolha
      }
    });
  }

  trocar(idioma: Idioma): void {
    this.idioma.set(idioma);
  }

  // 1º o que a pessoa escolheu antes, 2º o idioma do navegador, 3º português
  private idiomaInicial(): Idioma {
    try {
      const salvo = localStorage.getItem(CHAVE) as Idioma | null;
      if (salvo && IDIOMAS.includes(salvo)) return salvo;
    } catch {
      // segue para o próximo
    }
    const doNavegador = (navigator.language || 'pt').slice(0, 2) as Idioma;
    return IDIOMAS.includes(doNavegador) ? doNavegador : 'pt';
  }
}
