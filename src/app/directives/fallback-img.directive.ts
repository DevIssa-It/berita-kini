import { Directive, HostListener, Input } from '@angular/core';

const DEFAULT_NEWS_FALLBACK =
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=800&q=80';

/**
 * FallbackImgDirective — shows a placeholder when an image fails to load.
 *
 * Usage:
 *   <img [src]="article.image.large" alt="..." fallbackSrc>
 *   <img [src]="article.image.large" alt="..." [fallbackSrc]="customUrl">
 */
@Directive({
  selector: 'img[fallbackSrc]',
  standalone: true,
})
export class FallbackImgDirective {
  @Input() fallbackSrc: string = DEFAULT_NEWS_FALLBACK;

  @HostListener('error', ['$event'])
  onError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.src !== this.fallbackSrc) {
      img.src = this.fallbackSrc;
    }
  }
}
