import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { convertDate } from 'src/app/shared/common/common-lib';
import { NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SettingService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { ShareDataService, UserService, PatientService, CommonService } from 'src/app/shared/services';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-add-task',
  templateUrl: './add-task.component.html',
  styleUrls: ['./add-task.component.css']
})
export class AddTaskComponent implements OnInit {
  locationList = [];
  constructor(
    private fb : FormBuilder,
    private dateParser : NgbDateParserFormatter,
    private settingService : SettingService,
    private toaster : ToastrService,
    private modalService : NgbModal,
    private shareData : ShareDataService,
    private userService : UserService,
    private patientService :PatientService,
    private commonService : CommonService,
  ) { }
  
  ngOnInit() {
    this.getLocationUtility();
    this.getTaskSettings();
    if(this.taskID){
      this.getTaskByID();
    }
    if(this.callFromCharges || this.callFromPayments){
      if(this.patientObj && this.patientObj.selectedPid && this.patientObj.selectedObj.length>0){
        this.taskForm.get('pid').setValue(this.patientObj.selectedPid);
        this.taskForm.get('patient_name').setValue(this.patientObj.selectedObj);
      }
      this.taskForm.get('priority').setValue('medium');
      this.taskForm.get('type').setValue('billing');
      if(this.patientObj && this.patientObj.location_id){
        if(this.callFromCharges){
          this.taskForm.get('location_id').setValue(this.patientObj.location_id.id);
        }else if(this.callFromPayments){
          this.taskForm.get('location_id').setValue(this.patientObj.location_id);
        }
      }
    }
  }
  formSubmitted : boolean = false;
  priorityList : Array<any> = [];
  taskTypeList : Array<any> = [];
  userGroupList : Array<any> = [];
  taskTransactionList : Array<any> = [];
  attachedFile : any = null;
  @Input('view') view = 'component';
  @Input('patientObj') patientObj = null;
  @Input('callFromCharges') callFromCharges :boolean=false;
  @Input('callFromPayments') callFromPayments :boolean=false;
  @Input('taskID') taskID = '';
  @Output('taskAdded') taskAdded = new EventEmitter();
  isMultipleAssignee : boolean = false;
  patientValueChanges : boolean = false;
  taskForm = this.fb.group({
    id : ['' , []],
    title : ['' , [Validators.required]],
    description : ['' , []],
    comments : ['' , []],
    pid : ['' , []],
    patient_name : [null , []],
    start_on : [this.getToday() , [Validators.required]],
    due_time : [null , []],
    user_id : ['' , []],
    assigned_to_name : [null,[Validators.required]],
    group_id : ['' , []],
    entity_id : ['' , []],
    priority : ['' , [Validators.required]],
    auto_complete_all : [true , []],
    type : ['' , [Validators.required]],
    status : ['' , []],
    document_uuid : ['' , []],
    attachment_uuid : ['' , []],
    location_id : ['' , []],
  });
  get form(){
    return this.taskForm.controls;
  }
  beforeSave(obj){
    if(obj.start_on){
      obj.start_on = this.dateParser.format(obj.start_on);
      obj.start_on = convertDate(obj.start_on);
    }else{
      obj.start_on = "";
    }
    if(obj.due_time){
      obj.due_time = this.dateParser.format(obj.due_time);
      obj.due_time = convertDate(obj.due_time);
    }else{
      obj.due_time = "";
    }
    if(obj.assigned_to_name && obj.assigned_to_name.length>0){
      let group_ids : Array<any> = [];
      let user_ids : Array<any> = [];
      for(let i=0;i<obj.assigned_to_name.length;i++){
        if(obj.assigned_to_name[i]['type']=='group'){
          let user_id_arr : Array<any> = obj.assigned_to_name[i]['user_id'].split(',');
          group_ids.push(obj.assigned_to_name[i]['id']);
          user_ids = user_ids.concat(user_id_arr);
        }else{
          user_ids.push(obj.assigned_to_name[i]['id']);
        }
      }
      obj['user_id']  =  user_ids.join(',');
      obj['group_id'] =  group_ids.join(',');

    }else{
      obj['user_id'] = '';
      obj['group_id'] = '';
    }
    delete obj.assigned_to_name;
  }
  saveTask(){
    this.formSubmitted = true;
    console.log('task form:',this.taskForm.value);
    if(this.taskForm.valid){
      var taskObj = Object.assign({},this.taskForm.getRawValue());
      this.beforeSave(taskObj);
      this.userService.saveTask(taskObj).subscribe(res=>{
        let response = res['response'];

        if(response.code==0){
          this.toaster.success(response.msg);
          this.taskAdded.emit(true);
        }else if(response.code == -1){
          this.toaster.error(response.msg);
        }
      },err=>{
        this.toaster.error(err.message);
      });
    }
  }
  getTaskSettings(){
    this.priorityList = [];
    this.taskTypeList
    let paramObj = {
      params : {
        // cache : true
      }
    }
    this.settingService.getTaskSettings(paramObj).subscribe(res=>{
      let response = res['response'];

      if(response.code==0){
        if(response.data){
          this.priorityList = response.data['priority']?response.data['priority'] : [];
          this.taskTypeList = response.data['type']?response.data['type'] : [];
          let providerList : Array<any> = response.data['provider_list']?response.data['provider_list'] : [];
          let groupProviderList : Array<any> = response.data['task_group']?response.data['task_group'] : [];
          this.userGroupList = groupProviderList.concat(providerList);
        }
      }else if(response.code==-1){
        this.toaster.error(response.msg);
      }
    },err=>{
      this.toaster.error(err.message);
    });
  }
  getTaskByID(){
    let paramObj = { params : {id : this.taskID}};
    this.taskTransactionList = [];
    this.taskForm.reset();
    let selfObj = this;
    this.userService.getTaskByID(paramObj).subscribe(res=>{
      let response = res['response'];
      
      if(response.code==0){
        if(response.data && response.data['Task']){
          if(response.data['Task']['auto_complete_all']=='1'){
            response.data['Task']['auto_complete_all'] = true;
          }else{
            response.data['Task']['auto_complete_all'] = false;
          }
          selfObj.attachedFile = response.data['Task']['attachment_data']?response.data['Task']['attachment_data']:null;
          if(selfObj.attachedFile){
            selfObj.attachedFile['name']=selfObj.attachedFile['title'];
            selfObj.attachedFile['type']=selfObj.attachedFile['mime_type'];
          }
          response.data['Task']['start_on'] = this.shareData.convertDate(response.data['Task']['start_on'],true);
          response.data['Task']['due_time'] = this.shareData.convertDate(response.data['Task']['due_time'],true);
          response.data['Task']['groups'] = response.data['Task']['groups']?response.data['Task']['groups'] : [];
          response.data['Task']['patient_name'] = response.data['Task']['patients']?response.data['Task']['patients'] : [];
          let assigned_to_name_arr = response.data['Task']['groups'].concat(response.data['Task']['assigned_to']);
          this.taskForm.get('assigned_to_name').setValue(assigned_to_name_arr);
          this.taskForm.get('location_id').setValue(response.data['Task']['location_id']);
          this.taskForm.patchValue(response.data['Task']);
          this.patientValueChanges = true;
          this.onChangeAssignee();
        }
        if(response.data && response.data['TaskTransaction']){
          this.taskTransactionList = response.data['TaskTransaction'];
        }

      }else if(response.code==-1){
        this.toaster.error(response.msg);
      }
    },err=>{
      this.toaster.error(err.message);
    });
  }
  /***************************************************
                PATIENT SEARCH CONTROL
   ***************************************************/
  patientPopupSettings = {patient : '',modal : null};
  updatedPatient = null;
  openPatientPopup(popupRef){
    this.patientPopupSettings.patient = this.taskForm.get('pid').value;
    this.patientPopupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
    this.patientPopupSettings.modal.result.then(popupRes=>{
    });
  }
  patientAdded(event){
    this.patientPopupSettings.modal.close('patient_added');
    if(event){
      this.updatedPatient = {id :event.pid , name :event.full_name?event.full_name: event.fname +" "+event.lname}
    }
  }
  selectedPatient(evt){
    console.log('eevt:',evt);
  }
  refreshOptionList(evt){
    if(evt){
      this.getTaskSettings();
    }
  }
  /************************************************************************/
  onChangeAttachment(evt){
    this.attachedFile = null;
    if(evt.target.files && evt.target.files[0]){
      var fileObj = evt.target.files[0];
      var file_type = fileObj.type;
      this.form.attachment_uuid.setValue('');
      if (fileObj.size>52428800) {
        this.toaster.error('Please upload file with size less than 50 MB.');
        return false;
      }
      this.attachedFile = fileObj;
      var data = {'file': fileObj, 'file_type': file_type};
      var fd = new FormData();
      fd.append('file', data.file);
      fd.append('type', 'image');
      fd.append('file_type', data.file_type);
    
      this.patientService.uploadAttachment(fd).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          if(response.data){
            this.form.attachment_uuid.setValue(response.data.attachment_id);
          }
        }else if(response.code==-1){
          this.toaster.error(response.msg);
        }
      },err=>{  
        this.toaster.error(err.message);
      });
   

    }
  }
  onChangeAssignee(){
    let assigneeList = this.taskForm.get('assigned_to_name').value;
    this.isMultipleAssignee = false;
    if(assigneeList.length>1){  
      this.isMultipleAssignee = true;
    }else{
      for(let i=0;i<assigneeList.length;i++){
        if(assigneeList[i]['type']=='group'){
          this.isMultipleAssignee = true;
          break;
        }
      }
    }

  }
  getLocationUtility(){
    var paramObj = {params : {
      response: 'list',
    }}
    this.commonService.getLocationListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.locationList = response.data;
      }else{
      this.toaster.error(response.msg);
  
      }
    },err=>{
      this.toaster.error(err.message);
    });
  }
  getToday(){
    return this.shareData.getToday();
  }
  getImageIc(doc){
    if(doc && doc['type']){
      if(['audio/wav', 'audio/mp3'].indexOf(doc.type)>=0){
        return "../../../../assets/images/audioDoc.svg";
      }else if(doc.type.indexOf('sheet')>0){
        return "../../../../assets/images/excelDoc.svg";
      }else if(['image/png', 'image/jpeg', 'image/gif','image/webp'].indexOf(doc.type)>=0){
        return "../../../../assets/images/imgDoc.svg";
      }else if(doc.type == 'application/pdf'){
        return "../../../../assets/images/pdfDoc.svg";
      }else if(doc.type == 'video/mp4'){
        return "../../../../assets/images/videoDoc.svg";
      }else if(doc.type.indexOf('word')>0){
        return "../../../../assets/images/wordDoc.svg";
      }else if(['audio/wav', 'image/png', 'image/jpeg', 'application/pdf', 'video/mp4', 'image/gif'].indexOf(doc.type)<0 && doc.type.indexOf('word')<0 && doc.type.indexOf('sheet')<0 ){
        return "../../../../assets/images/documentDoc.svg";
      }
    }else{
      return "../../../../assets/images/documentDoc.svg";
    }
  }
  documentTitle = '';
  viewDocURL = '';
  viewDocument(document,popupRef){
    this.documentTitle = document.name;
    this.viewDocURL = '';
    this.viewDocURL = this.shareData.getOrganizationBaseURL() + 'documents/view_by_uuid.json?uuid=' + this.form.attachment_uuid.value + '&token=' + localStorage.getItem('access_token') + '&tz=' + new Date().getTimezoneOffset() + "&_t="+ new Date().getTime();
    this.modalService.open(popupRef,{ size: 'lg'});
    if(['text/html','text/xml','text/plain','image/jpeg','image/png','image/gif',
      'image/tiff','image','image/bmp','audio/mpeg','audio/mpeg','audio/wav','audio/mp3',
    'mpeg','ogg','wav','mp3','video/mp4','application/pdf','pdf'].indexOf(document.type)>=0){

    }else{
      var document_baseUrl = this.viewDocURL;
      document_baseUrl = encodeURIComponent(document_baseUrl);
      this.viewDocURL = 'https://view.officeapps.live.com/op/embed.aspx?src='+document_baseUrl;
    }
  }
}
