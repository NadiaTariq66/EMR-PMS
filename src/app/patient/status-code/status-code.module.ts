import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatusCodeListingComponent } from './status-code-listing/status-code-listing.component';
import { SearchModule } from 'src/app/shared';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { DatepickerModule } from 'src/app/shared/components/datepicker/datepicker.module';
import { ListOptionsDropdownModule } from 'src/app/shared/components/list-options-dropdown/list-options-dropdown.module';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
@NgModule({
  imports: [
    CommonModule,
    SearchModule,
    NgbModule,
    ReactiveFormsModule,
    FormsModule,
    NgSelectModule,
    PipeModule,
    DatepickerModule,
    ListOptionsDropdownModule,
    PerfectScrollbarModule
  ],
  declarations: [StatusCodeListingComponent],
  exports : [StatusCodeListingComponent]
})
export class StatusCodeModule { }
