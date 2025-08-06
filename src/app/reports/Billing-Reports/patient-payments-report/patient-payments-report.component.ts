import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-patient-payments-report',
  templateUrl: './patient-payments-report.component.html',
  styleUrls: ['./patient-payments-report.component.css']
})
export class PatientPaymentsReportComponent implements OnInit, OnDestroy {
  constructor(private shareData : ShareDataService,) { }

  ngOnInit() {
    
  }
  ngOnDestroy() {
    
  }

}
