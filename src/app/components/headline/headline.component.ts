import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Article } from '../../services/news.service';
import { FallbackImgDirective } from '../../directives/fallback-img.directive';

@Component({
  selector: 'app-headline',
  standalone: true,
  imports: [CommonModule, FallbackImgDirective],
  templateUrl: './headline.component.html',
  styleUrl: './headline.component.css',
})
export class HeadlineComponent implements OnChanges, OnInit, OnDestroy {
  @Input() articles: Article[] = [];
  @Input() selectedCategory: string = 'terbaru';
  @Input() loading: boolean = false;

  @Output() articleClick = new EventEmitter<Article>();

  currentIndex = 0;
  maxHeadlines = 5;
  isAnimating = false;
  dotsArray: null[] = [];

  private autoSlideInterval: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.startAutoSlide();
  }

  ngOnDestroy(): void {
    this.stopAutoSlide();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['articles']) {
      this.currentIndex = 0;
      this.maxHeadlines = Math.min(this.articles.length, 5);
      this.dotsArray = Array(this.maxHeadlines).fill(null);
      this.startAutoSlide();
    }
  }

  get currentArticle(): Article {
    return this.articles[this.currentIndex];
  }

  triggerAnimation(): void {
    this.isAnimating = true;
    setTimeout(() => { this.isAnimating = false; }, 50);
  }

  selectIndex(index: number): void {
    if (this.currentIndex !== index) {
      this.currentIndex = index;
      this.triggerAnimation();
      this.startAutoSlide();
    }
  }

  nextArticle(): void {
    if (this.articles.length <= 1) return;
    this.currentIndex = this.currentIndex < this.maxHeadlines - 1
      ? this.currentIndex + 1
      : 0;
    this.triggerAnimation();
    this.startAutoSlide();
  }

  prevArticle(): void {
    if (this.articles.length <= 1) return;
    this.currentIndex = this.currentIndex > 0
      ? this.currentIndex - 1
      : this.maxHeadlines - 1;
    this.triggerAnimation();
    this.startAutoSlide();
  }

  startAutoSlide(): void {
    this.stopAutoSlide();
    this.autoSlideInterval = setInterval(() => {
      if (this.articles && this.articles.length > 1 && !this.loading) {
        this.currentIndex = this.currentIndex < this.maxHeadlines - 1
          ? this.currentIndex + 1
          : 0;
        this.triggerAnimation();
      }
    }, 6000);
  }

  stopAutoSlide(): void {
    if (this.autoSlideInterval !== null) {
      clearInterval(this.autoSlideInterval);
      this.autoSlideInterval = null;
    }
  }

  viewArticle(event: Event): void {
    event.preventDefault();
    if (this.currentArticle) {
      this.articleClick.emit(this.currentArticle);
    }
  }
}
