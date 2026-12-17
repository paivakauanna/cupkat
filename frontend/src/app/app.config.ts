import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      // o :slug da rota chega no componente como input
      withComponentInputBinding(),
      // ao abrir outra página, começa do topo
      withInMemoryScrolling({ scrollPositionRestoration: 'top' })
    ),
    // para conversar com o backend (/api/...)
    provideHttpClient(withFetch())
  ]
};
