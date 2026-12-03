import { Component, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule, NgForm, NgModel } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';
import { mensagemErro } from '../../core/utils/erro';
import { PageHeaderComponent } from '../../shared/page-header.component';

@Component({
  selector: 'app-cadastro-usuario',
  standalone: true,
  imports: [FormsModule, RouterLink, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule,
    PageHeaderComponent],
  templateUrl: './cadastro-usuario.component.html',
  styleUrl: './cadastro-usuario.component.scss'
})
export class CadastroUsuarioComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private avisos = inject(MatSnackBar);

  nome = '';
  email = '';
  senha = '';
  erro = '';
  mostrarSenha = false;
  enviando = false;

  constructor() {
    // Criar conta também encerra a demonstração.
    if (this.auth.demonstracao()) {
      this.auth.logout();
    }
  }

  cadastrar(form: NgForm, campoEmail: NgModel): void {
    this.erro = '';
    if (form.invalid || this.enviando) {
      form.control.markAllAsTouched();
      return;
    }
    this.enviando = true;
    this.auth.cadastrar(this.nome.trim(), this.email.trim(), this.senha).subscribe({
      next: () => {
        this.avisos.open('Conta criada. Entre com seu e-mail e senha.', 'OK', { duration: 5000 });
        this.router.navigate(['/login']);
      },
      error: (e: HttpErrorResponse) => {
        this.enviando = false;
        if (e.status === 409) {
          campoEmail.control.setErrors({ duplicado: true });
        } else {
          this.erro = mensagemErro(e, 'Não foi possível criar a conta.');
        }
      }
    });
  }
}
