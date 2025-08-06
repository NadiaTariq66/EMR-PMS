import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { PatientService, SettingService, ShareDataService } from 'src/app/shared';
import { environment, pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-status-code-listing',
  templateUrl: './status-code-listing.component.html',
  styleUrls: ['./status-code-listing.component.css']
})
export class StatusCodeListingComponent implements OnInit {
  codeStatusList = [];
  codeStatusHistory=[];
  pid:string = '';
  practice_id:string = '';
  codeStatusSettings = [];
  action:string = '';
  formSubmitted : boolean = false;
  modalRef: NgbModalRef;
  relationshipList=[];
  documentTitle='';
  viewDocURL ='';
  collapsible : Array<any> = [false];
  openImage:any;
  attachedFiles=[];
  @ViewChild('imagePopup') imagePopup : TemplateRef<any>;
  public scrollConfig: PerfectScrollbarConfigInterface = {};
   pagination:any = {
    page:1,
    limit:pagination_setting.limit,
    maxSize:pagination_setting.maxSize,
    rotate : pagination_setting.rotate,
    ellipses : pagination_setting.ellipses,
    boundaryLinks : pagination_setting.boundaryLinks,

    currentPage:1,
    collectionSize:0
  }
  constructor(private shareData : ShareDataService,
    private patientService : PatientService,
    private toasterService : ToastrService,
    private fb : FormBuilder,
    private modalService: NgbModal,
    private settingService : SettingService,
    ) { }

    codeStatusForm = this.fb.group({
      id: ['',[]],
      code_status : ['' , [Validators.required]],
      pid : ['' , []],
      comments : ['',[]],
      practice_id : ['',[]],
      active: ['',[]], 
      other_directives: ['',[]],
      date_reviewed: [null,[Validators.required]],
      effective_date_directive: [null,[]],
      life_support : ['' , []],
      antibiotics : ['',[]],
      iv_fluid : ['',[]],
      intubation: ['',[]], 
      blood_products: ['',[]],
      verified_by: ['',[]],
      family_member_name_prefix: ['',[]],
      family_member_relationship: ['',[]],
      family_member_last_name: ['',[]],
      family_member_first_name: ['',[]],
      reviewed_status: ['',[]],
      attachment_uuid: ['',[]],
    });
    get cStatusForm(){
      return this.codeStatusForm.controls;
    }

