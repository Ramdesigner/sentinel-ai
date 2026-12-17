import { installSpotlight } from './shared/spotlight';
import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding, withHashLocation, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { MatIconRegistry } from '@angular/material/icon';
import { routes } from './app.routes';

/** True only inside the packed single-file demo (set by scripts/single-html.mjs): it runs from file://, so routes go in the hash. */
const SINGLE_FILE = !!(globalThis as { __SN_SINGLE__?: boolean }).__SN_SINGLE__;

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes, withComponentInputBinding(), withViewTransitions({
      skipInitialTransition: true,
      // Smooth page transitions; skip quietly when the tab is hidden (browsers abort them).
      onViewTransitionCreated: ({ transition }) => {
        if (document.hidden) transition.skipTransition();
        transition.ready.catch(() => {});
        transition.finished.catch(() => {});
        transition.updateCallbackDone.catch(() => {});
      },
    }), withInMemoryScrolling({ scrollPositionRestoration: 'top' }), ...(SINGLE_FILE ? [withHashLocation()] : [])),
    // Use Material Symbols Rounded for every <mat-icon>
    provideAppInitializer(() => { inject(MatIconRegistry).setDefaultFontSetClass('material-symbols-rounded');
      installSpotlight(); }),
  ],
};
