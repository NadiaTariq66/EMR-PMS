import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-copay-report',
  templateUrl: './copay-report.component.html',
  styleUrls: ['./copay-report.component.css']
})
export class CopayReportComponent implements OnInit, OnDestroy {
  constructor(private shareData : ShareDataService) { }

  ngOnInit() {
   
  }
  ngOnDestroy() {
  
  }

}
