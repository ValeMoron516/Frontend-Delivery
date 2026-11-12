import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { gestionRepartidoresGuard, administracionGuard } from './core/guards/role.guard';
import { LoginComponent } from './features/auth/login/login.component';
import { InicioComponent } from './shared/inicio.component';
import { RegistroClienteComponent } from './features/auth/registro/registro.component';
import { CotizacionEnvioComponent } from './features/envios/cotizacion/cotizacion.component';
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
  { path:'envios/solicitar', component:DeliverySectionPage, canActivate:[authGuard],data:{area:'ENVÍOS · SOLICITUD',titulo:'Solicitar un envío',descripcion:'Un espacio para confirmar los datos de un envío.',resumen:'La confirmación quedará conectada al proceso de cotización validado, sin crear pedidos desde esta pantalla preliminar.',icono:'package',opciones:[
    {titulo:'1. Cotizá primero',texto:'Completá las direcciones y los datos del paquete.',icono:'calculator',ruta:'/envios/cotizar'},
    {titulo:'2. Confirmación',texto:'En la siguiente etapa habilitaremos la revisión y aceptación del precio.',icono:'check'}
  ]}},
  { path:'envios/mis-envios', component:DeliverySectionPage, canActivate:[authGuard],data:{area:'ENVÍOS · HISTORIAL',titulo:'Mis envíos',descripcion:'Consultá tus solicitudes y entregas.',resumen:'Preparado para mostrar datos reales del backend y filtros por estado, sin insertar registros de ejemplo.',icono:'list',opciones:[
    {titulo:'Solicitudes',texto:'Envíos registrados por tu cuenta.',icono:'package'},
    {titulo:'Entregas',texto:'Historial de etapas de cada envío.',icono:'check'},
    {titulo:'Seguimiento',texto:'Consulta por estado registrado.',icono:'clock',ruta:'/envios/seguimiento'}
  ]}},
  { path:'envios/seguimiento', component:DeliverySectionPage, canActivate:[authGuard],data:{area:'ENVÍOS · SEGUIMIENTO',titulo:'Seguimiento por etapas',descripcion:'Conocé el progreso de cada envío.',resumen:'El estado se mostrará a partir de los registros del repartidor. No se utilizarán mapas ni GPS.',icono:'clock',opciones:[
    {titulo:'Estado actual',texto:'Última etapa confirmada por el sistema.',icono:'clock'},
    {titulo:'Historial',texto:'Secuencia y fecha de los cambios de estado.',icono:'list'}
  ]}},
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
