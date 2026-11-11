import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { InicioComponent } from './shared/inicio.component';
import { RegistroClienteComponent } from './features/auth/registro/registro.component';
import { CotizacionEnvioComponent } from './features/envios/cotizacion/cotizacion.component';

export const routes: Routes = [
  { path: '', component: InicioComponent },
  { path: 'login', component: LoginComponent },
  { path: 'registro', component: RegistroClienteComponent },
  { path: 'envios/cotizar', component: CotizacionEnvioComponent },
  { path: '**', redirectTo: '' }
];