  ngOnInit() {
    this.pid = localStorage.getItem('pid');
    this.practice_id = localStorage.getItem('current_practice_id');
    this.getRelationshipUtility();
    this.getCodeStatusSettings();
    this.searchCodeStatus();
    this.verifiedByChange('');
  }
  searchCodeStatus(){
    var paramObj = {
      params : {
        pid : this.pid
      }
    }

    //this.shareData.showHideLoader('show');
    this.patientService.getCodeStatusList(paramObj).subscribe(res=>{
      var response = res['response'];
      //this.shareData.showHideLoader('hide');

      if(response.code==0){
        if(response.data){
        this.codeStatusList = response.data;
        }
      }

    },err=>{
      //this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }
  getCodeStatusSettings(){
    var paramObj = {
      params : {
        pid : this.pid
      }
    }

    //this.shareData.showHideLoader('show');
    this.patientService.getCodeStatusSettings(paramObj).subscribe(res=>{
      var response = res['response'];
      //this.shareData.showHideLoader('hide');
      if(response.code==0){
        if(response.data){
        this.codeStatusSettings = response.data.status_options;
        }
      }

    },err=>{
      //this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }
  addCodeStatus(action,popupRef,codeStatus){
    this.action = action;
    if(this.action == 'edit' && codeStatus.code_status == 'Partial Code') {
        this.codeStatusForm.get('comments').setValidators([Validators.required]);
        this.codeStatusForm.get('comments').setErrors({required : true});
        this.codeStatusForm.get('comments').updateValueAndValidity();
    }
    else {
        this.codeStatusForm.get('comments').clearValidators();
        this.codeStatusForm.get('comments').updateValueAndValidity();
    }
     this.codeStatusForm.get('pid').setValue(this.pid);
     this.codeStatusForm.get('practice_id').setValue(this.practice_id);
    if(this.action == 'edit') {
        this.codeStatusForm.patchValue(codeStatus);
        this.verifiedByChange(codeStatus.verified_by);
        this.codeStatusForm.get('life_support').setValue(codeStatus.life_support==true?'1':'0'); 
        this.codeStatusForm.get('antibiotics').setValue(codeStatus.antibiotics==true?'1':'0'); 
        this.codeStatusForm.get('iv_fluid').setValue(codeStatus.iv_fluid==true?'1':'0'); 
        this.codeStatusForm.get('intubation').setValue(codeStatus.intubation==true?'1':'0'); 
        this.codeStatusForm.get('blood_products').setValue(codeStatus.blood_products==true?'1':'0'); 
        if(codeStatus.attached_documents && codeStatus.attached_documents.length>0){
          this.attachedFiles=codeStatus.attached_documents;
        }else{
          this.attachedFiles=[];
        }
    }
    
    this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,size: 'lg', windowClass: 'mid-modal-window', keyboard : false});
    this.modalRef.result.then(resp=>{
      if(resp=='close'){
        this.codeStatusForm.get('comments').clearValidators();
        this.codeStatusForm.get('comments').updateValueAndValidity();
        
        this.codeStatusForm.get('id').setValue('');
        this.codeStatusForm.get('code_status').setValue('');
        this.codeStatusForm.get('active').setValue('');
        this.codeStatusForm.get('comments').setValue('');

        this.formSubmitted = false;
      }
    });
  }
  beforeSaveCodeStatus(obj){
    if(obj.active == '' || obj.active == null) {
      delete obj.active;
    }
    if(obj.id == '' || obj.id == null) {
      delete obj.id;
    }
    if(this.attachedFiles.length>0){
      obj['attached_documents']=this.attachedFiles;
    }else{
      obj['attached_documents']=[];
    }
  }
  saveCodeStatus() {
    this.formSubmitted = true;

    if(this.codeStatusForm.valid){
      var paramObj = {
        params : {
          pid : this.pid
        }
      }
      var Obj = Object.assign({},this.codeStatusForm.value);;
      this.beforeSaveCodeStatus(Obj);
      
      this.shareData.showHideLoader('show');
      this.patientService.saveCodeStatus(Obj,paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        var response = res['response'];
        if(response.code==0){
          this.modalRef.close('close');
          this.toasterService.success(response.msg)
          this.shareData.setCurrentStatusCode(response.data);
          this.searchCodeStatus();
        }else if(response.code==1){
          this.toasterService.info(response.msg);
        }else if(response.code==-1){
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);
        //this.shareData.showHideLoader('hide');

      });
    }else{
    }
  }
  deleteCodeStatus(id , popupRef){

    var paramObj = {params:{id : id, pid:this.pid}};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        //this.shareData.showHideLoader('show');

        this.patientService.removeCodeStatus(paramObj).subscribe(res=>{
        var response = res['response'];
        //this.shareData.showHideLoader('hide');

          if(response.code==0){
            this.toasterService.success(response.msg);
            this.codeStatusForm.reset();
            this.getCurrentCodeStatus()
            this.searchCodeStatus();
          }else{
            this.toasterService.error(response.msg);
          }
        },err=>{
          //this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        });
      }
    });
    
  }
  disableStatementField:boolean=false;
  onStatusCodeChange(newValue) {
    const disabledFields = ['dnr', 'none', 'refused'];
    const enabledFields = ['partial_code', 'full_code', 'other'];
    const requiredFields = ['other'];
    if (enabledFields.includes(newValue)) {
        this.codeStatusForm.get('intubation').enable();
        this.codeStatusForm.get('iv_fluid').enable();
        this.codeStatusForm.get('life_support').enable();
        this.codeStatusForm.get('antibiotics').enable();
        this.codeStatusForm.get('blood_products').enable();
    } else if (disabledFields.includes(newValue)) {
        this.codeStatusForm.get('intubation').disable();
        this.codeStatusForm.get('iv_fluid').disable();
        this.codeStatusForm.get('life_support').disable();
        this.codeStatusForm.get('antibiotics').disable();
        this.codeStatusForm.get('blood_products').disable();
    }

    switch (newValue) {
        case 'partial_code':
            this.codeStatusForm.get('comments').setValidators([Validators.required]);
            this.codeStatusForm.get('comments').setErrors({required : true});
            this.codeStatusForm.get('comments').updateValueAndValidity();
            this.codeStatusForm.get('intubation').setValue('0');
            this.codeStatusForm.get('iv_fluid').setValue('0');
            this.codeStatusForm.get('life_support').setValue('0');
            this.codeStatusForm.get('antibiotics').setValue('0');
            this.codeStatusForm.get('blood_products').setValue('0');
            break;
        case 'full_code':
            this.codeStatusForm.get('intubation').setValue('1');
            this.codeStatusForm.get('iv_fluid').setValue('1');
            this.codeStatusForm.get('life_support').setValue('1');
            this.codeStatusForm.get('antibiotics').setValue('1');
            this.codeStatusForm.get('blood_products').setValue('1');
            break;
        case 'none':
            this.codeStatusForm.get('blood_products').enable();
            break;
        case 'refused':
            break;
        case 'other':
            this.codeStatusForm.get('comments').clearValidators();
            this.codeStatusForm.get('comments').updateValueAndValidity();
            break;
      } 
    if (!requiredFields.includes(newValue)) {
        this.codeStatusForm.get('other_directives').clearValidators();
        this.codeStatusForm.get('other_directives').updateValueAndValidity();
    }else{
        this.codeStatusForm.get('other_directives').reset("");
        this.codeStatusForm.get('other_directives').setValidators([Validators.required]);
        this.codeStatusForm.get('other_directives').setErrors({required : true});
        this.codeStatusForm.get('other_directives').updateValueAndValidity();
    }
  }
  getFormattedStatusCode(code_status) {
    return code_status == 'full_code' ? "Full Code " : code_status == 'partial_code' ? "Partial Code" : code_status == 'dnr' ? "Dnr" : code_status == "none"?"None":"other";
  }
  getCurrentCodeStatus(){
    var paramObj = {
      params : {
        pid : this.pid
      }
    }

    //this.shareData.showHideLoader('show');
    this.patientService.getCurrentCodeStatus(paramObj).subscribe(res=>{
      var response = res['response'];
      //this.shareData.showHideLoader('hide');
      if(response.code==0){
        if(response.data){
          if(response.data.code_status.length == 0)
              this.shareData.setCurrentStatusCode(null);
          else
              this.shareData.setCurrentStatusCode(response.data.code_status);
        }
      }

    },err=>{
      //this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }
    getRelationshipUtility(){
    var paramsObj = {params : {'cache' : true}};
    this.settingService.getContactRelationshipUtilities(paramsObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.relationshipList = response.data;
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  /************************************************************************/
 onChangeAttachment(evt){
  if(evt.target.files && evt.target.files.length > 0){
    var files = evt.target.files;
    for (var i = 0; i < files.length; i++) {
      var fileObj = files[i];
      var file_type = fileObj.type;
      if (fileObj.size>52428800) {
        this.toasterService.error('Please upload file with size less than 50 MB.');
        continue;
      }
      var fileData: any = {};
      var data = {'file': fileObj, 'file_type': file_type};
      var fd = new FormData();
      fd.append('file', data.file);
      fd.append('type', 'image');
      fd.append('file_type', data.file_type);
    
      this.shareData.showHideLoader('show');
      this.patientService.uploadAttachment(fd).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code==0){
          if(response.data){
            fileData['attachment_id']=response.data.attachment_id;
            fileData['type']=data.file_type;
            fileData['file']=null;
            fileData['name']=data.file.name;
            this.attachedFiles.push(fileData);
          }
        }else if(response.code==-1){
          this.toasterService.error(response.msg);
        }
      },err=>{  
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }
  }
}
removeAttachedFile(file: File) {
  const index = this.attachedFiles.indexOf(file);
  if (index >= 0) {
    this.attachedFiles.splice(index, 1);
  }
}
  verifiedByChange(evt){
    if(evt && evt=='by_family'){
        this.codeStatusForm.get('family_member_first_name').enable();
        this.codeStatusForm.get('family_member_last_name').enable();
        this.codeStatusForm.get('family_member_relationship').enable();
        this.codeStatusForm.get('family_member_name_prefix').enable(); 
    }else{
        this.codeStatusForm.get('family_member_first_name').reset("");
        this.codeStatusForm.get('family_member_last_name').reset("");
        this.codeStatusForm.get('family_member_relationship').reset("");
        this.codeStatusForm.get('family_member_name_prefix').reset("");
        this.codeStatusForm.get('family_member_first_name').disable();
        this.codeStatusForm.get('family_member_last_name').disable();
        this.codeStatusForm.get('family_member_relationship').disable();
        this.codeStatusForm.get('family_member_name_prefix').disable();    
  }
}
  codeStatusHistoryPopup(id,popupRef){
     this.getCodeStatusHistory(id).then(()=>{
     this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,size: 'lg', windowClass: 'md-modal-window', keyboard : false});
     });
  }
  getCodeStatusHistory(id,currPage=1){
    return new Promise((resolve, reject) => {
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        id : id?id:''
      }
    }

    this.shareData.showHideLoader('show');
    this.patientService.getCodeStatusHistory(paramObj).subscribe(res=>{
       const response = res['response'];

      this.shareData.showHideLoader('hide');

      if (response.code === 0 && response.data) {
        this.codeStatusHistory = response.data;
        console.log(this.codeStatusHistory);
        this.codeStatusHistory = this.codeStatusHistory.map((history) => {
          switch (history.verified_by) {
            case 'by_patient':
              return { ...history, verified_by: 'Patient and in current' };
            case 'by_medical_records':
              return { ...history, verified_by: 'By Medical Records' };
            case 'by_family':
              if (history.family_member_name_prefix || history.family_member_first_name || history.family_member_last_name || history.family_member_relationship) {
                const { family_member_name_prefix, family_member_first_name, family_member_last_name, family_member_relationship, ...rest } = history;
                const verified_by = `${family_member_name_prefix}${family_member_first_name} ${family_member_last_name}(${family_member_relationship}) `;
                return { ...rest, verified_by };
              } else {
                return { ...history, verified_by: 'Not Provided' };
              }
            default:
              return history;
          }
        });
      }

      resolve(response);
     },err=>{
      this.toasterService.error(err.message);
      resolve(err);
     });
    });
  }
  openImagePopup(file){
    this.openImage=file;
    this.getImageByUuid(this.openImage);
  }
  getImageByUuid(file){

    var paramObj = {
      params : {
        uuid : file.attachment_id,
        pid:'',
        isformatedResponse:true
      },
      responseType:'blob',
    }
    this.patientService.getImageByUuid(paramObj).subscribe(res=>{
          if(res['response']){
      this.toasterService.error(res['response']['msg']);
      return;
    }
    // Check if response is a blob
    if(res instanceof Blob){
      let uuid = file.attachment_id;
      if(!uuid){
        return;
      }
      let mime_type = file.type;
      this.documentTitle = file.name;
      this.viewDocURL = '';
      const url = URL.createObjectURL(res);
      this.viewDocURL = url;
      
      if(['text/html','text/xml','text/plain','image/jpeg','image/png','image/gif',
              'image/tiff','image','image/bmp','audio/mpeg','audio/mpeg','audio/wav','audio/mp3',
            'mpeg','ogg','wav','mp3','video/mp4','application/pdf','pdf'].indexOf(mime_type)>=0){
        this.modalService.open(this.imagePopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size: 'lg',windowClass: 'codeStatus-modal-window'});
      }
    }
    else{
      // Handle non-blob response types here
      console.error('Response is not a blob.');
    }       

     },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  
}
