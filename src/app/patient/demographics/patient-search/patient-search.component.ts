import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Observable, of, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, map, tap, catchError } from 'rxjs/operators';
import { PatientService } from 'src/app/shared';
import { NgbModal, NgbActiveModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectComponent } from '@ng-select/ng-select';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-patient-search',
  templateUrl: './patient-search.component.html',
  styleUrls: ['./patient-search.component.css']
})
export class PatientSearchComponent implements OnInit {

  @Input() parentForm;
  @Input() controlName;
  @Input() controlID;
  @Input() formSubmitted;
  @Input() updatedPatient;
  @Input('patientValueChanges') patientValueChanges : boolean = false;
  @Input('isMultiple') isMultiple = false;
  @Input('isComponentName') isComponentName = '';
  @Input('patient_alerts') patient_alerts : string = null;
  @Output() selectedPatient = new EventEmitter<any>();
  @Output() modalClosed = new EventEmitter<any>();
  @Output('patientAlertValueSelected') patientAlertValueSelected = new EventEmitter<any>();
  showInputLoader : boolean = false;
  patientList = [];
  modalRef:NgbModalRef;
  patientAlert=null;
  constructor(
    private patientService : PatientService,
    private modalService : NgbModal,
    private toasterService : ToastrService
  ) { }

  ngOnInit() {
    this.loadPatientSearch()
  }
  ngOnChanges(changes){
    
    if(changes){
      if(changes['formSubmitted']){
        if(changes['formSubmitted']['currentValue']){
          this.formSubmitted = changes.formSubmitted.currentValue;
        }
      }

      //When attached patient's name is updated it must
      //be updated in field also
      if(changes['updatedPatient']){
        if(changes['updatedPatient']['currentValue']){
          this.updatePatientName(changes.updatedPatient.currentValue);
        }
      }

      if(changes['patientValueChanges']){
        let patientObj = this.parentForm.controls[this.controlName].value;
        this.onChangePatient(patientObj);
      }
      if(changes['patient_alerts']){
        this.patientAlert = changes['patient_alerts']['currentValue'];
        this.selectPatientAlertValue();
      }
    }
  }
  onFocusOut(selectRef : NgSelectComponent){
    var value = this.parentForm.controls[this.controlName].value;
    if(value){
      if((typeof value=='string'||typeof value=='undefined') && this.parentForm.controls[this.controlName].dirty){
        this.patientLoading = false;
        if(this.parentForm.controls[this.controlName]){
          this.parentForm.get(this.controlName).reset();
        }
        
      }
    }else{
      this.parentForm.controls[this.controlName].reset();
      this.patientLoading = false;
    }
    this.patientLookup$.next(null);
    selectRef.filterValue = null;
    
  }
  selectPatient(patient){
    if(!this.isMultiple){
      if(this.parentForm.get(this.controlID)){
        if(patient.pid){
          this.parentForm.get(this.controlID).setValue(patient.pid);
  
        }else{
          this.parentForm.get(this.controlID).setValue(patient);
        }
        this.patientAlert =  patient.is_patient_alert && patient.patient_alert ? patient.patient_alert : null;
        this.selectPatientAlertValue();
      }
    }else{
      let patientsArr : Array<any> = patient;
      if(this.parentForm.get(this.controlID)){
        if(patientsArr && patientsArr.length>0){
          let pidArr = [];
          for(let i=0;i<patientsArr.length;i++){
            pidArr.push(patientsArr[i]['pid']);
          }
          if(pidArr.length>0){
            let ids = pidArr.toString();
            this.parentForm.get(this.controlID).setValue(ids);
          }else{
            this.parentForm.get(this.controlID).setValue('');
          }

        }else{
          this.parentForm.get(this.controlID).setValue('');
        }
      }
    }
    
    this.selectedPatient.emit(patient);

  }
  openPatientSearchPopup(popupRef){
    if(this.parentForm.controls[this.controlName].status!='DISABLED'){
      this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      this.modalRef.result.then(resultRes=>{
        // if(this.parentForm.get('provider')){
        //   this.patientList = [];
        //   if(this.parentForm.get('provider').value!=''){
        //     this.modalClosed.emit()
        //   }
        // }
       
      });
    }
  }

