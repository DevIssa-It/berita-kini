import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of, BehaviorSubject } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface Article {
  title: string;
  link: string;
  contentSnippet: string;
  isoDate: string;
  image: {
    small: string;
    large: string;
  };
  source: string; // 'CNN Indonesia' or 'Republika News'
  category: string; // e.g. 'nasional', 'olahraga'
}

interface ApiResponse {
  messages?: string;
  message?: string;
  total?: number;
  data?: unknown[];
}

@Injectable({
  providedIn: 'root'
})
export class NewsService {
  private baseUrl = 'https://berita-indo-api-next.vercel.app/api';
  private bookmarksKey = 'berita_kini_bookmarks';

  private _bookmarks = new BehaviorSubject<Article[]>(this.loadBookmarksFromStorage());

  /** Observable stream of bookmarks — always up to date */
  bookmarks$ = this._bookmarks.asObservable();

  constructor(private http: HttpClient) {}

  // =========================================================================
  // Private helpers
  // =========================================================================

  private loadBookmarksFromStorage(): Article[] {
    try {
      const data = localStorage.getItem(this.bookmarksKey);
      return data ? (JSON.parse(data) as Article[]) : [];
    } catch {
      return [];
    }
  }

  private saveBookmarksToStorage(bookmarks: Article[]): void {
    try {
      localStorage.setItem(this.bookmarksKey, JSON.stringify(bookmarks));
    } catch {
      // ignore storage errors
    }
  }

  /**
   * Normalize category name for URL subpaths
   */
  private normalizeCategory(category: string): string {
    const cat = category.toLowerCase().trim();
    if (cat === 'gaya hidup') return 'gaya-hidup';
    if (cat === 'beranda') return 'terbaru';
    return cat;
  }

  /**
   * Parse the real category from the article's link URL
   */
  private extractCategoryFromLink(link: string, defaultCategory: string): string {
    if (!link) return defaultCategory;
    const url = link.toLowerCase();

    if (url.includes('/nasional/') || url.includes('/politik/')) return 'nasional';
    if (url.includes('/internasional/')) return 'internasional';
    if (url.includes('/ekonomi/') || url.includes('/syariah/')) return 'ekonomi';
    if (url.includes('/olahraga/')) return 'olahraga';
    if (url.includes('/teknologi/') || url.includes('/otomotif/') || url.includes('/sains/')) return 'teknologi';
    if (url.includes('/hiburan/') || url.includes('/senggang/') || url.includes('/seni/')) return 'hiburan';
    if (url.includes('/gaya-hidup/') || url.includes('/gaya_hidup/') || url.includes('/travel/') || url.includes('/wisata/')) return 'gaya hidup';

    if (defaultCategory === 'terbaru') {
      try {
        const parsed = new URL(link);
        const segments = parsed.pathname.split('/').filter(Boolean);
        if (segments.length > 0) {
          let candidate = segments[0];
          if (candidate === 'berita' && segments.length > 1) candidate = segments[1];
          if (candidate && candidate.length > 2 && candidate.length < 20) {
            return candidate.replace(/-/g, ' ');
          }
        }
      } catch {
        // ignore URL parsing errors
      }
      return 'nasional';
    }

    return defaultCategory;
  }

  // =========================================================================
  // Public API — News Fetching
  // =========================================================================

  /**
   * Fetch news for a given source and category
   */
  private fetchFromSource(source: 'cnn' | 'republika', category: string): Observable<Article[]> {
    const normCat = this.normalizeCategory(category);
    let url: string;

    if (source === 'cnn') {
      url = normCat === 'terbaru'
        ? `${this.baseUrl}/cnn-news`
        : `${this.baseUrl}/cnn-news/${normCat}`;
    } else {
      url = normCat === 'terbaru'
        ? `${this.baseUrl}/republika-news`
        : `${this.baseUrl}/republika-news/${normCat}`;
    }

    return this.http.get<ApiResponse>(url).pipe(
      map(response => {
        const items = (response.data || []) as Record<string, unknown>[];
        return items.map(item => ({
          title: (item['title'] as string) || '',
          link: (item['link'] as string) || '',
          contentSnippet: (item['contentSnippet'] as string) || '',
          isoDate: (item['isoDate'] as string) || new Date().toISOString(),
          image: {
            small: ((item['image'] as Record<string, string>)?.['small']) || '',
            large: ((item['image'] as Record<string, string>)?.['large']) || '',
          },
          source: source === 'cnn' ? 'CNN Indonesia' : 'Republika News',
          category: this.extractCategoryFromLink((item['link'] as string) || '', category),
        }));
      }),
      catchError(error => {
        console.error(`Error fetching from ${source} for category ${category}:`, error);
        return of([]);
      })
    );
  }

  /**
   * Get merged, sorted, and unique news from both CNN and Republika
   */
  getMergedNews(category: string, sourceFilter: 'all' | 'cnn' | 'republika' = 'all'): Observable<Article[]> {
    const observables: Observable<Article[]>[] = [];

    if (sourceFilter === 'all' || sourceFilter === 'cnn') {
      observables.push(this.fetchFromSource('cnn', category));
    }
    if (sourceFilter === 'all' || sourceFilter === 'republika') {
      observables.push(this.fetchFromSource('republika', category));
    }

    return forkJoin(observables).pipe(
      map(results => {
        const combined = results.reduce((acc, curr) => acc.concat(curr), [] as Article[]);

        const seen = new Set<string>();
        const unique = combined.filter(article => {
          const key = article.link || article.title;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });

        return unique.sort((a, b) => new Date(b.isoDate).getTime() - new Date(a.isoDate).getTime());
      })
    );
  }

  // =========================================================================
  // Public API — Bookmarks (reactive)
  // =========================================================================

  /** Current snapshot of bookmarks */
  get bookmarks(): Article[] {
    return this._bookmarks.value;
  }

  addBookmark(article: Article): void {
    const current = this._bookmarks.value;
    if (!current.some(b => b.link === article.link)) {
      const updated = [article, ...current];
      this._bookmarks.next(updated);
      this.saveBookmarksToStorage(updated);
    }
  }

  removeBookmark(article: Article): void {
    const updated = this._bookmarks.value.filter(b => b.link !== article.link);
    this._bookmarks.next(updated);
    this.saveBookmarksToStorage(updated);
  }

  isBookmarked(article: Article): boolean {
    return this._bookmarks.value.some(b => b.link === article.link);
  }

  toggleBookmark(article: Article): void {
    if (this.isBookmarked(article)) {
      this.removeBookmark(article);
    } else {
      this.addBookmark(article);
    }
  }
}
