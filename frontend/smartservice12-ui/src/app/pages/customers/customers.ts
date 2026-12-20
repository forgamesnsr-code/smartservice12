import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-customers',
  standalone: false,
  templateUrl: './customers.html',
  styleUrls: ['./customers.css']
})
export class Customers implements OnInit {
  customers: any[] = [];
  newCustomer = { full_name: '', phone: '', email: '' };
  error = '';
  apiUrl = 'http://127.0.0.1:5000/api';

  constructor(private http: HttpClient, private cd: ChangeDetectorRef) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.http.get<any[]>(`${this.apiUrl}/customers`).subscribe({
      next: data => {
        console.log('CUSTOMERS FROM API:', data);
        this.customers = data;
        this.cd.detectChanges();
      },
      error: err => {
        console.error('ERROR CUSTOMERS:', err);
        this.error = 'Ошибка загрузки клиентов';
        this.cd.detectChanges();
      }
    });
  }

  add() {
    this.error = '';
    if (!this.newCustomer.full_name || !this.newCustomer.phone) {
      this.error = 'Заполните ФИО и телефон';
      this.cd.detectChanges();
      return;
    }
    this.http.post(`${this.apiUrl}/customers`, this.newCustomer).subscribe({
      next: () => {
        this.newCustomer = { full_name: '', phone: '', email: '' };
        this.load();
      },
      error: () => {
        this.error = 'Ошибка при создании клиента';
        this.cd.detectChanges();
      }
    });
  }
}