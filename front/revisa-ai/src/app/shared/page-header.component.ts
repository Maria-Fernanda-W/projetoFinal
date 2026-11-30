import { Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { LayoutService } from '../core/services/layout.service';

/**
 * Barra superior. Sem "voltar", é uma tela principal (conta e menu no celular);
 * com "voltar", mostra a seta. O conteúdo projetado vira as ações da direita.
 */
@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule],
  templateUrl: './page-header.component.html',
  styleUrl: './page-header.component.scss'
})
export class PageHeaderComponent {
  @Input({ required: true }) titulo!: string;
  /** Título usado no notebook, quando for diferente do celular. */
  @Input() tituloDesktop?: string;
  @Input() voltar?: unknown[];

  layout = inject(LayoutService);
}
