import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { HeadlineComponent } from '../../components/headline/headline.component';
import { PopularComponent } from '../../components/popular/popular.component';
import { ArticleGridComponent } from '../../components/article-grid/article-grid.component';
import { PromoBannerComponent } from '../../components/promo-banner/promo-banner.component';
import { NewsService, Article } from '../../services/news.service';
import { ArticleStateService } from '../../services/article-state.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    HeadlineComponent,
    PopularComponent,
    ArticleGridComponent,
    PromoBannerComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit, OnDestroy {
  articles: Article[] = [];
  loading = false;
  selectedCategory = 'terbaru';
  currentSourceFilter: 'all' | 'cnn' | 'republika' = 'all';
  showBookmarksOnly = false;
  bookmarkedArticles: Article[] = [];

  private subs = new Subscription();

  constructor(
    private newsService: NewsService,
    private articleState: ArticleStateService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    // React to query params (category, bookmarks)
    this.subs.add(
      this.route.queryParams.subscribe(params => {
        const cat = params['category'] as string | undefined;
        const bm = params['bookmarks'] as string | undefined;

        this.showBookmarksOnly = bm === 'true';
        const newCategory = cat || 'terbaru';

        if (newCategory !== this.selectedCategory || !this.articles.length) {
          this.selectedCategory = newCategory;
          this.fetchNews();
        } else {
          this.selectedCategory = newCategory;
        }
      })
    );

    // Keep bookmark list in sync
    this.subs.add(
      this.newsService.bookmarks$.subscribe(bookmarks => {
        this.bookmarkedArticles = bookmarks;
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  fetchNews(): void {
    this.loading = true;
    this.newsService.getMergedNews(this.selectedCategory, this.currentSourceFilter).subscribe({
      next: data => {
        this.articles = data;
        this.articleState.setArticles(data);
        this.loading = false;
      },
      error: err => {
        console.error('Failed to load news articles', err);
        this.articles = [];
        this.loading = false;
      },
    });
  }

  onArticleSelect(article: Article): void {
    this.articleState.setSelectedArticle(article);
    const slug = this.articleState.generateSlug(article.title);
    this.router.navigate(['/artikel', slug]);
  }

  onSourceFilterChange(source: 'all' | 'cnn' | 'republika'): void {
    this.currentSourceFilter = source;
    if (!this.showBookmarksOnly) {
      this.fetchNews();
    }
  }
}
