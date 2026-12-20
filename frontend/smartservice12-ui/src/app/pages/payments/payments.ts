import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-payments',
  standalone: false,
  templateUrl: './payments.html',
  styleUrls: ['./payments.css']
})
export class Payments implements OnInit {
  orders: any[] = [];
  error = '';
  apiUrl = 'http://127.0.0.1:5000/api';

  constructor(private http: HttpClient, private cd: ChangeDetectorRef) {}

  ngOnInit() {
    this.load();
  }

  load() {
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

  paidOrders() {
    return this.orders.filter(o => o.is_paid);
  }

  unpaidOrders() {
    return this.orders.filter(o => !o.is_paid);
  }

  totalPaid() {
    return this.paidOrders().reduce((sum, o) => sum + Number(o.price || 0), 0);
  }

  totalUnpaid() {
    return this.unpaidOrders().reduce((sum, o) => sum + Number(o.price || 0), 0);
  }

  togglePaid(order: any) {
    this.http.patch(`${this.apiUrl}/orders/${order.id}`, { is_paid: !order.is_paid }).subscribe({
      next: () => this.load()
    });
  }
}