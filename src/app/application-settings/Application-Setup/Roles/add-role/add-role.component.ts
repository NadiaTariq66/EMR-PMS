import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { PatientService, SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-add-role',
  templateUrl: './add-role.component.html',
  styleUrls: ['./add-role.component.css']
})
export class AddRoleComponent implements OnInit {

  formSubmitted : boolean = false;
  modeParamSubscription;
  roleID = '';
  userTypesList = [];
  practiceTypes = [];
  allModules = [];
  allowModules = ['billing_reports'];
  collapsible = [false];
  plansList = [];
  providersList = [];
  locationsList = [];
  roleObj:any;
  popupSettings:any = {};
  isInValid: boolean = false;
  constructor(
    private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,
    private patientService : PatientService, 
    private modalService : NgbModal,
  ) { }

  ngOnInit() {
    this.getUserTypesList();
    this.getPracticeTypeListUtility();
    this.insurancePlanLookup();
    this.getProviderListing();
    this.getLocationListing();
    this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
      this.roleID = p.get('id'); 
    });
    if(this.roleID && this.roleID !=null && this.roleID!=''){
      this.fillForm();
    }
   
    this.getRoleModules();
  }
  fillForm() {
    var data_ = this.shareData.getData();
      if(data_ && data_["role"] )
      {
        this.roleForm.patchValue(data_["role"]);

        if(!data_["role"].is_system_defined){
          this.form.practice_type_id.clearValidators();
          this.form.practice_type_id.updateValueAndValidity();
        }
      }
  }
  ngOnDestroy(){
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
  }
  roleForm = this.fb.group({
    id : ['' , []],
    title : ['' , [Validators.required,Validators.maxLength(60)]],
    description : ['' , []],
    user_type_id : [null,[Validators.required]],
    practice_type_id : [null,[Validators.required]],
    active: [true,[]],
    is_system_defined: [true,[]],
  })
  get form(){
    return this.roleForm.controls;
  }
  getUserTypesList(){
    var paramsObj = {
      params : {
      referrer: 'pms',
      include_admin: 1
      }
    }
    this.settingService.getUserTypesList(paramsObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.userTypesList = response.data;
        } 
      }else{
      this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  getPracticeTypeListUtility(){
    var paramsObj = {
      params : {
      referrer: 'pms',
      active: 1
      }
    }
    this.settingService.getPracticeTypesList(paramsObj).subscribe(res=>{
      let response = res['response'];
      if(response.code==0){
        this.practiceTypes = response.data;
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.mesage);

    });
  }
  getRoleModules(){
    var paramsObj = {
      params : {
      referrer: 'pms',
      role_id: this.roleID
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getRoleModules(paramsObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.allModules = response.data;
          this.moduleSettings(this.allModules);
        } 
      }else{
      this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
 
  insurancePlanLookup(){
    var paramsObj = {
      params : {
        response:'detailed',
        self_pay_required: true,
        ipms:true,
      }
    }
    this.settingService.insurancePlanLookup(paramsObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.plansList = response.data;
        } 
      }else{
      this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  getProviderListing(){
    var paramsObj = {
      params : {
        provider_type:'rendering'
      }
    }
    this.patientService.getProviderListing(paramsObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.providersList = response.data;
        } 
      }else{
      this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  getLocationListing(){
    var paramsObj = {
      params : {
        response : 'detailed',
            all : true
      }
    }
    this.settingService.getLocationListing(paramsObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.locationsList = response.data;
        } 
      }else{
      this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  
  saveRole(){
    this.checkIsUniqueRole();
  }
  checkIsUniqueRole() {
    this.formSubmitted = true;
    
    if(this.roleForm.valid) {
      this.checkBillingReportsValidation();
      if(this.isInValid) {
        this.isInValid = false;
        return;
      }
      var roleObj = Object.assign({},this.roleForm.getRawValue());
      let data = new FormData();
      data.append('id',roleObj.id);
      data.append('title',roleObj.title);
      data.append('is_system_defined',roleObj.is_system_defined);
    
      this.shareData.showHideLoader('show');
      this.settingService.checkIsUniqueRole(data).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.addRole(roleObj);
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
  beforeSave(obj) {

    this.allModules.forEach(module => {
        module.children.forEach(screen => {
          screen.children.forEach(screenOptions => {
            if(screenOptions.is_selected) {
              obj.append('selected_modules[]',screenOptions.id);
            }
            if(screenOptions.alias == 'specific_locations' && screenOptions.is_selected && screenOptions.permission_data && screenOptions.permission_data.locations.length > 0) {
              screenOptions.permission_data.locations.forEach(location => {
                obj.append(`modules_data[locations][${screenOptions.id}][]`,location);
              });
            }
            else if(screenOptions.alias == 'specific_providers' && screenOptions.is_selected && screenOptions.permission_data && screenOptions.permission_data.providers.length > 0) {
              screenOptions.permission_data.providers.forEach(provider => {
                obj.append(`modules_data[providers][${screenOptions.id}][]`,provider);
              });
            }
            else if(screenOptions.alias == 'specific_plans' && screenOptions.is_selected && screenOptions.permission_data && screenOptions.permission_data.plans.length > 0) {
              screenOptions.permission_data.plans.forEach(plan => {
                obj.append(`modules_data[plans][${screenOptions.id}][]`,plan);
              });
            }
          });
        });
    });
  }
    addRole(obj,isCopyRole = false){
      let data = new FormData();
      data.append('title',obj.title);
      data.append('description',obj.description);
      if(isCopyRole) {
        data.append('id','');
      }
      else {
        data.append('id',obj.id);
      }
      data.append('user_type_id',obj.user_type_id);
      data.append('active',obj.active);
      if(obj.is_system_defined) {
        data.append('is_system_defined',obj.is_system_defined);
        data.append('practice_type_id',obj.practice_type_id);
      }
     
      this.beforeSave(data);
     
      this.shareData.showHideLoader('show');
      this.settingService.addRole(data).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        var response = res['response'];
        if(response.code==0){
          this.toasterService.success(response.msg);
          this.closeRole();
        }
        else if(response.code==-1){
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }
  closeRole(){
    this.router.navigate(['setting/application-setup/roles']);
  }
  isAllowModule(module) {
    if(this.allowModules.indexOf(module.alias) > -1) {
      return true;
    }
    else {
      return false;
    }
  }
  selectAllModule(module,isSelectAll) {
      if(isSelectAll) {
        module.children.forEach(screen => {
          screen.children.forEach(screenOptions => {
            screenOptions.is_selected = true;
            if(screenOptions.alias != 'view') {
              screenOptions.isDisabled = false;
            }
          });
        });
      }
      else {
        module.children.forEach(screen => {
          screen.children.forEach(screenOptions => {
            screenOptions.is_selected = false;
            if(screenOptions.alias != 'view') {
              screenOptions.isDisabled = true;
            }
          });
        });
      }
  }
  onChangeScreenOption(screen,screenOption) {
    if(screenOption.is_selected && screenOption.alias == 'view') {
      screen.children.forEach(screenOptions => {
        if(screenOptions.alias != 'view') {
          screenOptions.isDisabled = false;
        }
      });
    }else if(!screenOption.is_selected && screenOption.alias == 'view'){
      screen.children.forEach(screenOptions => {
        screenOptions.is_selected = false;
        if(screenOptions.alias != 'view') {
          screenOptions.isDisabled = true;
        }
      });
    }
  }
  moduleSettings(allModules) {
    allModules.forEach(module => {
      if(this.allowModules.indexOf(module.alias) > -1) {
        module.children.forEach(screen => {
          screen.children.forEach(screenOptions => {
            this.onChangeScreenOption(screen,screenOptions);
          });
        });
      }
    });
  }
  onChangeIsSystemDefined(evt){
    if(evt && evt.target.checked){
      this.form.practice_type_id.setValidators([Validators.required]);
      this.form.practice_type_id.setErrors({required: true});
      this.form.practice_type_id.updateValueAndValidity();
    }else{
      this.form.practice_type_id.clearValidators();
      this.form.practice_type_id.updateValueAndValidity();
    }
  }
  copyRole(popupRef) {
    this.roleObj = Object.assign({},this.roleForm.getRawValue());
    this.popupSettings.popupModal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,keyboard : false});
  }
  onCopyRole(event) {
    if(event) {
      this.addRole(event,true);
    }
  }
  checkBillingReportsValidation() {

    this.allModules.forEach(module => {
      if(module.alias == 'billing_reports') {
        module.children.forEach(screen => {
          screen.children.forEach(screenOptions => {
            if(screenOptions.alias == 'specific_locations' && screenOptions.is_selected) {
              if(screenOptions.permission_data && screenOptions.permission_data.locations.length > 0) {
                screenOptions['required'] = false;
              }else {
                screenOptions['required'] = true;
                this.isInValid = true;
              }
            }
            else if(screenOptions.alias == 'specific_providers' && screenOptions.is_selected) {
              if(screenOptions.permission_data && screenOptions.permission_data.providers.length > 0) {
                screenOptions['required'] = false;
              }else {
                screenOptions['required'] = true;
                this.isInValid = true;
              }
            }
            else if(screenOptions.alias == 'specific_plans' && screenOptions.is_selected) {
              if(screenOptions.permission_data && screenOptions.permission_data.plans.length > 0) {
                screenOptions['required'] = false;
              }else {
                screenOptions['required'] = true;
                this.isInValid = true;
              }
            }
          });
        });
      }
        
    });
  }
  onClear(screenOptions) {
    if(screenOptions.alias == 'specific_locations') {
      if(screenOptions.permission_data && screenOptions.permission_data.locations.length > 0) {
        screenOptions['required'] = false;
      }else {
        screenOptions['required'] = true;
      }
    }
    else if(screenOptions.alias == 'specific_providers') {
      if(screenOptions.permission_data && screenOptions.permission_data.providers.length > 0) {
        screenOptions['required'] = false;
      }else {
        screenOptions['required'] = true;
      }
    }
    else if(screenOptions.alias == 'specific_plans') {
      if(screenOptions.permission_data && screenOptions.permission_data.plans.length > 0) {
        screenOptions['required'] = false;
      }else {
        screenOptions['required'] = true;
      }
    }
  }
  onChange(screenOptions) {
    this.onClear(screenOptions);
  }
}
