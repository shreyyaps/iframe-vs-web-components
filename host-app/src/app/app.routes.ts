import { Routes } from '@angular/router';
import { AboutComponent } from './pages/about/about';
import { ContactComponent } from './pages/contact/contact';
import { HomeComponent } from './pages/home/home';
import { PerformanceComponent } from './pages/performance/performance';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Northwind Corp — Home' },
  { path: 'about', component: AboutComponent, title: 'Northwind Corp — About' },
  { path: 'contact', component: ContactComponent, title: 'Northwind Corp — Contact' },
  { path: 'performance', component: PerformanceComponent, title: 'Northwind Corp — Performance' },
  { path: '**', redirectTo: '' },
];
