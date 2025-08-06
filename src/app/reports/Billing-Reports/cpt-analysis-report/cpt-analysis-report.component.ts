import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-cpt-analysis-report',
  templateUrl: './cpt-analysis-report.component.html',
  styleUrls: ['./cpt-analysis-report.component.css']
})
export class CptAnalysisReportComponent implements OnInit, OnDestroy {
  constructor(private shareData : ShareDataService,) { }
  ngOnInit() {
   
  }
  ngOnDestroy() {
   
  }

}
