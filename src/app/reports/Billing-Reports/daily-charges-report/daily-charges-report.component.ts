import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-daily-charges-report',
  templateUrl: './daily-charges-report.component.html',
  styleUrls: ['./daily-charges-report.component.css']
})
export class DailyChargesReportComponent implements OnInit, OnDestroy {
  constructor(private shareData : ShareDataService,) { }

  ngOnInit() {
   
  }

  ngOnDestroy() {
    
  }

}
