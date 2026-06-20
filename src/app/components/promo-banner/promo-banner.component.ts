import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FallbackImgDirective } from '../../directives/fallback-img.directive';

interface Slide {
  title: string;
  description: string;
  image: string;
  bgClass: string;
  label?: string;
}

@Component({
  selector: 'app-promo-banner',
  standalone: true,
  imports: [CommonModule, FallbackImgDirective],
  templateUrl: './promo-banner.component.html',
  styleUrl: './promo-banner.component.css',
})
export class PromoBannerComponent implements OnInit, OnDestroy {
  readonly adventureFallback =
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80';

  slides: Slide[] = [
    {
      title: 'Petualangan<br>Edukatif bersama<br>Malang Mbois<br>City Tour!',
      description: 'Petualangan Edukatif bersama Malang<br>Mbois City Tour!',
      image: 'Foto.png',
      bgClass: 'bg-[#00c999]',
    },
    {
      title: 'Keindahan Eksotis<br>Pesona Matahari<br>Terbit Kawah<br>Gunung Bromo!',
      description: 'Jelajahi panorama lautan pasir berbisik dan keindahan<br>sunrise terpopuler di dunia bersama keluarga.',
      image: 'https://images.unsplash.com/photo-1588668214407-6ee952701b52?auto=format&fit=crop&w=600&q=80',
      bgClass: 'bg-[#FF8C32]',
      label: 'Kawah Gunung Bromo',
    },
    {
      title: 'Konservasi Alam<br>Pantai Tiga Warna<br>Eksotisme Bahari<br>Kabupaten Malang!',
      description: 'Nikmati keindahan gradasi air laut yang asri, berenang<br>bersama terumbu karang, dan jelajahi hutan mangrove.',
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
      bgClass: 'bg-[#7042F4]',
      label: 'Pantai Tiga Warna',
    },
  ];

  currentIndex = 0;
  isAnimating = false;
  private autoSlideInterval: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.startAutoSlide();
  }

  ngOnDestroy(): void {
    this.stopAutoSlide();
  }

  get currentSlide(): Slide {
    return this.slides[this.currentIndex];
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

  startAutoSlide(): void {
    this.stopAutoSlide();
    this.autoSlideInterval = setInterval(() => {
      this.currentIndex = (this.currentIndex + 1) % this.slides.length;
      this.triggerAnimation();
    }, 7000);
  }

  stopAutoSlide(): void {
    if (this.autoSlideInterval !== null) {
      clearInterval(this.autoSlideInterval);
      this.autoSlideInterval = null;
    }
  }
}
