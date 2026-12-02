import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { LoginRequest, RegisterRequest } from '../../models/user.model';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './auth.html',
  styleUrl: './auth.css'
})
export class AuthComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly isLoginMode = signal<boolean>(true);
  readonly isLoading = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  loginData: LoginRequest = {
    login: '',
    password: ''
  };

  registerData: RegisterRequest = {
    username: '',
    email: '',
    password: ''
  };

  ngOnInit(): void {
    this.route.url.subscribe(segments => {
      const path = segments[0]?.path;
      this.isLoginMode.set(path !== 'register');
    });
  }

  toggleMode(loginMode: boolean): void {
    this.isLoginMode.set(loginMode);
    this.errorMessage.set(null);
    this.successMessage.set(null);
  }

  onSubmit(): void {
    this.errorMessage.set(null);
    this.successMessage.set(null);
    this.isLoading.set(true);

    if (this.isLoginMode()) {
      this.authService.login(this.loginData).subscribe({
        next: () => {
          this.isLoading.set(false);
          this.router.navigate(['/']);
        },
        error: (err) => {
          this.isLoading.set(false);
          this.errorMessage.set(err.error?.message || 'Falha ao autenticar. Verifique seus dados.');
        }
      });
    } else {
      this.authService.register(this.registerData).subscribe({
        next: () => {
          this.isLoading.set(false);
          this.successMessage.set('Conta criada com sucesso! Redirecionando...');
          setTimeout(() => {
            this.router.navigate(['/']);
          }, 1200);
        },
        error: (err) => {
          this.isLoading.set(false);
          if (err.error?.fieldErrors) {
            const firstError = Object.values(err.error.fieldErrors)[0] as string;
            this.errorMessage.set(firstError);
          } else {
            this.errorMessage.set(err.error?.message || 'Falha ao criar conta.');
          }
        }
      });
    }
  }
}
