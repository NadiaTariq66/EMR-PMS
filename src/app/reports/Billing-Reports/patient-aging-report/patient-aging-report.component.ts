import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { ShareDataService } from 'src/app/shared';


@Component({
  selector: 'app-patient-aging-report',
  templateUrl: './patient-aging-report.component.html',
  styleUrls: ['./patient-aging-report.component.css']
})
export class PatientAgingReportComponent implements OnInit, OnDestroy {
  constructor(
    private shareData : ShareDataService,
  ) { }

  ngOnInit() {
   
  }

  ngOnDestroy() {
    
  }

}
