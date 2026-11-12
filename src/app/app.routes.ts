import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { gestionRepartidoresGuard, administracionGuard } from './core/guards/role.guard';
import { LoginComponent } from './features/auth/login/login.component';
import { InicioComponent } from './shared/inicio.component';
import { RegistroClienteComponent } from './features/auth/registro/registro.component';
import { CotizacionEnvioComponent } from './features/envios/cotizacion/cotizacion.component';
import { SolicitudEnvioComponent } from './features/envios/solicitud/solicitud.component';
import { MisEnviosComponent } from './features/envios/mis-envios/mis-envios.component';
import { SeguimientoEnvioComponent } from './features/envios/seguimiento/seguimiento.component';
import { DeliveryComoFuncionaPage, DeliveryPanelPage, DeliverySectionPage } from './features/delivery-design.pages';

export const routes: Routes = [
  { path:'', component:InicioComponent },
  { path:'como-funciona', component:DeliveryComoFuncionaPage },
  { path:'login', component:LoginComponent },
  { path:'registro', component:RegistroClienteComponent },
  { path:'panel', component:DeliveryPanelPage, canActivate:[authGuard] },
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
  { path:'repartidores', component:DeliverySectionPage, canActivate:[authGuard, gestionRepartidoresGuard],data:{area:'REPARTIDORES',titulo:'Gestión de repartidores',descripcion:'Perfiles, vehículos, disponibilidad y entregas.',resumen:'Estructura preparada para conectar asignaciones, registro de etapas e historial de ganancias con permisos según rol.',icono:'truck',opciones:[
    {titulo:'Perfiles y vehículos',texto:'Información y vehículos de los repartidores.',icono:'truck'},
    {titulo:'Disponibilidad',texto:'Gestión del estado disponible u ocupado.',icono:'clock'},
    {titulo:'Asignaciones',texto:'Consulta y aceptación de solicitudes.',icono:'package'},
    {titulo:'Entregas y ganancias',texto:'Registro de etapas e historial económico.',icono:'check'}
  ]}},
  { path:'tarifas', component:DeliverySectionPage, canActivate:[authGuard, administracionGuard],data:{area:'TARIFAS',titulo:'Tarifas y precios',descripcion:'Valores claros y reglas consistentes para cada envío.',resumen:'El cálculo definitivo se realiza en Spring Boot: tarifa base + peso + volumen + vehículo y recargos acordados. La distancia no interviene.',icono:'tag',opciones:[
    {titulo:'Tarifa base',texto:'Valor inicial definido en el sistema.',icono:'tag'},
    {titulo:'Peso y volumen',texto:'Recargos basados en las características del paquete.',icono:'package'},
    {titulo:'Tipos de vehículo',texto:'Precio base según el transporte compatible.',icono:'truck'},
    {titulo:'Cotización conectada',texto:'Consultá los resultados calculados por Spring Boot.',icono:'calculator',ruta:'/envios/cotizar'}
  ]}},
  { path:'**', redirectTo:'' }
];
