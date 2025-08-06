import { Component, OnInit, Input, OnChanges, Output, EventEmitter, ViewChild, AfterViewInit, TemplateRef, ElementRef, OnDestroy } from '@angular/core';
import { PatientService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectComponent } from '@ng-select/ng-select';
import { Subscription } from 'rxjs';
import { PlanType, PLAN_TYPE_TITLES } from 'src/app/shared/enums/PlanType.enum';

@Component({
  selector: 'app-insurance-search',
  templateUrl: './insurance-search.component.html',
  styleUrls: ['./insurance-search.component.css']
})
export class InsuranceSearchComponent implements OnInit,OnChanges,OnDestroy {

  insuranceLookupList = [];
  insuranceList : Array<any> = []; //Backup list for insurance of selected patient
  patient_id = '';
  insuranceSelected : boolean = false;
  showPopupLink : boolean = true;
  insurancePopupSettings = {view : 'popup',id : '',modal : null};;
  patient_self_pay_status : boolean = false;
  @Output('updatedSelfPayCheckEvent') updatedSelfPayCheckEvent = new EventEmitter<any>();
  globalCategoryList : Array<any> = [];
  constructor(
    private patientService : PatientService,
    private toasterService : ToastrService,
    private modalService : NgbModal,
    private shareData : ShareDataService
    ) { }
  @Input('selectedInsuranceID') selectedInsuranceID = '';
  @Input('settings') settings = null;
  @Input('include_self_pay') include_self_pay : boolean = true;
  @Input('allowExpiredInsurances') allowExpiredInsurances : boolean = true;
  @Input('charge_dos_from') charge_dos_from = null;
  @Output('result') result = new EventEmitter<any>();
  @Output('insurancePlanList') insurancePlanList = new EventEmitter<any>();
  @ViewChild('ngSelectRef') private ngSelectRef: NgSelectComponent;
  @Input('insurancePaymentsID') insurancePaymentsID = [];
  @Input('clearable') clearable : boolean = true;
  @Input('visit_type') visit_type = '';
  @Input('visit_type_change') visit_type_change : Date = null;

  patient = {
    pid : '',
    name : '',
    rendering_id :'',
    rendering_name :'',
    MRN : ''
  }
  ngOnInit() {
    if(!this.settings['label']){
      this.settings['label'] = 'Insurance';
    }
    if(!this.settings['multiple']){
      this.settings['multiple'] = false;
    }
    if(!this.settings['compareWith']){
      this.settings['compareWith'] = false;
    }
    if(!this.settings['allowDisable']){
      this.settings['allowDisable'] = false;
    }
    if(!this.settings['hideSelected']){
      this.settings['hideSelected'] = false;
    }
    if(this.settings['closeOnSelect']==false){
    }else{
      this.settings['closeOnSelect'] = true;

    }
    if(!this.settings['selectableGroup']){
      this.settings['selectableGroup'] = false;
    }
    if(!this.settings['groupBy']){
      this.settings['groupBy'] = 'insurance_type';
    }
    if(!this.settings['class']){
      this.settings['class'] = 'col-md-12';
    }
    if(!this.settings['isRequired']){
      this.settings['isRequired'] = false;
    }
    if(!this.settings['uniqueCategory']){
      this.settings['uniqueCategory'] = false;
    }
    if(this.settings['formSubmitted']==false){
    }else if(!this.settings['formSubmitted']){
      this.settings['formSubmitted'] = false;
    }
    if(!this.settings['formState']){
      this.settings['formState'] = 'add';
    }
    if(!this.settings['current_patient']){
      this.settings['current_patient'] = this.patient;
    }
    if(!this.settings['selected_planId']){
      this.settings['selected_planId'] = '';
    }
   
  }
  ngOnDestroy() {
  }
  ngOnChanges(changes){
    // this.patient_id = ''; //causing issue becuase selectedInsuranceID changes empty the patient_id
    if(changes){
      if(changes.settings){
        if(changes.settings.currentValue){
          var sett = changes.settings.currentValue;
          if(sett.pid){
            
            this.patient_id = sett.pid;
            this.getInsuranceLookupList(sett.pid);
          }else{
            this.patient_id = '';
            this.insuranceLookupList = [];
            this.insuranceList = [];
            this.onInsuranceChange('');
            // console.log('ngOnchange i list:',this.insuranceList);
            this.settings.inputControl.setValue(null);
            this.result.emit('');
          }
        }
      }else if(changes.selectedInsuranceID){
        this.insurancePopupSettings.id = changes.selectedInsuranceID.currentValue?changes.selectedInsuranceID.currentValue : '';
      }else if(changes.charge_dos_from && changes.charge_dos_from.currentValue){
        this.updateInsuranceExpiryStatus();

      }else if(changes.visit_type_change && changes.visit_type_change.currentValue){
        this.visitTypeChangeToVision();
      }
    }
  }