  //When patient is loaded by double-click or from listing menu
  selectPatientFromList(patient){
    
    if(this.isMultiple==false){
      this.parentForm.get(this.controlName).setValue(patient);
      this.onChangePatient(patient);
    }else if(this.isMultiple==true){
      let val =this.parentForm.get(this.controlName).value;
      let arr = [];
      if(val){
        arr = val;
      }
      if(arr.length>0){
        let index = arr.findIndex(function(patObj){
          return patObj['pid']==patient['pid'];
        });
        //If Already exist then don't push
        if(index==-1){
          arr.push(patient);
        }
      }else{
        arr.push(patient);
      }
      this.parentForm.get(this.controlName).setValue(arr);
      this.onChangePatient(arr);
    }
    this.modalRef.close();
  }

  //When attached patient's name is updated or changed
  updatePatientName(patient){
    if(this.parentForm.get(this.controlID).value==patient.id){
      let patientMrn = this.parentForm.get(this.controlName).value;
      let value='';
      if(!this.isMultiple && this.isComponentName=='charge'){
        if(typeof patientMrn=='string'){
          const MRN = patientMrn.split('-');
          value = MRN.length>0?MRN[0]:'';
        }else if(typeof patientMrn=='object'){
          value = patientMrn.mrn?patientMrn.mrn:"";
        }
      }
      if(value){
        this.parentForm.get(this.controlName).setValue(value+'-'+patient.name);
      }else{
        this.parentForm.get(this.controlName).setValue(patient.name);
      }
    }
  }
  /************************************************
                  Patient Search 
   ************************************************/
  patients$: Observable<any[]>;
  patientLookup$ = new Subject<string>();
  patientLoading = false;
  private loadPatientSearch() {
        
    this.patients$ =  this.patientLookup$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      switchMap(
        term=>
        this.getPatientList(term)
      )
     ) 
  }
  getPatientList(key){
    if(key){
      if(key.length>=3){
        this.patientLoading = true
        let queryParams:any = { params : {
          keyword:key,
          is_active : 'true',
          displayLoader:false
        }}
        var result= this.patientService.getpatientListing(queryParams,true);
        return result.pipe(
          tap((res) => {
            console.log('res::',res);
             if(this.isComponentName=='charge'){
                for (let i = 0; i < res.length; i++) {
                  // Concatenate full_name with mrn
                  res[i].full_name =  res[i].mrn+'-'+res[i].full_name;
                }
             }
            this.patientLoading = false;
            return res;
          }),
          catchError(() => {
            this.patientLoading = false;
            return of([]);
          }));
      }else{
        return of([]);
      }

    }else{
      return of([]);
    }
  }
  onChangePatient(patient){
    
    if(!this.isMultiple){
      if(patient){ 
        if(patient.pid && patient.name){
          this.selectPatient(patient);
        }
        else{
          this.selectPatient({pid :this.parentForm.get(this.controlID).value,name : patient });
        }
      }else{
        this.selectPatient('');
      }
    }else{
      let patientsArr : Array<any> = patient;
      this.selectPatient(patientsArr);
    }
    
    this.patientLookup$.next(null);
  }
  onClear(){
    if(this.parentForm.controls[this.controlName].status!="DISABLED"){
      if(this.parentForm.controls[this.controlName]){
        this.parentForm.controls[this.controlName].reset();
      }
    }
  }
  /*************************************************/
  selectPatientAlertValue(){
    this.patientAlertValueSelected.emit(this.patientAlert);
  }
  getFormattedName(evt){
    if(evt){
      if(this.isComponentName=='charge' && evt.full_name){
        const  fullNameParts = evt.full_name.split("-");
        return fullNameParts.length > 1 ? fullNameParts[1] : (evt.full_name?evt.full_name:evt.name);
      }else{
        return evt.full_name?evt.full_name:evt.name;
      }
    }else{
      return '';
    }
  }
}

