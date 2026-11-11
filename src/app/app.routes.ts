import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { InicioComponent } from './shared/inicio.component';

export const routes: Routes = [
  { path: '', component: InicioComponent },
  { path: 'login', component: LoginComponent },
  { path: '**', redirectTo: '' }
];
