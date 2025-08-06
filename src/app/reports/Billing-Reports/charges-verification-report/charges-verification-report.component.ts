import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-charges-verification-report',
  templateUrl: './charges-verification-report.component.html',
  styleUrls: ['./charges-verification-report.component.css']
})
export class ChargesVerificationReportComponent implements OnInit, OnDestroy {
  constructor(private shareData : ShareDataService,) { }

  ngOnInit() {
    
  }
  ngOnDestroy() {
   
  }
}
