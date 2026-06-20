import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Article } from '../../services/news.service';
import { FallbackImgDirective } from '../../directives/fallback-img.directive';

@Component({
  selector: 'app-article-modal',
  standalone: true,
  imports: [CommonModule, FallbackImgDirective],
  templateUrl: './article-modal.component.html',
  styleUrl: './article-modal.component.css',
})
export class ArticleModalComponent {
  @Input() article!: Article;
  @Input() isBookmarked: boolean = false;

  @Output() close = new EventEmitter<void>();
  @Output() bookmarkToggle = new EventEmitter<Article>();

  closeModal(): void {
    this.close.emit();
  }

  toggleBookmark(): void {
    this.bookmarkToggle.emit(this.article);
  }
}
