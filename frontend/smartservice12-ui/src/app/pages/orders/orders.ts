import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-orders',
  standalone: false,
  templateUrl: './orders.html',
  styleUrls: ['./orders.css']
})
export class Orders implements OnInit {
  orders: any[] = [];
  customers: any[] = [];
  devices: any[] = [];
  technicians: any[] = [];
  newOrder: any = {
    customer_id: null,
    device_id: null,
    technician_id: null,
    problem_description: '',
    status: 'new',
    price: 0
  };
  error = '';
  apiUrl = 'http://127.0.0.1:5000/api';

  statuses = [
    { value: 'new', label: 'Новый' },
    { value: 'diagnostics', label: 'Диагностика' },
    { value: 'in_progress', label: 'В ремонте' },
    { value: 'ready', label: 'Готов' },
    { value: 'issued', label: 'Выдан' },
    { value: 'cancelled', label: 'Отменён' }
  ];

  constructor(private http: HttpClient, private cd: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadOrders();
    this.http.get<any[]>(`${this.apiUrl}/customers`).subscribe({
      next: d => { this.customers = d; this.cd.detectChanges(); }
    });
    this.http.get<any[]>(`${this.apiUrl}/devices`).subscribe({
      next: d => { this.devices = d; this.cd.detectChanges(); }
    });
    this.http.get<any[]>(`${this.apiUrl}/technicians`).subscribe({
      next: d => { this.technicians = d; this.cd.detectChanges(); }
    });
  }

  loadOrders() {
    this.http.get<any[]>(`${this.apiUrl}/orders`).subscribe({
      next: data => {
        this.orders = data;
        this.cd.detectChanges();
      },
      error: () => {
        this.error = 'Ошибка загрузки заказов';
        this.cd.detectChanges();
      }
    });
  }

  add() {
    this.error = '';
    if (!this.newOrder.customer_id || !this.newOrder.device_id || !this.newOrder.problem_description) {
      this.error = 'Выберите клиента, устройство и опишите неисправность';
      this.cd.detectChanges();
      return;
    }
    this.http.post(`${this.apiUrl}/orders`, this.newOrder).subscribe({
      next: () => {
        this.newOrder = {
          customer_id: null,
          device_id: null,
          technician_id: null,
          problem_description: '',
          status: 'new',
          price: 0
        };
        this.loadOrders();
      },
      error: () => {
        this.error = 'Ошибка при создании заказа';
        this.cd.detectChanges();
      }
    });
  }

  updateStatus(order: any, status: string) {
    this.http.patch(`${this.apiUrl}/orders/${order.id}`, { status }).subscribe({
      next: () => this.loadOrders()
    });
  }

  assignTechnician(order: any, technician_id: number) {
    this.http.patch(`${this.apiUrl}/orders/${order.id}`, { technician_id }).subscribe({
      next: () => this.loadOrders()
    });
  }

  togglePaid(order: any) {
    this.http.patch(`${this.apiUrl}/orders/${order.id}`, { is_paid: !order.is_paid }).subscribe({
      next: () => this.loadOrders()
    });
  }

  filteredDevices(): any[] {
    if (!this.newOrder.customer_id) return this.devices;
    return this.devices.filter(d => d.customer_id === this.newOrder.customer_id);
  }
}