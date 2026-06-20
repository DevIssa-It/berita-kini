import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { NewsService, Article } from './news.service';

describe('NewsService', () => {
  let service: NewsService;
  let httpMock: HttpTestingController;

  const mockArticle: Article = {
    title: 'Test Article Title',
    link: 'https://example.com/nasional/test-article',
    contentSnippet: 'This is a snippet.',
    isoDate: new Date().toISOString(),
    image: {
      small: '',
      large: ''
    },
    source: 'CNN Indonesia',
    category: 'nasional'
  };

  beforeEach(() => {
    // Clear localStorage before each test so service starts with clean state
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        NewsService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ]
    });
    service = TestBed.inject(NewsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // =========================================================================
  // Bookmarks Tests
  // =========================================================================
  describe('Bookmarks', () => {
    it('should initialize with empty bookmarks when localStorage is empty', () => {
      expect(service.bookmarks.length).toBe(0);
    });

    it('should add a bookmark and save to localStorage', () => {
      service.addBookmark(mockArticle);

      expect(service.bookmarks.length).toBe(1);
      expect(service.bookmarks[0].title).toBe(mockArticle.title);
      expect(service.isBookmarked(mockArticle)).toBeTrue();

      const stored = localStorage.getItem('berita_kini_bookmarks');
      expect(stored).toBeTruthy();
      if (stored) {
        const parsed = JSON.parse(stored) as Article[];
        expect(parsed.length).toBe(1);
        expect(parsed[0].title).toBe(mockArticle.title);
      }
    });

    it('should not add duplicate bookmarks', () => {
      service.addBookmark(mockArticle);
      service.addBookmark(mockArticle);

      expect(service.bookmarks.length).toBe(1);
    });

    it('should remove a bookmark and update localStorage', () => {
      service.addBookmark(mockArticle);
      expect(service.bookmarks.length).toBe(1);

      service.removeBookmark(mockArticle);
      expect(service.bookmarks.length).toBe(0);
      expect(service.isBookmarked(mockArticle)).toBeFalse();

      const stored = localStorage.getItem('berita_kini_bookmarks');
      if (stored) {
        const parsed = JSON.parse(stored) as Article[];
        expect(parsed.length).toBe(0);
      }
    });

    it('should toggle a bookmark', () => {
      expect(service.isBookmarked(mockArticle)).toBeFalse();

      service.toggleBookmark(mockArticle);
      expect(service.isBookmarked(mockArticle)).toBeTrue();

      service.toggleBookmark(mockArticle);
      expect(service.isBookmarked(mockArticle)).toBeFalse();
    });
  });

  // =========================================================================
  // News Fetching Tests
  // =========================================================================
  describe('News Fetching', () => {
    it('should fetch and map news correctly', (done) => {
      const mockResponse = {
        data: [
          {
            title: 'Indo News 1',
            link: 'https://example.com/olahraga/indo-news-1',
            contentSnippet: 'Snippet description',
            isoDate: '2026-06-20T10:00:00.000Z',
            image: {
              small: 'small.jpg',
              large: 'large.jpg'
            }
          }
        ]
      };

      service.getMergedNews('olahraga', 'cnn').subscribe(articles => {
        expect(articles.length).toBe(1);
        expect(articles[0].title).toBe('Indo News 1');
        expect(articles[0].source).toBe('CNN Indonesia');
        expect(articles[0].category).toBe('olahraga');
        done();
      });

      const req = httpMock.expectOne('https://berita-indo-api-next.vercel.app/api/cnn-news/olahraga');
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });
  });
});
