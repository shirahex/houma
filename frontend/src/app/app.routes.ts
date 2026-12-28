import { Routes } from '@angular/router';
import { signedInGuard } from './core/sign-in-redirect';
import { INFO_PAGES } from './shared/info-pages';
import { TEXTS } from './shared/texts';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/home/home-page').then((file) => file.HomePage),
  },
  {
    path: 'autour',
    title: TEXTS.titles.around,
    loadComponent: () => import('./features/feed/feed-page').then((file) => file.FeedPage),
  },
  {
    path: 'recherche',
    title: TEXTS.titles.search,
    loadComponent: () => import('./features/search/search-page').then((file) => file.SearchPage),
  },
  {
    path: 'questions/nouvelle',
    title: TEXTS.titles.ask,
    loadComponent: () => import('./features/ask/ask-page').then((file) => file.AskPage),
  },
  {
    path: 'questions/:id',
    title: TEXTS.titles.question,
    loadComponent: () =>
      import('./features/question/question-page').then((file) => file.QuestionPage),
  },
  {
    path: 'favoris',
    title: TEXTS.titles.favorites,
    canActivate: [signedInGuard],
    loadComponent: () =>
      import('./features/favorites/favorites-page').then((file) => file.FavoritesPage),
  },
  {
    path: 'mes-questions',
    title: TEXTS.titles.mine,
    canActivate: [signedInGuard],
    loadComponent: () =>
      import('./features/my-questions/my-questions-page').then((file) => file.MyQuestionsPage),
  },
  {
    path: 'lieu',
    title: TEXTS.titles.place,
    loadComponent: () => import('./features/place/place-page').then((file) => file.PlacePage),
  },
  {
    path: 'profil',
    title: TEXTS.titles.profile,
    loadComponent: () => import('./features/profile/profile-page').then((file) => file.ProfilePage),
  },
  {
    path: 'connexion',
    title: TEXTS.titles.signIn,
    loadComponent: () => import('./features/auth/sign-in-page').then((file) => file.SignInPage),
  },
  {
    path: 'inscription',
    title: TEXTS.titles.signUp,
    loadComponent: () => import('./features/auth/sign-up-page').then((file) => file.SignUpPage),
  },
  ...INFO_PAGES.map((page) => ({
    path: page.path,
    title: page.title,
    data: { page },
    loadComponent: () => import('./features/info/info-page').then((file) => file.InfoPage),
  })),
  {
    path: '**',
    title: TEXTS.titles.notFound,
    loadComponent: () =>
      import('./features/not-found/not-found-page').then((file) => file.NotFoundPage),
  },
];
