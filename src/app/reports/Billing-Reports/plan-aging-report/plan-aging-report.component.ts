import { Component, OnInit, OnDestroy} from '@angular/core';
import { Subscription } from 'rxjs';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-plan-aging-report',
  templateUrl: './plan-aging-report.component.html',
  styleUrls: ['./plan-aging-report.component.css']
})
export class PlanAgingReportComponent implements OnInit, OnDestroy {
  
  constructor(private shareData : ShareDataService,){
  }
  
  ngOnInit(){
  }

  ngOnDestroy() {
   
  }

}
