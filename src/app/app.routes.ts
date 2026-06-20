import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/home/home.component').then(m => m.HomeComponent),
  },
  {
    path: 'artikel/:slug',
    loadComponent: () =>
      import('./components/article-detail/article-detail.component').then(
        m => m.ArticleDetailComponent
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
