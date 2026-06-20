import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Router } from '@angular/router';
import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';
import { ThemeService } from './services/theme.service';
import { NewsService } from './services/news.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  categories = [
    'terbaru',
    'nasional',
    'internasional',
    'ekonomi',
    'olahraga',
    'teknologi',
    'hiburan',
    'gaya hidup',
  ];

  selectedCategory = 'terbaru';
  showBookmarksOnly = false;
  bookmarkCount = 0;

  constructor(
    public themeService: ThemeService,
    private newsService: NewsService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    // Sync bookmark count from reactive service
    this.newsService.bookmarks$.subscribe(bookmarks => {
      this.bookmarkCount = bookmarks.length;
    });

    // Sync selected category from query params
    const url = new URL(window.location.href);
    const cat = url.searchParams.get('category');
    if (cat) this.selectedCategory = cat;
    const bm = url.searchParams.get('bookmarks');
    if (bm === 'true') this.showBookmarksOnly = true;
  }

  onThemeToggle(): void {
    this.themeService.toggle();
  }

  onCategoryChange(category: string): void {
    this.selectedCategory = category;
    this.showBookmarksOnly = false;
    this.router.navigate(['/'], { queryParams: { category } });
  }

  onBookmarksToggle(): void {
    this.showBookmarksOnly = !this.showBookmarksOnly;
    if (this.showBookmarksOnly) {
      this.router.navigate(['/'], { queryParams: { bookmarks: 'true' } });
    } else {
      this.router.navigate(['/']);
    }
  }
}
