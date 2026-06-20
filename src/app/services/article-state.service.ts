import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Article } from './news.service';

@Injectable({
  providedIn: 'root'
})
export class ArticleStateService {
  private _selectedArticle = new BehaviorSubject<Article | null>(null);
  private _articles = new BehaviorSubject<Article[]>([]);

  selectedArticle$ = this._selectedArticle.asObservable();
  articles$ = this._articles.asObservable();

  setSelectedArticle(article: Article): void {
    this._selectedArticle.next(article);
    try {
      sessionStorage.setItem('selected_article', JSON.stringify(article));
    } catch {
      // ignore storage errors
    }
  }

  clearSelectedArticle(): void {
    this._selectedArticle.next(null);
    sessionStorage.removeItem('selected_article');
  }

  getSelectedArticle(): Article | null {
    if (this._selectedArticle.value) {
      return this._selectedArticle.value;
    }
    try {
      const stored = sessionStorage.getItem('selected_article');
      if (stored) {
        const article = JSON.parse(stored) as Article;
        this._selectedArticle.next(article);
        return article;
      }
    } catch {
      // ignore storage errors
    }
    return null;
  }

  setArticles(articles: Article[]): void {
    this._articles.next(articles);
  }

  get articles(): Article[] {
    return this._articles.value;
  }

  generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 80)
      .replace(/-$/, '');
  }
}
