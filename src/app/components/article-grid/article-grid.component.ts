import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Article } from '../../services/news.service';
import { FallbackImgDirective } from '../../directives/fallback-img.directive';

@Component({
  selector: 'app-article-grid',
  standalone: true,
  imports: [CommonModule, FormsModule, FallbackImgDirective],
  templateUrl: './article-grid.component.html',
  styleUrl: './article-grid.component.css',
})
export class ArticleGridComponent implements OnChanges {
  @Input() articles: Article[] = [];
  @Input() loading: boolean = false;
  @Input() isBookmarksMode: boolean = false;
  @Output() articleClick = new EventEmitter<Article>();
  @Output() sourceFilterChange = new EventEmitter<'all' | 'cnn' | 'republika'>();

  searchQuery: string = '';
  currentSource: 'all' | 'cnn' | 'republika' = 'all';
  currentPage: number = 1;
  readonly pageSize: number = 8;

  filteredArticles: Article[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['articles']) {
      this.filterAndReset();
    }
  }

  setSource(source: 'all' | 'cnn' | 'republika'): void {
    this.currentSource = source;
    this.sourceFilterChange.emit(source);
    this.filterAndReset();
  }

  onSearchChange(): void {
    this.filterAndReset();
  }

  private filterAndReset(): void {
    this.currentPage = 1;
    this.applyFiltering();
  }

  private applyFiltering(): void {
    let result = [...this.articles];

    if (this.currentSource === 'cnn') {
      result = result.filter(a => a.source.includes('CNN'));
    } else if (this.currentSource === 'republika') {
      result = result.filter(a => a.source.includes('Republika'));
    }

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase().trim();
      result = result.filter(a =>
        a.title.toLowerCase().includes(q) ||
        a.contentSnippet.toLowerCase().includes(q)
      );
    }

    this.filteredArticles = result;
  }

  get paginatedArticles(): Article[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredArticles.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredArticles.length / this.pageSize) || 1;
  }

  get startIndex(): number {
    return (this.currentPage - 1) * this.pageSize;
  }

  get endIndex(): number {
    return Math.min(this.startIndex + this.pageSize, this.filteredArticles.length);
  }

  setPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      const element = document.querySelector('section.mt-20');
      element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  get visiblePages(): number[] {
    const total = this.totalPages;
    const current = this.currentPage;
    const pages: number[] = [];

    if (total <= 5) {
      for (let i = 1; i <= total; i++) pages.push(i);
    } else {
      pages.push(1);
      if (current > 3) pages.push(-1);
      const start = Math.max(2, current - 1);
      const end = Math.min(total - 1, current + 1);
      for (let i = start; i <= end; i++) {
        if (!pages.includes(i)) pages.push(i);
      }
      if (current < total - 2) pages.push(-1);
      if (!pages.includes(total)) pages.push(total);
    }

    return pages;
  }

  onArticleClick(article: Article): void {
    this.articleClick.emit(article);
  }
}
