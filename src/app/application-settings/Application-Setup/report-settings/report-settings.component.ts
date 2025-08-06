import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { BillingService } from 'src/app/Billing/billing.service';
import { ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-report-settings',
  templateUrl: './report-settings.component.html',
  styleUrls: ['./report-settings.component.css']
})
export class ReportSettingsComponent implements OnInit, OnDestroy {
  formSubmitted : boolean = false;

  agingform = this.fb.group({
    id :['',[]],
    patient_aging :['statementdate',[]],
    plan_aging : ['claimdate',[]],
    is_active: [true,[]],
    days_type : ['',[]],
    days : ['',[]],
  });
  constructor(
    private fb : FormBuilder,
    private billingService : BillingService,
    private shareData : ShareDataService,
    private toasterService : ToastrService,
  ) { }

  ngOnInit() {
    this.getReportsSettings();
  }

ngOnDestroy() {
}
  get form(){
    return this.agingform.controls;
  }

  getReportsSettings(){
    this.billingService.getReportsSettings({}).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data && response.data.length>0){
          var item = response.data[0];
          if(item)
          {
            this.form.id.patchValue(item.id);
            this.form.patient_aging.patchValue(item.patient_aging);
            this.form.plan_aging.patchValue(item.plan_aging);
            this.form.is_active.patchValue(item.is_active);
            this.form.days_type.patchValue(item.days_type);
            this.form.days.patchValue(item.days);
          }
        }
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  savePatientStatementSetting() {

      this.formSubmitted = true;
      var agingobj = Object.assign({},this.agingform.getRawValue());
      this.billingService.saveReportsSettings(agingobj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.toasterService.success(response.msg);
        }else{
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);
      });
  }
}

