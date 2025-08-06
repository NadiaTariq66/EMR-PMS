import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-ar-analysis-report',
  templateUrl: './ar-analysis-report.component.html',
  styleUrls: ['./ar-analysis-report.component.css']
})
export class ArAnalysisReportComponent implements OnInit, OnDestroy {
 
  constructor(private shareData : ShareDataService) { }

  ngOnInit() {
   
  }
  ngOnDestroy() {
   
  }

}
