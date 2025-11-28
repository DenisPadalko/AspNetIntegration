import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './navbar.component.html'
})
export class NavbarComponent {
  user: any = null;

  constructor(private router: Router, private auth: AuthService) { }

  ngOnInit() {
    this.user = this.auth.getCurrentUser();
  }

  go(path: string) {
    this.router.navigate([path]);
  }

  logout() {
    this.auth.logout();
    this.user = null;
    this.router.navigate(['/login']);
  }
}
