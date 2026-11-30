import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { Veiculo } from '../../../core/models/veiculo.model';
import { VeiculoService } from '../../../core/services/veiculo.service';
import { formatarKm } from '../../../core/utils/formato';
import { EstadoComponent } from '../../../shared/estado.component';
import { MenuAdicionarComponent } from '../../../shared/menu-adicionar.component';
import { PageHeaderComponent } from '../../../shared/page-header.component';
import { SemVeiculosComponent } from '../../../shared/sem-veiculos.component';

@Component({
  selector: 'app-veiculo-list',
  standalone: true,
  imports: [RouterLink, MatIconModule, EstadoComponent, MenuAdicionarComponent, PageHeaderComponent,
    SemVeiculosComponent],
  templateUrl: './veiculo-list.component.html',
  styleUrl: './veiculo-list.component.scss'
})
export class VeiculoListComponent implements OnInit {
  private service = inject(VeiculoService);

  veiculos: Veiculo[] = [];
  carregando = true;
  erro = '';
  km = formatarKm;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.erro = '';
    this.service.listar().subscribe({
      next: veiculos => {
        this.veiculos = veiculos;
        this.carregando = false;
      },
      error: () => this.erro = 'Não foi possível carregar os veículos.'
    });
  }
}
