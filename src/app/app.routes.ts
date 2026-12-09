import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { AlbumDetailsComponent } from './pages/album-details/album-details';
import { AuthComponent } from './pages/auth/auth';
import { ProfileComponent } from './pages/profile/profile';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'album/:id', component: AlbumDetailsComponent },
  { path: 'profile/:username', component: ProfileComponent },
  { path: 'login', component: AuthComponent },
  { path: 'register', component: AuthComponent },
  { path: '**', redirectTo: '' }
];
