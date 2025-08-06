import { Component, OnInit, Input, Output, EventEmitter, OnChanges, AfterViewInit, ViewChild, TemplateRef } from '@angular/core';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import {NgbModal, ModalDismissReasons, NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {Observable, of, Subject} from 'rxjs';
import {catchError, debounceTime, distinctUntilChanged, map, tap, switchMap} from 'rxjs/operators';
import { CommonSearchService, SettingService } from '../../../../shared';
import { NgSelectComponent } from '@ng-select/ng-select';
import { ProviderGroupListPopupClickEvt } from 'src/app/shared/models/ProviderGroup/ProviderGroupListPopupClickEvt.model';
import { ProviderGroupPopupSettings } from 'src/app/shared/models/ProviderGroup/ProviderGroupPopupSettings.model';


@Component({
  selector: 'app-provider-group-search',
  templateUrl: './provider-group-search.component.html',
  styleUrls: ['./provider-group-search.component.css']
})
export class ProviderGroupSearchComponent implements OnInit,OnChanges {
  @Input('form')              parentForm:FormGroup;
  @Input('name')              controlName : string;
  @Input('id')                controlID:string;
  @Input('providerGroupType') providerGroupType;
  @Input('formSubmitted')     formSubmitted;
  @Input('validationLabel')   validationLabel = '';
  @Input('isMultiple')        isMultiple:boolean = false;
  @Input('fieldRequired')     fieldRequired:boolean = false;
  @Input('cssClass')          cssClass:string = '';
  @Input('helpingVerb')       helpingVerb:string = 'is';
  @Input('showLabel')        showLabel:boolean = true;
  @Input('isFilterProviderGroup') isFilterProviderGroup : boolean = false;
  @Input('billing_provider_group_ids')    billing_provider_group_ids = [];
  @Output('selectedProviderGroup') selectedProviderGroup:any = new EventEmitter();



  searchFailed = false;
  providersGroupList:any = [];
  activeModal:NgbActiveModal;
  showInputLoader : boolean = false;
  providerGroupPopupSettings = new ProviderGroupPopupSettings()
  @ViewChild('addproviderGroupPopupRef') private addproviderGroupPopupRef: TemplateRef<any>;;
  // activeID = '';
  formMode = '';
  constructor(
    public  fb : FormBuilder, 
    private modalService: NgbModal,
    private settingService: SettingService
  ) { }
  ngOnChanges(changes){
    if(changes){
      // Object.keys(changes).forEach((val)=>{
      //   this[val] = changes[val].currentValue;
      // });
      // if(changes && changes.parentForm){
      //   if(changes.parentForm.currentValue){
      //     if(changes.inputControl){
      //       let ctrlVal = changes.parentForm.currentValue.controls[changes.inputControl.currentValue].value
      //       if(ctrlVal==''){
      //         changes.parentForm.currentValue.controls[changes.inputControl.currentValue].setValue(null);
      //       }
      //     }
      //   }
      // }
    }
  }
  ngOnInit() {
    this.loadProviderGroupSearch();
  }
  openListPopup(popupRef) {
    if(this.parentForm.controls[this.controlName].status!='DISABLED'){
      this.activeModal = this.modalService.open(popupRef, { size: 'lg' });
    }
  }
  onFocusOutInput(selectRef : NgSelectComponent){
    let control:any = this.parentForm.get(this.controlName);
    if(control.value){
      if(
        (typeof control.value == 'string' || 
        typeof control.value == 'undefined') &&
        control.dirty
      ){
        control.reset();
        this.providerLoading = false;
        this.selectedProviderGroup.emit({val : '', list : []});
      }
    }else{
      control.reset();
      this.providerLoading = false;
      this.selectedProviderGroup.emit({val : '', list : []});
    }
    this.providerGroupLookup$.next(null);
    selectRef.filterValue = null;
  }
  /************************************************
                  Provider Search 
   ************************************************/
  providerGroups$: Observable<any[]>;
  providerGroupLookup$ = new Subject<string>();
  providerLoading = false;
  private loadProviderGroupSearch() {
    this.providerGroups$ =  this.providerGroupLookup$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      switchMap(
        term=>this.getProviderList(term)
      )
     ) 
  }
  getProviderList(key){
    if(key){
      if(key.length>=3){
        this.providerLoading = true
        let queryParams:any = {
          keyword:key,
          provider_group_type : this.providerGroupType,
          displayLoader:false,
        }
        if(this.isFilterProviderGroup ){
          if(this.billing_provider_group_ids && this.billing_provider_group_ids.length > 0){
            queryParams['provider_group_id'] = this.billing_provider_group_ids.join();
          }else{
            this.providerLoading = false;
            return of([]);;
          }
        }        
        var result = this.settingService.searchProviderGroupLookup(queryParams);
       
        return result.pipe(
          tap((res) => {
            this.searchFailed = false;
            this.providerLoading = false;
            return res;
          }),
          catchError(() => {
            this.searchFailed = true;
            this.providerLoading = false;
            return of([]);
          }));
      }else{
        return of([]);
      }

    }else{
      return of([]);
    }
  }
  onChangeProviderGroup(evt){
    let id;
    if(evt && evt.id){
      id = evt.id;
    }else{
      id = '';
    }
    if(this.parentForm.get(this.controlID)){ 
      if(this.isMultiple == true){
        let idsArr : Array<any> = [];
        for(let i=0;i<evt.length;i++){
          if(evt[i]){
            idsArr.push(evt[i].id);
          }
        }
        if(idsArr.length>0){
          id = idsArr.toString();
        }
        this.parentForm.get(this.controlID).setValue(id);
      }else{
        this.parentForm.get(this.controlID).setValue(id);
        this.selectedProviderGroup.emit({id:id});
      }
    }
    // this.selectedProvider.emit({field:this.inputControl,id:id,form :this.parentForm});
    this.providerGroupLookup$.next(null);
    this.selectedProviderGroup.emit({val : id, list : [id]});
  }
  onClear(){
    this.parentForm.get(this.controlName).reset();
    if(this.parentForm.get(this.controlID)){
      this.parentForm.get(this.controlID).reset('');
    }
    this.selectedProviderGroup.emit({val : "", list : []});
  }
  /*************************************************/

  clickEventEmit(evt : ProviderGroupListPopupClickEvt){
    if(evt.event == 'add' || evt.event == 'edit'){
      this.providerGroupPopupSettings.modalAdd = this.modalService.open(this.addproviderGroupPopupRef, { size: 'lg' });
      this.providerGroupPopupSettings.view = 'popup';
      this.providerGroupPopupSettings.user = evt.id;
      this.providerGroupPopupSettings.type = evt.provider_type;
      this.formMode = evt.event == 'add'?'Add':'Edit';
    }else if(evt.event == 'select'){
      if(this.activeModal){
        this.activeModal.close();
      }
      if(evt.data && evt.data['is_active']){
        let providerGroupObj = {id : '',name : ''};
        providerGroupObj.id = evt.data['id']?evt.data['id'] : '';
        providerGroupObj.name = evt.data['name']?evt.data['name'] : '';
        if(!this.isMultiple){
          this.parentForm.get(this.controlName).setValue({name : providerGroupObj.name,id : providerGroupObj.id});
          this.parentForm.get(this.controlID).setValue(providerGroupObj.id);
          this.selectedProviderGroup.emit({id : providerGroupObj.id, val : providerGroupObj.id, list : [{name : providerGroupObj.name, id : providerGroupObj.id}]});
        }else{
          let val =this.parentForm.get(this.controlName).value;
          let arr = [];
          if(val){
            arr = val;
          }
          let index = -1;
          if(arr.length>0){
            index = arr.findIndex(function(user){
              return user.id==providerGroupObj.id
            });
            //If Already exist then don't push
            if(index==-1){
              arr.push(providerGroupObj);
            }
          }else{
            arr.push(providerGroupObj);
          }
          if(index == -1){
            if(this.parentForm.get(this.controlID)){
              let val : string = this.parentForm.get(this.controlID).value;
              if(val && val!=''){
                val = val.concat(',' + providerGroupObj.id);
              }else{
                val = providerGroupObj.id;
              }
              this.parentForm.get(this.controlID).setValue(val);
              this.parentForm.get(this.controlName).setValue(arr);
              this.selectedProviderGroup.emit({val : val, list : arr});
            }
          }
        }
      }
    }
  }
  openEditProviderPopup(){
    if(this.parentForm.get(this.controlID) && this.parentForm.get(this.controlID).value && !this.isMultiple){
      this.providerGroupPopupSettings = new ProviderGroupPopupSettings(); 
      this.providerGroupPopupSettings.modalAdd = this.modalService.open(this.addproviderGroupPopupRef, { size: 'lg' });
      this.providerGroupPopupSettings.view = 'popup';
      this.providerGroupPopupSettings.user = this.parentForm.get(this.controlID).value;
      this.providerGroupPopupSettings.type = this.providerGroupType;
      this.formMode = 'Edit';
    }
  }
  refreshList = false;
  providerUpdated(evt){
    if(evt){
      this.refreshList = Object.assign(false,true);
      let fieldObj = this.parentForm.get(this.controlName).value;
      if(fieldObj){
        if(this.isMultiple){
          for(let i=0;i<fieldObj.length;i++){
            if(fieldObj[i].id==evt['id'])
              fieldObj[i]['name'] = evt['updated_name'];
          }
        }else{
          if(fieldObj['id']==evt['id'])
            fieldObj['name'] = evt['updated_name'];
        }
      }
      this.parentForm.get(this.controlName).setValue(fieldObj);
    }
  }
}
