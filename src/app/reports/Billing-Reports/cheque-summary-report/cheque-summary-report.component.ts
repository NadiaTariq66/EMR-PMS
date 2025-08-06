import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-cheque-summary-report',
  templateUrl: './cheque-summary-report.component.html',
  styleUrls: ['./cheque-summary-report.component.css']
})
export class ChequeSummaryReportComponent implements OnInit, OnDestroy {
  constructor(private shareData : ShareDataService,) { }

  ngOnInit() {
   
  }
  ngOnDestroy() {
 
  }

}
