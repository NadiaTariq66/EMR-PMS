import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { SettingService, ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-copy-role',
  templateUrl: './copy-role.component.html',
  styleUrls: ['./copy-role.component.css']
})
export class CopyRoleComponent implements OnInit {
  @Input('roleObj') roleObj:any = {};
  @Input('popupSettings') popupSettings;
  @Input('isFromEditRole') isFromEditRole:boolean = false;
  @Output('onCopyRole') onCopyRole = new EventEmitter<any>();

  formSubmitted:boolean = false;

  copyRoleForm = this.fb.group({
    title : ['' , [Validators.required,Validators.maxLength(60)]],
    description : ['' , []],
    source_role_id : ['',[]],
    user_type_id : ['',[]],
    is_system_defined: [false,[]],
  });

  get form(){
    return this.copyRoleForm.controls;
  }

  constructor(private fb : FormBuilder,
    public shareData: ShareDataService,
    private settingService: SettingService,
    private toasterService : ToastrService,) { }

  ngOnInit() {
    if(this.roleObj) {
      this.fillForm(this.roleObj);
    }
  }

  fillForm(roleObj) {
    this.copyRoleForm.patchValue(roleObj);
    this.form.source_role_id.setValue(roleObj.id);
  }
  copy() {
    this.checkIsUniqueRole();
  }
  checkIsUniqueRole() {
    this.formSubmitted = true;
    
    if(this.copyRoleForm.valid) {
      var roleObj = Object.assign({},this.copyRoleForm.getRawValue());
      let data = new FormData();
      data.append('title',roleObj.title);
      data.append('is_system_defined',roleObj.is_system_defined);
    
      this.shareData.showHideLoader('show');
      this.settingService.checkIsUniqueRole(data).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          if(this.isFromEditRole) {
            this.shareData.showHideLoader('hide');
            this.roleObj.title = this.form.title.value;
            this.roleObj.description = this.form.description.value;
            this.onCopyRole.emit(this.roleObj);
            this.popupSettings.popupModal.close('close');
          }
          else {
            this.copyRole(roleObj);
          }
        }
        else if(response.code==-1){
          this.shareData.showHideLoader('hide');
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
      });
    }
    
  }

  copyRole(obj) {
    
    let data = new FormData();
    data.append('title',obj.title);
    data.append('description',obj.description);
    data.append('source_role_id',obj.source_role_id);
    data.append('user_type_id',obj.user_type_id);
    data.append('is_system_defined',obj.is_system_defined);

    this.shareData.showHideLoader('show');
    this.settingService.copyRole(data).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      var response = res['response'];
      if(response.code==0){
        this.toasterService.success(response.msg);
        this.onCopyRole.emit(response.code);
        this.popupSettings.popupModal.close('close');
      }
      else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
}
