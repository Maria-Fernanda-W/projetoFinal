import { Injectable, inject, signal } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';

@Injectable({ providedIn: 'root' })
export class LayoutService {
  private breakpoints = inject(BreakpointObserver);

  /** Menu lateral do celular. */
  readonly menuAberto = signal(false);

  get desktop(): boolean {
    return this.breakpoints.isMatched('(min-width: 960px)');
  }
}
