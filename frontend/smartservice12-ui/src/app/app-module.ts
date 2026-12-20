import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';

import { Login } from './pages/login/login';
import { Layout } from './layout/layout';
import { Dashboard } from './pages/dashboard/dashboard';
import { Orders } from './pages/orders/orders';
import { Customers } from './pages/customers/customers';
import { Devices } from './pages/devices/devices';
import { Technicians } from './pages/technicians/technicians';

import { authInterceptor } from './interceptors/auth.interceptor';
import { Payments } from './pages/payments/payments';
import { Reports } from './pages/reports/reports';

@NgModule({
  declarations: [
    App,
    Login,
    Layout,
    Dashboard,
    Orders,
    Customers,
    Devices,
    Technicians,
    Payments,
    Reports,
  ],
  imports: [BrowserModule, FormsModule, AppRoutingModule],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
  bootstrap: [App],
})
export class AppModule {}
