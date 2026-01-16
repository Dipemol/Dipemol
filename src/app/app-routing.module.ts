import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ComisionesComponent } from './comisiones/comisiones.component';
import { PerfilComponent } from './perfil/perfil.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'Perfil',
    pathMatch: 'full'
  },
  {
    path: 'Perfil',
    component: PerfilComponent
  },
  {
    path: 'Comisiones',
    component: ComisionesComponent
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
