import { Component, Output, EventEmitter, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';
import { User } from '../../models/user.model';
import { MenuService } from '../../core/services/menu.service';
import { MenuItem } from '../../models/menu.model';
import { MenuIconComponent } from '../menu-item/menu-icon.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, MenuIconComponent],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  user: User | null;
  userMenuOpen = false;
  navMenuOpen = false;

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  readonly menuService = inject(MenuService);

  constructor() {
    this.user = this.authService.currentUserValue;
  }

  ngOnInit(): void {
    if (this.authService.currentUserValue && this.menuService.menus().length === 0) {
      this.menuService.fetchMenus().subscribe();
    }
  }

  logout(): void {
    this.userMenuOpen = false;
    this.navMenuOpen = false;
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  onNavMenuToggle(): void {
    this.navMenuOpen = !this.navMenuOpen;
  }

  closeNavMenu(): void {
    this.navMenuOpen = false;
  }

  onUserMenuToggle(): void {
    this.userMenuOpen = !this.userMenuOpen;
  }

  closeUserMenu(): void {
    this.userMenuOpen = false;
  }

  /** Flatten menu tree to linkable items for top nav (deduplicated by menuId) */
  getNavItems(): MenuItem[] {
    const seen = new Set<number>();
    const items: MenuItem[] = [];
    const visit = (list: MenuItem[]) => {
      for (const item of list) {
        if (item.url && !seen.has(item.menuId)) {
          seen.add(item.menuId);
          items.push(item);
        }
        if (item.children?.length) {
          visit(item.children);
        }
      }
    };
    visit(this.menuService.menus());
    return items;
  }

  /** Returns route path for routerLink (string form) */
  linkUrl(item: MenuItem): string {
    if (!item?.url) return '/dashboard';
    const url = item.url.trim();
    return url.startsWith('/') ? url : `/${url}`;
  }

  /** Returns route segments for routerLink (array form - first segment absolute for correct resolution) */
  linkSegments(item: MenuItem): string[] {
    const path = this.linkUrl(item);
    const parts = path.split('/').filter(Boolean);
    if (parts.length === 0) return ['/dashboard'];
    return ['/' + parts[0], ...parts.slice(1)];
  }

  /** Navigate to menu item (use when routerLink has issues) */
  navigateTo(item: MenuItem): void {
    const url = this.linkUrl(item);
    this.router.navigateByUrl(url);
    this.closeNavMenu();
  }
}
