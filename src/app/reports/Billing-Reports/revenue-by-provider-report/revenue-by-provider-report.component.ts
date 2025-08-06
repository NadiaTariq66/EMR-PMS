import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-revenue-by-provider-report',
  templateUrl: './revenue-by-provider-report.component.html',
  styleUrls: ['./revenue-by-provider-report.component.css']
})
export class RevenueByProviderReportComponent implements OnInit, OnDestroy {
  constructor(private shareData : ShareDataService) { }

  ngOnInit() {
  }
  ngOnDestroy() {
   
  }
}
