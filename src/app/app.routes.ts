import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { InicioComponent } from './shared/inicio.component';
import { DeliveryPanelPage, DeliveryComoFuncionaPage, DeliverySectionPage } from './features/delivery-design.pages';

const vista = (titulo: string, descripcion: string, icono: string) => ({
  titulo, descripcion, icono, area: 'VISTA DE DISEÑO', resumen: 'Interfaz compartida: las operaciones deben ser implementadas por el equipo.', opciones: []
});

export const routes: Routes = [
  { path: '', component: InicioComponent },
  { path: 'login', component: LoginComponent },
  { path: 'como-funciona', component: DeliveryComoFuncionaPage },
  { path: 'panel', redirectTo: 'diseno/cliente', pathMatch: 'full' },
  { path: 'diseno/cliente', component: DeliveryPanelPage, data: { rol: 'cliente' } },
  { path: 'diseno/repartidor', component: DeliveryPanelPage, data: { rol: 'repartidor' } },
  { path: 'diseno/admin', component: DeliveryPanelPage, data: { rol: 'admin' } },
  { path: 'diseno/modulo/cotizar', component: DeliverySectionPage, data: vista('Cotizar envío', 'Vista de diseño de cotizaciones.', 'calculator') },
  { path: 'diseno/modulo/solicitar', component: DeliverySectionPage, data: vista('Solicitar envío', 'Vista de diseño de solicitudes.', 'package') },
  { path: 'diseno/modulo/mis-envios', component: DeliverySectionPage, data: vista('Mis envíos', 'Vista de diseño del historial de envíos.', 'list') },
  { path: 'diseno/modulo/seguimiento', component: DeliverySectionPage, data: vista('Seguimiento', 'Vista de diseño del seguimiento de envíos.', 'clock') },
  { path: 'diseno/modulo/envios', component: DeliverySectionPage, data: vista('Envíos', 'Vista de diseño de gestión de envíos.', 'package') },
  { path: 'diseno/modulo/repartidores', component: DeliverySectionPage, data: vista('Repartidores', 'Vista de diseño de repartidores.', 'truck') },
  { path: 'diseno/modulo/tarifas', component: DeliverySectionPage, data: vista('Tarifas', 'Vista de diseño de tarifas.', 'calculator') },
  { path: '**', redirectTo: '' }
];
