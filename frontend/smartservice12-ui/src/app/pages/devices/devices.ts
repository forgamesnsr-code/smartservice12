import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-devices',
  standalone: false,
  templateUrl: './devices.html',
  styleUrls: ['./devices.css']
})
export class Devices implements OnInit {
  devices: any[] = [];
  customers: any[] = [];
  newDevice: any = {
    customer_id: null,
    device_type: 'Смартфон',
    brand: '',
    model: '',
    serial_number: '',
    condition: ''
  };
  error = '';
  apiUrl = 'http://127.0.0.1:5000/api';

  constructor(private http: HttpClient, private cd: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadDevices();
    this.http.get<any[]>(`${this.apiUrl}/customers`).subscribe({
      next: data => {
        this.customers = data;
        this.cd.detectChanges();
      }
    });
  }

  loadDevices() {
    this.http.get<any[]>(`${this.apiUrl}/devices`).subscribe({
      next: data => {
        this.devices = data;
        this.cd.detectChanges();
      },
      error: () => {
        this.error = 'Ошибка загрузки устройств';
        this.cd.detectChanges();
      }
    });
  }

  add() {
    this.error = '';
    if (!this.newDevice.customer_id || !this.newDevice.device_type) {
      this.error = 'Выберите клиента и тип устройства';
      this.cd.detectChanges();
      return;
    }
    this.http.post(`${this.apiUrl}/devices`, this.newDevice).subscribe({
      next: () => {
        this.newDevice = {
          customer_id: null,
          device_type: 'Смартфон',
          brand: '',
          model: '',
          serial_number: '',
          condition: ''
        };
        this.loadDevices();
      },
      error: () => {
        this.error = 'Ошибка при создании устройства';
        this.cd.detectChanges();
      }
    });
  }
}