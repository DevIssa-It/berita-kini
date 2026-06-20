import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Article } from '../../services/news.service';
import { FallbackImgDirective } from '../../directives/fallback-img.directive';

@Component({
  selector: 'app-popular',
  standalone: true,
  imports: [CommonModule, FallbackImgDirective],
  templateUrl: './popular.component.html',
  styleUrl: './popular.component.css',
})
export class PopularComponent {
  @Input() articles: Article[] = [];
  @Input() loading: boolean = false;
  @Output() articleClick = new EventEmitter<Article>();

  onArticleClick(article: Article): void {
    this.articleClick.emit(article);
  }
}
