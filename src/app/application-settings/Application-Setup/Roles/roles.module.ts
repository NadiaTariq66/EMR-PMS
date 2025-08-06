import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserRolesListingComponent } from '../../Application-Setup/Roles/User-Roles/user-roles-listing/user-roles-listing.component';
import { AddUserRoleComponent } from '../../Application-Setup/Roles/User-Roles/add-user-role/add-user-role.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { SearchModule } from 'src/app/shared';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { RolesListingComponent } from '../../Application-Setup/Roles/roles-listing/roles-listing.component';
import { AddRoleComponent } from '../../Application-Setup/Roles/add-role/add-role.component';
import { CopyRoleComponent } from '../../Application-Setup/Roles/copy-role/copy-role.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule,
    NgxMaskModule.forRoot(),
    SearchModule,
    PipeModule,
    NgSelectModule
  ],
  declarations: [UserRolesListingComponent, AddUserRoleComponent, RolesListingComponent, AddRoleComponent, CopyRoleComponent]
})
export class RolesModule { }
