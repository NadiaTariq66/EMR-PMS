import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-claim-level-aging-report',
  templateUrl: './claim-level-aging-report.component.html',
  styleUrls: ['./claim-level-aging-report.component.css']
})
export class ClaimLevelAgingReportComponent implements OnInit, OnDestroy {
  constructor(private shareData : ShareDataService,) { }

  ngOnInit() {
   
  }
  ngOnDestroy() {
  
  }

}
