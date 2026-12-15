import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth/auth.service';
import { AuthStateService } from './core/auth/auth-state.service';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly authState = inject(AuthStateService);
  protected readonly mobileMenuOpen = signal(false);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected get dashboardRoute(): string {
    return this.authState.defaultRoute();
  }

  protected toggleMenu(): void {
    this.mobileMenuOpen.update((isOpen) => !isOpen);
  }

  protected closeMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  protected signOut(): void {
    this.authService.logout();
    this.closeMenu();
    void this.router.navigateByUrl('/');
  }
}
