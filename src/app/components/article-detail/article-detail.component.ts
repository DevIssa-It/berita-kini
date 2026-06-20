import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Article } from '../../services/news.service';
import { NewsService } from '../../services/news.service';
import { ArticleStateService } from '../../services/article-state.service';
import { FallbackImgDirective } from '../../directives/fallback-img.directive';

interface Comment {
  id: number;
  author: string;
  avatar: string;
  role?: string;
  date: string;
  content: string;
  replies?: Comment[];
}

@Component({
  selector: 'app-article-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, FallbackImgDirective],
  templateUrl: './article-detail.component.html',
  styleUrl: './article-detail.component.css',
})
export class ArticleDetailComponent implements OnInit, OnDestroy {
  article: Article | null = null;
  bookmarked = false;

  get popularArticles(): Article[] {
    return this.articleState.articles.slice(1, 4);
  }

  get relatedArticles(): Article[] {
    return this.articleState.articles.slice(4, 7);
  }

  // Share URL getters
  get shareUrlFacebook(): string {
    return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(this.article?.link ?? '')}`;
  }
  get shareUrlTwitter(): string {
    const text = encodeURIComponent(this.article?.title ?? '');
    const url = encodeURIComponent(this.article?.link ?? '');
    return `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
  }
  get shareUrlWhatsApp(): string {
    const text = encodeURIComponent(`${this.article?.title ?? ''} - ${this.article?.link ?? ''}`);
    return `https://wa.me/?text=${text}`;
  }

  // Comments state
  newCommentText = '';
  replyCommentText = '';
  activeReplyCommentId: number | null = null;
  commentsPage = 1;
  commentsPerPage = 5;

  comments: Comment[] = [];

  private get commentsKey(): string {
    return this.article ? `berita_kini_comments_${this.article.link}` : '';
  }

  private loadComments(): void {
    if (!this.article) return;
    try {
      const stored = localStorage.getItem(this.commentsKey);
      if (stored) {
        this.comments = JSON.parse(stored) as Comment[];
      } else {
        // Default seed comments for demonstration
        this.comments = [
          {
            id: 1,
            author: 'JUANIS YUSNIQ NUR HIDAY',
            avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&h=80&q=80',
            date: '20 Mar 2024 11:15',
            content: 'Mohon maaf, apakah sertifikatnya sudah bisa didownload ya? Karena saya masuk ke dashboard ada konfirmasi bahwa H-1 setelah pelatihan bagaiman ya solusinya?',
            replies: [
              {
                id: 101,
                author: 'ISMAWATI KUSUMAWARNI',
                role: 'ADMIN',
                avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=80&h=80&q=80',
                date: '20 Mar 2024 13:19',
                content: 'Siapa saja yang mengikuti sharing session akan menerima email link sertifikat H+1. Silakan periksa folder spam Anda secara berkala, atau hubungi CS kami jika belum menerima.',
              },
            ],
          },
          {
            id: 2,
            author: 'Ahmad Nurfandi',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&h=80&q=80',
            date: '19 Jun 2026 19:15',
            content: 'Sangat bermanfaat sekali isi materi dari sharing session ini, pelayanan prima di rumah sakit Dr. Soetomo memang perlu dipertahankan dan terus ditingkatkan!',
          },
        ];
      }
    } catch {
      // Fallback
      this.comments = [];
    }
  }

  private saveComments(): void {
    if (!this.commentsKey) return;
    try {
      localStorage.setItem(this.commentsKey, JSON.stringify(this.comments));
    } catch {
      // ignore
    }
  }

  private subs = new Subscription();

  constructor(
    private newsService: NewsService,
    private articleState: ArticleStateService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    // Get article from state service (supports page refresh via sessionStorage)
    this.article = this.articleState.getSelectedArticle();

    // Dynamically load article comments
    this.loadComments();

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Sync bookmark state reactively
    this.subs.add(
      this.newsService.bookmarks$.subscribe(() => {
        if (this.article) {
          this.bookmarked = this.newsService.isBookmarked(this.article);
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  goHome(event: Event): void {
    event.preventDefault();
    this.router.navigate(['/']);
  }

  filterByCategory(event: Event, category: string): void {
    event.preventDefault();
    this.router.navigate(['/'], { queryParams: { category } });
  }

  toggleBookmark(): void {
    if (this.article) {
      this.newsService.toggleBookmark(this.article);
    }
  }

  onRelatedArticleClick(article: Article): void {
    this.articleState.setSelectedArticle(article);
    const slug = this.articleState.generateSlug(article.title);
    this.router.navigate(['/artikel', slug]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // =========================================================================
  // Comments
  // =========================================================================

  addComment(): void {
    if (!this.newCommentText.trim()) return;

    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
      + ' ' + now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    const newComment: Comment = {
      id: Date.now(),
      author: 'Pembaca Setia',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80',
      date: dateStr,
      content: this.newCommentText.trim(),
      replies: [],
    };

    this.comments.unshift(newComment);
    this.saveComments();
    this.newCommentText = '';
    this.commentsPage = 1;
  }

  toggleReplyForm(commentId: number): void {
    this.activeReplyCommentId = this.activeReplyCommentId === commentId ? null : commentId;
    this.replyCommentText = '';
  }

  cancelReply(): void {
    this.activeReplyCommentId = null;
    this.replyCommentText = '';
  }

  submitReply(commentId: number): void {
    if (!this.replyCommentText.trim()) return;

    const parentComment = this.comments.find(c => c.id === commentId);
    if (!parentComment) return;

    if (!parentComment.replies) parentComment.replies = [];

    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
      + ' ' + now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    parentComment.replies.push({
      id: Date.now(),
      author: 'Pembaca Setia',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80',
      date: dateStr,
      content: this.replyCommentText.trim(),
    });

    this.saveComments();
    this.activeReplyCommentId = null;
    this.replyCommentText = '';
  }

  get paginatedComments(): Comment[] {
    const start = (this.commentsPage - 1) * this.commentsPerPage;
    return this.comments.slice(start, start + this.commentsPerPage);
  }

  get totalCommentPages(): number {
    return Math.ceil(this.comments.length / this.commentsPerPage) || 1;
  }
}
