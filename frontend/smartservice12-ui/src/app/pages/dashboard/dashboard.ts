import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class Dashboard implements OnInit {
  stats: any = { total_orders: 0, in_work: 0, ready: 0, issued: 0, revenue: 0 };

  constructor(private http: HttpClient, private cd: ChangeDetectorRef) {}

  ngOnInit() {
    this.http.get('http://127.0.0.1:5000/api/dashboard').subscribe({
      next: (res: any) => {
        this.stats = res;
        this.cd.detectChanges();
      },
      error: () => {}
    });
  }
}