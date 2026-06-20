import { Component, Output, EventEmitter, Input, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent {
  @Input() categories: string[] = [];
  @Input() selectedCategory: string = '';
  @Input() bookmarkCount: number = 0;
  @Input() showBookmarks: boolean = false;
  @Input() isDarkMode: boolean = false;

  @Output() categoryChange = new EventEmitter<string>();
  @Output() bookmarksToggle = new EventEmitter<void>();
  @Output() themeToggle = new EventEmitter<void>();

  mobileMenuOpen = false;
  isScrolled = false;

  @HostListener('window:scroll', [])
  onWindowScroll(): void {
    this.isScrolled = window.scrollY > 20;
  }

  selectCategory(category: string): void {
    this.categoryChange.emit(category);
    this.mobileMenuOpen = false;
  }

  toggleBookmarks(): void {
    this.bookmarksToggle.emit();
    this.mobileMenuOpen = false;
  }

  toggleTheme(): void {
    this.themeToggle.emit();
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  onLogoClick(event: Event): void {
    event.preventDefault();
    this.selectCategory(this.categories[0] || 'terbaru');
  }
}
