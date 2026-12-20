import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-technicians',
  standalone: false,
  templateUrl: './technicians.html',
  styleUrls: ['./technicians.css']
})
export class Technicians implements OnInit {
  technicians: any[] = [];
  newTech = { full_name: '', specialization: '', phone: '' };
  error = '';
  apiUrl = 'http://127.0.0.1:5000/api';

  constructor(private http: HttpClient, private cd: ChangeDetectorRef) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.http.get<any[]>(`${this.apiUrl}/technicians`).subscribe({
      next: data => {
        this.technicians = data;
        this.cd.detectChanges();
      },
      error: () => {
        this.error = 'Ошибка загрузки мастеров';
        this.cd.detectChanges();
      }
    });
  }

  add() {
    this.error = '';
    if (!this.newTech.full_name) {
      this.error = 'Укажите ФИО мастера';
      this.cd.detectChanges();
      return;
    }
    this.http.post(`${this.apiUrl}/technicians`, this.newTech).subscribe({
      next: () => {
        this.newTech = { full_name: '', specialization: '', phone: '' };
        this.load();
      },
      error: () => {
        this.error = 'Ошибка при создании мастера';
        this.cd.detectChanges();
      }
    });
  }
}