  filterInsurancePlans(input){
    var output = {};
    Object.keys(input).forEach((val,key) => {
      var data = [];
      if(val=='SelfPay') {
        output[val] = input[val];
        if(input[val] && input[val][0] && input[val][0]['self_pay']=='1'){
          this.patient_self_pay_status = true;
        }else{
          this.patient_self_pay_status = false;
        }
      }
      else {
        input[val].forEach(element => {
          if(this.settings['componentName']=='eSuperBill' && !this.settings['isCreate_Or_Convert_Charge'] && !this.settings['isDental'])
          {
            if(element['plan_type'] == '1' || element['plan_type'] == '4' || element['plan_type'] == '5')
               data.push(element);
          }
          else if(this.settings['isDental'])
          {
            if(element['plan_type'] == '2')
               data.push(element);
          }else if(this.settings['isInstitutional'])
          {
            if(element['plan_type'] == '1' || element['plan_type'] == '4' || element['plan_type'] == '5')
               data.push(element);
          }
          else if((element['plan_type'] == '1' || element['plan_type'] == '4' || element['plan_type'] == '5'))
             data.push(element);
        });
        output[val] = data;
      }
      
    });
    return output;
  }

  getInsuranceLookupList(pid){
    var paramObj = {params : {
      keyword : '',
      is_active : 'true',
      pid : pid,
    }}

    this.patientService.getInsuranceLookup(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
         var data = this.filterInsurancePlans(response.data);
        if(this.include_self_pay==false){
          delete data['SelfPay'];
        }
        this.insuranceLookupList =  Object.assign([],[]);
        this.insuranceList = [];
        let defaultInsuranceList : Array<any> = [];
        let defaultCategoryList : Array<any> = [];
        let nonDefaultActiveInsuranceList : Array<any> = [];
        let nonDefaultCategoryList : Array<any> = [];
        if(!this.allowExpiredInsurances){
          for(let i=0;i<this.ngSelectRef.items.length;i++){
            this.ngSelectRef.items[i]['disabled'] = false;
          }
          for(let i=0;i<this.ngSelectRef.itemsList['_items'].length;i++){
            this.ngSelectRef.itemsList['_items'][i]['disabled'] = false;
          }
        }
        //Extract the categories which is default 
        if(this.settings.uniqueCategory==true){
          if(this.settings.formState=="add" || this.settings['isCreate_Or_Convert_Charge']){
            for(let item in data){
              for(let val in data[item]){
                let isExpired = false;
                if(!this.allowExpiredInsurances){
                  if(data[item][val]['expiry_date'] && this.charge_dos_from && new Date(data[item][val]['expiry_date']) < new Date(this.shareData.convertDate(this.charge_dos_from))){
                    isExpired = true;
                  }
                }
                if(data[item][val].is_default==true && !isExpired){
                  if(this.settings['isDental'] && data[item][val]['plan_type'] == '2'){
                    defaultCategoryList[data[item][val].type] = data[item][val].type;
                    defaultInsuranceList.push(data[item][val]);
                    continue;
                  }else if(this.settings['isInstitutional'] && data[item][val]['plan_type'] == '4'){
                    defaultCategoryList[data[item][val].type] = data[item][val].type;
                    defaultInsuranceList.push(data[item][val]);
                    continue;
                  }else if(this.visit_type && (this.visit_type == 'optometry_est_pt' || this.visit_type == 'optometry_new_pt') && data[item][val]['plan_type'] == '5'){
                    defaultCategoryList[data[item][val].type] = data[item][val].type;
                    defaultInsuranceList.push(data[item][val]);
                    continue;
                  }else if(!this.settings['isInstitutional'] && !this.settings['isDental'] && data[item][val]['plan_type'] == '1'){
                    defaultCategoryList[data[item][val].type] = data[item][val].type;
                    defaultInsuranceList.push(data[item][val]);
                    continue;
                  }
                }else if(data[item][val]['type'] == 'P' && data[item][val]['active'] && !isExpired && !data[item][val].is_default && nonDefaultActiveInsuranceList.length == 0){
                  nonDefaultCategoryList[data[item][val].type] = data[item][val].type;
                  nonDefaultActiveInsuranceList.push(data[item][val]);
                }
              }
            }
            if(defaultInsuranceList.length==0 && nonDefaultActiveInsuranceList.length>0){
              defaultCategoryList = nonDefaultCategoryList;
              defaultInsuranceList.push(nonDefaultActiveInsuranceList[0]);
            }
            if(this.patient_self_pay_status){
              defaultInsuranceList = [];
            }
            if(defaultInsuranceList.length==0){
              if(data){
                for(let item in data){
                  for(let val in data[item]){
                    if(data[item][val].type=='PA'){
                        defaultCategoryList[data[item][val].type] = data[item][val].type;
                        defaultInsuranceList.push(data[item][val]);
                        continue;
                      }
                  }
                }
              }

            }
          }else{
            if(this.settings.inputControl.value){
              let patchedInsList = this.settings.inputControl.value;
              for(let i=0;i<patchedInsList.length;i++){
                defaultCategoryList[patchedInsList[i].type] = patchedInsList[i].type;
                patchedInsList[i].id = patchedInsList[i].insurance_id;
                defaultInsuranceList.push(patchedInsList[i]);
              }

                  

            }

          }
        }
        // to select insurance with Plan Id.
        if(this.settings.selected_planId)
        {
          for(let item in data){
            for(let val in data[item]){
              if(data[item][val].plan_id == this.settings.selected_planId){
                this.settings.inputControl.setValue(data[item][val]);
                break;
              }
            }
          }
        }
        if(this.settings.uniqueCategory==true){
          this.settings.inputControl.setValue(defaultInsuranceList);
          this.onInsuranceChange(defaultInsuranceList);
        }else{
          this.onInsuranceChange(this.settings.inputControl.value);
        }
        for(let item in data){
          for(let val in data[item]){
            if(!this.globalCategoryList[data[item][val].type]){
              this.globalCategoryList[data[item][val].type] = data[item][val].type;
            }
            let insObj = Object.assign({},data[item][val]);
            if(!this.allowExpiredInsurances){
              if(insObj['expiry_date'] && this.charge_dos_from && new Date(insObj['expiry_date']) < new Date(this.shareData.convertDate(this.charge_dos_from))){
                insObj['disabled'] = true;
                insObj['isExpired'] = true;
              }
            }
            this.insuranceList.push(insObj);
            if(!defaultCategoryList[insObj.type]){
              if(this.settings.uniqueCategory==true){
                if(this.settings.inputControl.value){
                  if( this.settings.inputControl.value[0]){
                    if( this.settings.inputControl.value[0].type!='PA'){
                    
                      this.insuranceLookupList.push(insObj);

                    }else{
                      var newObjItem = Object.assign({},insObj);
                      newObjItem['disabled'] = true;
                      this.insuranceLookupList.push(newObjItem);
                    } 

                  }else{
                    this.insuranceLookupList.push(insObj);

                  }

                }else{
                  this.insuranceLookupList.push(insObj);
                }
              }else{
                this.insuranceLookupList.push(insObj);
              }
            }
            
          }
        }
        if((this.settings.formState=="add" || this.settings['isCreate_Or_Convert_Charge']) && this.visit_type && (this.visit_type == 'optometry_est_pt' || this.visit_type == 'optometry_new_pt')){
          this.visitTypeChangeToVision();
        }
        this.insurancePlanList.emit( {List: this.insuranceLookupList, SelectedItem: this.settings.inputControl.value });
      }else if(response.code==-1){
        this.toasterService.error(response.msg);

      }else if(response.code==1){
        this.toasterService.info(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);

    });
  }
  onInsuranceChange(val,isManualChange : boolean = false){
    // console.log('insurance change Value:',this.settings.inputControl.value);
    // console.log('d:',val);
    if(val){
      if((val && val.type=='PA')||(val && val[0] && val[0].type=='PA')){
        this.showPopupLink = false;
      }else if(val && val.id==""){
        this.showPopupLink = false;
      }else{
        this.showPopupLink = true;
      }
      if(val.length==0){
        this.insuranceSelected = false;

      }else{
        this.insuranceSelected = true;

      }
    }else{
      this.insuranceSelected = false;
      this.showPopupLink = false;
    }

    
    let emitObj = {
      data : val,
      isManualChange : isManualChange
    }
    this.result.emit(emitObj);
   

  }
  compareWithFn = (item, selected) => {
    // if(this.settings.compareWith){
    if(selected.insurance_type){
      if(item.plan_name && item.insurance_type){
        if(item.plan_name==selected.plan_name){
          if(item.insurance_type==selected.insurance_type){
           
            item['expiry_date'] = selected['expiry_date'];
            item['isExpired'] = selected['isExpired']?selected['isExpired'] : false;
            if(!selected['disabled']){
             
              delete item['disabled'];
            }
            // this.addInsurance(selected);
            return true;
          }
        }

      }
    }else if(selected.plan_name && selected.id){
      if(item.plan_name && item.id){
        if(selected.plan_name ==item.plan_name && item.id==selected.id){
          
          item['expiry_date'] = selected['expiry_date'];
          item['isExpired'] = selected['isExpired']?selected['isExpired'] : false;
          if(!selected['disabled']){
            delete item['disabled'];
          }

          return true;
        }

      }

    }
      return false
  // }
  };
  removeInsurance(evt){
    if(this.settings.uniqueCategory){
      //If Plan is not self
      
        var arr : Array<any> = [];
      if(evt){
        if(evt.value.type!="PA"){
          if(evt.value){
            var id = evt.value.id;
            const isIdExistInArray = this.insurancePaymentsID.some((arrayItem) => arrayItem == id);
              if (isIdExistInArray) {
              var tempArr : Array<any> = [];
              for(let key in this.settings.inputControl.value){
                tempArr.push( this.settings.inputControl.value[key]);
              }
              tempArr.push(evt.value);
              this.settings.inputControl.setValue(tempArr);
              this.onInsuranceChange(tempArr);
              this.toasterService.error('This Insurance cant be removed because it is associated with Payments')
              return;
            }
          }
          if(evt.parent){
            if(evt.parent.children){
              for(let i=0;i<evt.parent.children.length;i++){
                arr.push(evt.parent.children[i].value);
              }
              for(let key in this.insuranceLookupList){
                arr.push( this.insuranceLookupList[key]);
              }
              this.insuranceLookupList = [];
              const uniqueItems = arr.filter((item, index) => {
                return (
                  index === arr.findIndex((element) => element.id == item.id)
                );
              });
              this.insuranceLookupList = uniqueItems;
            }

          }else{
            var arr : Array<any> = [];
            if(evt.value){
              var insType = evt.value.type;
              for(let i=0;i<this.insuranceList.length;i++){
                if(this.insuranceList[i].type==insType){
                  arr.push(this.insuranceList[i]);
                }
              }
              for(let key in this.insuranceLookupList){
                arr.push( this.insuranceLookupList[key]);
              }
              this.insuranceLookupList = [];
              const uniqueItems = arr.filter((item, index) => {
                return (
                  index === arr.findIndex((element) => element.id == item.id)
                );
              });
              this.insuranceLookupList = uniqueItems;

            }
          }

        }else{
          this.insuranceLookupList = []
          var arr : Array<any> = Object.assign([],this.insuranceList);
          this.insuranceLookupList = arr;
  
        }
      }
    }
  }
  addInsurance(evt){
    console.log('Add:',evt);

    if(this.settings.uniqueCategory){ 

      //If Plan is not self
      if(evt.type!="PA"){
        for(let i=0;i<this.insuranceLookupList.length;i++){
          if(this.insuranceLookupList[i].type==evt.type){
            delete this.insuranceLookupList[i];
          }
        }
        var arr : Array<any> = [];
        for(let key in this.insuranceLookupList){
          arr.push( this.insuranceLookupList[key]);
        }
        this.insuranceLookupList = [];
        this.insuranceLookupList = arr;
      }else{
        // If Plan is Self, User should not
        // be able to select any other plan.

        //Old scenario empty list on self case
        this.insuranceLookupList = [];  
        this.settings.inputControl.reset();
        var newArr = [];
        newArr.push(evt)
        this.settings.inputControl.setValue(newArr)
        var arr : Array<any> = Object.assign([],this.insuranceList);
        for(var i=0;i<this.insuranceList.length;i++){
          if(this.insuranceList[i].type!='PA'){
            var newObjItem = Object.assign({},this.insuranceList[i]);
            newObjItem['disabled'] = true;
            this.insuranceLookupList.push(newObjItem);
          }

        }
        // this.insuranceLookupList = arr;

      }
    }
  }
  clearAllInsurances(){
    if(this.settings.uniqueCategory){
      var arr : Array<any> = Object.assign([],this.insuranceList);
      this.insuranceLookupList = arr;
    }
    this.result.emit('');
    
  }
  openInsurancePopup(popupRef,formType=''){
    if(this.patient_id && this.settings.inputControl.status!='DISABLED'){
      if(formType=='add'){
        this.insurancePopupSettings.id = '';
      }else{
        this.insurancePopupSettings.id = this.selectedInsuranceID;
      }
      this.insurancePopupSettings['modal'] = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
    }
  }
 
  setUpdatedInsuranceList(event){
    
    this.getInsuranceLookupList(event.pid);

  }
  groupNameTooltip = '';
  insuranceTypeTooltip = '';
  expireDateTooltip = '';
  insurancePolicyNumber = '';
  plan_type_title = '';
  @ViewChild('toolTipContent') toolTipContent : TemplateRef<any>;
  displayInsuranceTooltip(item){
    this.expireDateTooltip = '';
    this.insurancePolicyNumber = '';
    this.plan_type_title = '';
    if(item && item.group_name && item.type !='PA'){
      this.groupNameTooltip = item.group_name;
      this.insuranceTypeTooltip = item.insurance_type;
    }else{
      this.groupNameTooltip = '';
      this.insuranceTypeTooltip = item.insurance_type;
    }
    if(item && item.isExpired){
      this.expireDateTooltip = item['expiry_date'];
    }
    if(item && item.policy_number){
      this.insurancePolicyNumber = item.policy_number;
    }
    if (item && item.plan_type && PLAN_TYPE_TITLES[item.plan_type as PlanType]) {
      this.plan_type_title = PLAN_TYPE_TITLES[item.plan_type as PlanType];
    }
    return this.toolTipContent;
  }
  updateSelfPayCheck(evt){
    if(evt){
      this.patient_self_pay_status = evt['self_pay'];
    }
    this.updatedSelfPayCheckEvent.emit(evt);
  }
  updateInsuranceExpiryStatus(){
    if(!this.allowExpiredInsurances){
      //Removing selected Expired Insurances from Insurance Search control
      let defaultInsuranceList = this.settings.inputControl.value;
      if(this.settings.uniqueCategory==true && defaultInsuranceList){
        let i=0;
        while(i<defaultInsuranceList.length){
          if(defaultInsuranceList[i]['expiry_date'] && this.charge_dos_from && new Date(defaultInsuranceList[i]['expiry_date']) < new Date(this.shareData.convertDate(this.charge_dos_from))){
            this.removeInsurance({value:defaultInsuranceList[i]});
            defaultInsuranceList.splice(i,1);
            i=0;
          }
          i++;
        }
        
        this.settings.inputControl.setValue(defaultInsuranceList);
        this.onInsuranceChange(defaultInsuranceList);
      }


      //Removing Expired Insurances from dropdown
      for(let i=0;i<this.insuranceLookupList.length;i++){
        if(this.insuranceLookupList[i]['expiry_date'] && this.charge_dos_from && new Date(this.insuranceLookupList[i]['expiry_date']) < new Date(this.shareData.convertDate(this.charge_dos_from))){
          this.insuranceLookupList[i]['disabled'] = true;
          this.insuranceLookupList[i]['isExpired'] = true;
        }else{
          

          // if(this.insuranceLookupList[i]['isExpired']){
            delete this.insuranceLookupList[i]['isExpired'];
            if(this.settings.inputControl){
              let ctrlVal = this.settings.inputControl.value;
              if(!ctrlVal || (ctrlVal && !ctrlVal[0]) || (ctrlVal && ctrlVal[0] && ctrlVal[0].type!='PA')){
                delete this.insuranceLookupList[i]['disabled'];
              }
            }
        }
      }
      var arr : Array<any> = Object.assign([],this.insuranceLookupList);
      this.insuranceLookupList = arr;
      
    }
  }
  visitTypeChangeToVision(){
    var arr : Array<any> = Object.assign([],this.insuranceList);
    arr = arr.filter(o => o.plan_type == '5');
  
    const uniqueTypesSet = new Set();
    const filteredArray = arr.filter((item) => {
      if (this.globalCategoryList[item.type] && !uniqueTypesSet.has(item.type)) {
        uniqueTypesSet.add(item.type);
        return true;
      }
      return false;
    });
    this.clearAllInsurances();
    
    for(let i=0;i<this.insuranceLookupList.length;i++){
      if(uniqueTypesSet.has(this.insuranceLookupList[i].type)){
        delete this.insuranceLookupList[i];
      }
    }
    var arr : Array<any> = [];
    for(let key in this.insuranceLookupList){
      arr.push( this.insuranceLookupList[key]);
    }
    this.insuranceLookupList = [];
    this.insuranceLookupList = arr;

    this.settings.inputControl.setValue(filteredArray);
    this.onInsuranceChange(filteredArray);
  }
  
}
