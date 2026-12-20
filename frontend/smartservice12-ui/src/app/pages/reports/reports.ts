import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-reports',
  standalone: false,
  templateUrl: './reports.html',
  styleUrls: ['./reports.css']
})
export class Reports implements OnInit {
  orders: any[] = [];
  error = '';
  apiUrl = 'http://127.0.0.1:5000/api';

  constructor(private http: HttpClient, private cd: ChangeDetectorRef) {}

  ngOnInit() {
    this.http.get<any[]>(`${this.apiUrl}/orders`).subscribe({
      next: data => {
        this.orders = data;
        this.cd.detectChanges();
      },
      error: () => {
        this.error = 'Ошибка загрузки отчётов';
        this.cd.detectChanges();
      }
    });
  }

  countByStatus(status: string) {
    return this.orders.filter(o => o.status === status).length;
  }

  totalRevenue() {
    return this.orders.filter(o => o.is_paid).reduce((s, o) => s + Number(o.price || 0), 0);
  }

  totalOrders() {
    return this.orders.length;
  }
}