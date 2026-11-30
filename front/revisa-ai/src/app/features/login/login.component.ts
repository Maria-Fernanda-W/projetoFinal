import { Component, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { AuthService } from '../../core/services/auth.service';
import { mensagemErro } from '../../core/utils/erro';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = '';
  senha = '';
  erro = '';
  mostrarSenha = false;
  enviando = false;

  entrar(form: NgForm): void {
    this.erro = '';
    if (form.invalid || this.enviando) {
      form.control.markAllAsTouched();
      return;
    }
    this.enviando = true;
    this.auth.login(this.email.trim(), this.senha).subscribe({
      next: () => this.router.navigate(['/inicio']),
      error: (e: HttpErrorResponse) => {
        this.enviando = false;
        this.erro = e.status === 401 ? 'E-mail ou senha inválidos.' : mensagemErro(e, 'Não foi possível entrar.');
      }
    });
  }
}
