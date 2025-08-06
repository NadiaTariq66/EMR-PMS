import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-daily-payments-report',
  templateUrl: './daily-payments-report.component.html',
  styleUrls: ['./daily-payments-report.component.css']
})
export class DailyPaymentsReportComponent implements OnInit, OnDestroy {
  constructor(private shareData : ShareDataService,) { }

  ngOnInit() {
  }

  ngOnDestroy() {
   
  }
}
