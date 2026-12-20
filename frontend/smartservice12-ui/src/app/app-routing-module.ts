import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { Login } from './pages/login/login';
import { Layout } from './layout/layout';
import { Dashboard } from './pages/dashboard/dashboard';
import { Orders } from './pages/orders/orders';
import { Customers } from './pages/customers/customers';
import { Devices } from './pages/devices/devices';
import { Technicians } from './pages/technicians/technicians';
import { Payments } from './pages/payments/payments';
import { Reports } from './pages/reports/reports';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  { path: 'login', component: Login },
  {
    path: '',
    component: Layout,
    canActivate: [AuthGuard],
    children: [
      { path: 'dashboard', component: Dashboard },
      { path: 'orders', component: Orders },
      { path: 'customers', component: Customers },
      { path: 'devices', component: Devices },
      { path: 'technicians', component: Technicians },
      { path: 'payments', component: Payments },
      { path: 'reports', component: Reports },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: 'login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}