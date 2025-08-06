import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ShareDataService } from 'src/app/shared';
import { environment } from 'src/environments/environment';
import { BillingService } from '../../billing.service';

@Component({
  selector: 'app-add-billing-document',
  templateUrl: './add-billing-document.component.html',
  styleUrls: ['./add-billing-document.component.css']
})
export class AddBillingDocumentComponent implements OnInit {

  constructor(
    private billingService : BillingService,
    private shareData : ShareDataService,
    private toasterService : ToastrService,
    private fb : FormBuilder,
    private router : Router,
    private modalService : NgbModal
  ) { }

  ngOnInit() {
    this.getDocumentCategories();
    if(this.view == 'popup'){
      if(this.document_id){
        this.selectedID = this.document_id;
        this.searchDocument();
      }
    }
  }
  documentCategories : Array<any> = [];
  formSubmitted : boolean = false;
  selectedID = '';
  @Input('billing_charge_id') billing_charge_id = '';
  @Input('claim_id') claim_id = '';
  @Input('plan_id') plan_id = '';
  @Input('view') view = 'template';
  @Input('addDocumentPopupRef') addDocumentPopupRef;
  @Input('document_id') document_id;
  @Input('component') component = '';
   @Input('batch_id') batch_id = '';
  @Output('documentAdded') documentAdded = new EventEmitter();
  getDocumentCategories(){
    this.documentCategories = [];
    let paramObj = {
      params : {
        cache : true,
      }
    }
    this.billingService.getDocumentCategoriesUtility(paramObj).subscribe(res=>{
      let response = res['response'];
      if(response.code == 0){
        this.documentCategories = response.data;
      }else{
        this.toasterService.error(response.msg);
      }


    },err=>{
      this.toasterService.error(err.error.message?err.error.message : err.message);
    });
  }
  documentForm = this.fb.group({
    documents : this.fb.array([
      this.fb.group({
        id : ['',[]],
        billing_charge_id : ['',[]],
        billing_claim_id : ['',[]],
        plan_id : ['',[]],
        batch_id : ['',[]],
        title : ['',[Validators.required]],
        category_id : [null,[Validators.required]],
        description : ['',[]],
        document : ['',[Validators.required]],
        fileSource : ['',[Validators.required]],
        fileName : ['',[]],
        uuid : ['',[]],
        mime_type : ['',[]]
      })
    ])
  });
  private get DocControlsArr(): FormArray {
    return this.documentForm.get('documents') as FormArray;
  };
  addDocControlWraper(){
    let docFg =  this.fb.group({
      id : ['',[]],
      billing_charge_id : ['',[]],
      billing_claim_id : ['',[]],
      plan_id : ['',[]],
      batch_id : ['',[]],
      title : ['',[Validators.required]],
      category_id : [null,[Validators.required]],
      description : ['',[]],
      document : ['',[Validators.required]],
      fileSource : ['',[Validators.required]],
      fileName : ['',[]],
      uuid : ['',[]]
    });
    this.DocControlsArr.push(docFg);
  }
  removeDocControl(index: number = 0) {
    this.DocControlsArr.removeAt(index);
  }
  deleteDocRow(popupRef,idx){
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        let docID = this.DocControlsArr.at(idx).get('id').value;
        if(docID){
          var paramObj = {id : docID};
          this.billingService.deleteBillingDocument(paramObj).subscribe(res=>{
            let response = res['response'];
            if(response.code == 0){
              this.toasterService.success(response.msg);
              if(this.DocControlsArr.length == 1){
                this.DocControlsArr.reset();
                this.DocControlsArr.at(0).get('document').setValidators([Validators.required]);
                this.DocControlsArr.at(0).get('document').updateValueAndValidity();
                this.DocControlsArr.at(0).get('fileSource').setValidators([Validators.required]);
                this.DocControlsArr.at(0).get('fileSource').updateValueAndValidity();
              }else{
                this.removeDocControl(idx);
              }
            }else{
              this.toasterService.error(response.msg);
            }
          },err=>{
            this.toasterService.error(err.error.message?err.error.message : err.message);
          });
        }else{
          if(this.DocControlsArr.length == 1){
            this.DocControlsArr.reset();
          }else{
            this.removeDocControl(idx);
          }
        }
        
      }
    }); 
  }
  createDocumentControls(length){
    for(let i = 1;i<length;i++){
      this.DocControlsArr.push(
        this.fb.group({
          id : ['',[]],
          billing_charge_id : ['',[]],
          billing_claim_id : ['',[]],
          plan_id : ['',[]],
          batch_id : ['',[]],
          title : ['',[Validators.required]],
          category_id : [null,[Validators.required]],
          description : ['',[]],
          document : ['',[]],
          fileSource : ['',[]],
          fileName : ['',[]],
          uuid : ['',[]],
          mime_type : ['',[]]
        })
      );
    }
    this.DocControlsArr.at(0).get('document').clearValidators();
    this.DocControlsArr.at(0).get('document').updateValueAndValidity();
    this.DocControlsArr.at(0).get('fileSource').clearValidators();
    this.DocControlsArr.at(0).get('fileSource').updateValueAndValidity();
  }


  closeDocument(){
    this.router.navigate(['/billing/documents']);    
  }
  saveDocument(){
    this.formSubmitted = true;
    if(this.documentForm.valid){
      let formData = new FormData();
      for(let i=0;i<this.DocControlsArr.length;i++){
        let doc = this.DocControlsArr.at(i);
        formData.append(`data[${i}][id]`, doc.get('id').value);
        formData.append(`data[${i}][billing_charge_id]`, this.billing_charge_id);
        formData.append(`data[${i}][billing_claim_id]`, this.claim_id);
        formData.append(`data[${i}][batch_id]`, doc.get('batch_id').value?doc.get('batch_id').value:this.batch_id);
        formData.append(`data[${i}][plan_id]`, this.plan_id);
        formData.append(`data[${i}][title]`, doc.get('title').value);
        formData.append(`data[${i}][description]`, doc.get('description').value);
        formData.append(`data[${i}][category_id]`, doc.get('category_id').value);
        formData.append(`data[${i}][document]`, doc.get('fileSource').value);
        formData.append(`data[${i}][uuid]`, doc.get('uuid').value);
      }
      this.billingService.saveBillingDocuments(formData).subscribe(res=>{
        let response = res['response'];
        if(response.code == 0){
          this.toasterService.success(response.msg);
          if(this.view == 'template'){
            this.router.navigate(['/billing/documents']);
          }else if(this.view == 'popup'){
            if(this.addDocumentPopupRef){
              this.documentAdded.emit();
              this.addDocumentPopupRef.close();
            }
          }
        }else{
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.error?err.error.message : err.message);
      });
    }
  }
  customSearchFn(term: string, item) {
    term = term.toLowerCase();
    return item.Category.name.toLowerCase().indexOf(term) > -1;
  }
  onDocumentSelected(event,i){
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      let fileSize = file.size / 1000000;
      let filename : string = file.name;
      let filenameArr = filename.split('.');
      let newName = '';
      for(let i=0;i<filenameArr.length-1;i++){
        if(newName){
          newName += '.';
        }
        newName = newName + filenameArr[i];
      }
      if(fileSize>50){
        this.toasterService.error('File size exceeded 50 Mb.');
        this.DocControlsArr.at(i).get('document').setValue('');
        this.DocControlsArr.at(i).get('fileSource').setValue('');
        (<HTMLInputElement>document.getElementById(`file-${i}`)).value = '';
        return;
      }
      this.DocControlsArr.at(i).get('fileSource').setValue(file);
      this.DocControlsArr.at(i).get('title').setValue(newName);
      this.DocControlsArr.at(i).get('fileName').setValue(filename.slice(0,30));
      this.DocControlsArr.at(i).get('uuid').setValue('');
    }
  }
  searchDocument(currPage = 1){
    var paramObj = {
      params : {
      }
    }
   
    paramObj.params['billing_charge_id'] = this.billing_charge_id;
    paramObj.params['claim_id'] = this.claim_id;
    paramObj.params['plan_id'] = this.plan_id;
    paramObj.params['batch_id'] = this.batch_id;
    paramObj.params['id'] = this.document_id;
    this.billingService.searchBillingDocuments(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          let documentList = response.data['documents']?response.data['documents']:response.data;
          this.createDocumentControls(documentList.length);
          for(let i=0;i<documentList.length;i++){
            documentList[i]['fileName'] =  documentList[i]['title'].slice(0,30);
            let str : string = '';
          }
          this.DocControlsArr.patchValue(documentList);
        }
      }
    },err=>{
    this.toasterService.error(err.message);
    });
   
  }
  documentTitle = '';
  viewDocURL = '';
  viewDocument(document,popupRef){
    let uuid = document.get('uuid').value;
    if(!uuid){
      return;
    }
    let mime_type = document.get('mime_type').value;
    this.documentTitle = document.get('title').value;
    this.viewDocURL = '';
    this.viewDocURL = this.shareData.getOrganizationBaseURL() + 'documents/view_by_uuid.json?uuid=' + uuid + '&token=' + localStorage.getItem('access_token') + '&tz=' + new Date().getTimezoneOffset() + "&_t="+ new Date().getTime();
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,  size: 'lg' ,windowClass: 'md-modal-window' });
    if(['text/html','text/xml','text/plain','image/jpeg','image/png','image/gif',
      'image/tiff','image','image/bmp','audio/mpeg','audio/mpeg','audio/wav','audio/mp3',
    'mpeg','ogg','wav','mp3','video/mp4','application/pdf','pdf'].indexOf(mime_type)>=0){

    }else{
      var document_baseUrl = this.viewDocURL;
      document_baseUrl = encodeURIComponent(document_baseUrl);
      this.viewDocURL = 'https://view.officeapps.live.com/op/embed.aspx?src='+document_baseUrl;
    }
  }
  

}


