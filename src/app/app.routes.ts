import { Routes } from '@angular/router';
import { Layout } from './components/layout/layout';
import { Inicio } from './components/inicio/inicio';
import { GestionLibros } from './components/gestion-libros/gestion-libros';
import { GestionResenas } from './components/gestion-resenas/gestion-resenas';
import { GrListaResenas } from './components/gestion-resenas/gr-lista-resenas/gr-lista-resenas';
import { GrFormularioResena } from './components/gestion-resenas/gr-formulario-resena/gr-formulario-resena';
import { GestionSolicitudes } from './components/gestion-solicitudes/gestion-solicitudes';
import { ComunidadReputacion } from './components/comunidad-reputacion/comunidad-reputacion';
import { CrPerfilUsuario } from './components/comunidad-reputacion/cr-perfil-usuario/cr-perfil-usuario';
import { CrFormularioValoracion } from './components/comunidad-reputacion/cr-formulario-valoracion/cr-formulario-valoracion';
import { CrListaValoraciones } from './components/comunidad-reputacion/cr-lista-valoraciones/cr-lista-valoraciones';

export const routes: Routes = [
    {
        path: '',
        component: Layout,
        children:[
            {path: '', redirectTo:'Inicio', pathMatch:'full'},
            {path: 'Inicio' ,component: Inicio},
            {path: 'gestion-libros' ,component: GestionLibros},
            {path: 'gestion-resenas' ,component: GestionResenas},
            {path: 'gestion-resenas/mis-resenas', component: GrListaResenas},
            {path: 'gestion-resenas/nueva', component: GrFormularioResena},
            {path: 'gestion-resenas/:id/editar', component: GrFormularioResena},
            {path: 'gestion-solicitudes' ,component: GestionSolicitudes},
            {path: 'comunidad-reputacion' ,component: ComunidadReputacion},
            {path: 'comunidad-reputacion/usuario/:id', component: CrPerfilUsuario},
            {path: 'comunidad-reputacion/valoracion/nueva', component: CrFormularioValoracion},
            {path: 'comunidad-reputacion/valoracion/:id/editar', component: CrFormularioValoracion},
            {path: 'comunidad-reputacion/mis-valoraciones', component: CrListaValoraciones},
        ]
    }
];
