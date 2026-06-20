import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private _isDarkMode = new BehaviorSubject<boolean>(
    document.documentElement.classList.contains('dark')
  );

  isDarkMode$ = this._isDarkMode.asObservable();

  get isDarkMode(): boolean {
    return this._isDarkMode.value;
  }

  toggle(): void {
    const next = !this._isDarkMode.value;
    this._isDarkMode.next(next);

    if (next) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }
}
