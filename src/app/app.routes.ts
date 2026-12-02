import { AdminBajasRepartidoresComponent } from './features/repartidores/admin-bajas-repartidores.component';
import { ModeracionCalificacionesComponent } from './features/repartidores/moderacion-calificaciones.component';
import { VehiculosAdminComponent } from './features/vehiculos/vehiculos-admin.component';
import { PerfilRepartidorComponent } from './features/repartidores/perfil.component';
import { GananciasRepartidorComponent } from './features/repartidores/ganancias.component';
import { HistorialRepartidorComponent } from './features/repartidores/historial.component';
import { CalificacionesRepartidorComponent } from './features/repartidores/calificaciones.component';
import { NotificacionesRepartidorComponent } from './features/repartidores/notificaciones.component';
import { AltaRepartidorComponent } from './features/repartidores/alta-repartidor.component';
import { AdminAltasComponent } from './features/repartidores/admin-altas.component';
import { SolicitudesPendientesComponent } from './features/envios/pendientes/solicitudes-pendientes.component';
import { PaqueteCompartidoComponent } from './features/envios/pendientes/paquete-compartido.component';
import { Routes } from '@angular/router';
import { TarifasPanelComponent } from './features/tarifas/tarifas-panel.component';
import { RepartidoresPanelComponent } from './features/repartidores/repartidores-panel.component';
import { authGuard } from './core/guards/auth.guard';
import { gestionRepartidoresGuard, administracionGuard } from './core/guards/role.guard';
import { LoginComponent } from './features/auth/login/login.component';
import { InicioComponent } from './shared/inicio-redisenado.component';
import { RegistroClienteComponent } from './features/auth/registro/registro.component';
import { NuevoEnvioComponent } from './features/envios/nuevo/nuevo-envio.component';
import { CotizacionEnvioComponent } from './features/envios/cotizacion/cotizacion.component';
import { SolicitudEnvioComponent } from './features/envios/solicitud/solicitud.component';
import { MisEnviosComponent } from './features/envios/mis-envios/mis-envios.component';
import { SeguimientoEnvioComponent } from './features/envios/seguimiento/seguimiento.component';
import { DeliveryComoFuncionaPage, DeliverySectionPage } from './features/delivery-design.pages';
import { DeliveryPanelPage } from './features/delivery-panel-redisenado.component';

export const routes: Routes = [
  { path:'', component:InicioComponent },
  { path:'como-funciona', component:DeliveryComoFuncionaPage },
  { path:'login', component:LoginComponent },
  { path:'registro', component:RegistroClienteComponent },
  { path:'panel', component:DeliveryPanelPage, canActivate:[authGuard] },
  { path:'paquete/compartido/:token', component:PaqueteCompartidoComponent },
  { path:'envios/pendientes', component:SolicitudesPendientesComponent, canActivate:[authGuard] },
  { path:'envios/nuevo', component:NuevoEnvioComponent, canActivate:[authGuard] },
  { path:'envios/cotizar', component:CotizacionEnvioComponent, canActivate:[authGuard] },
  { path:'envios', component:DeliverySectionPage, canActivate:[authGuard], data:{area:'ENVÍOS',titulo:'Gestión de envíos',descripcion:'Prepará, solicitá y consultá tus entregas.',resumen:'Cotización conectada y páginas organizadas para el flujo completo de envíos.',icono:'package',opciones:[
    {titulo:'Cotizar envío',texto:'Consultá el precio real y las opciones compatibles.',icono:'calculator',ruta:'/envios/cotizar'},
    {titulo:'Solicitar envío',texto:'Confirmación de una cotización y registro del pedido.',icono:'package',ruta:'/envios/solicitar'},
    {titulo:'Mis envíos',texto:'Listado e historial de solicitudes realizadas.',icono:'list',ruta:'/envios/mis-envios'},
    {titulo:'Seguimiento',texto:'Etapas registradas, sin geolocalización.',icono:'clock',ruta:'/envios/seguimiento'}
  ]}},
  { path:'envios/solicitar', component:SolicitudEnvioComponent, canActivate:[authGuard] },
  { path:'envios/mis-envios', component:MisEnviosComponent, canActivate:[authGuard] },
  { path:'envios/seguimiento', component:SeguimientoEnvioComponent, canActivate:[authGuard] },
  { path:'repartidores/solicitar-alta', component:AltaRepartidorComponent, canActivate:[authGuard] },
  { path:'repartidores/aprobaciones', component:AdminAltasComponent, canActivate:[authGuard, administracionGuard] },
  { path:'repartidores/bajas', component:AdminBajasRepartidoresComponent, canActivate:[authGuard, administracionGuard] },
  { path:'calificaciones/moderacion', component:ModeracionCalificacionesComponent, canActivate:[authGuard, administracionGuard] },
  { path:'repartidores/notificaciones', component:NotificacionesRepartidorComponent, canActivate:[authGuard, gestionRepartidoresGuard] },
  { path:'repartidores/calificaciones', component:CalificacionesRepartidorComponent, canActivate:[authGuard, gestionRepartidoresGuard] },
  { path:'repartidores/historial', component:HistorialRepartidorComponent, canActivate:[authGuard, gestionRepartidoresGuard] },
  { path:'repartidores/ganancias', component:GananciasRepartidorComponent, canActivate:[authGuard, gestionRepartidoresGuard] },
  { path:'repartidores/perfil', component:PerfilRepartidorComponent, canActivate:[authGuard, gestionRepartidoresGuard] },
  { path:'repartidores', component:RepartidoresPanelComponent, canActivate:[authGuard, gestionRepartidoresGuard] },
  { path:'vehiculos', component:VehiculosAdminComponent, canActivate:[authGuard, administracionGuard] },
  { path:'tarifas', component:TarifasPanelComponent, canActivate:[authGuard, administracionGuard] },
  { path:'**', redirectTo:'' }
];