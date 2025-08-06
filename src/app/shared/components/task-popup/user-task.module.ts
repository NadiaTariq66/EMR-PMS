import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from '../../../../../node_modules/ngx-mask';
import { NgSelectModule } from '@ng-select/ng-select';
import { AddTaskComponent } from './add-task/add-task.component';
import { DemographicsModule } from 'src/app/patient/demographics/demographics.module';
import { UserGroupPopupModule } from '../user-group-popup/user-group-popup.module';
import { PipeModule } from '../../pipes/pipe.module';
@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    FormsModule,
    NgSelectModule,
    DemographicsModule,
    UserGroupPopupModule,
    PipeModule
  ],
  declarations: [AddTaskComponent],
  exports: [AddTaskComponent]
})
export class UserTaskModule { }
