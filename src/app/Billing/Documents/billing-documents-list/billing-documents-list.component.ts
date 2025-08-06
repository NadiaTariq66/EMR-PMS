import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { api_params, ShareDataService } from 'src/app/shared';
import { environment, pagination_setting } from 'src/environments/environment';
import { BillingService } from '../../billing.service';

@Component({
  selector: 'app-billing-documents-list',
  templateUrl: './billing-documents-list.component.html',
  styleUrls: ['./billing-documents-list.component.css']
})
export class BillingDocumentsListComponent implements OnInit,OnDestroy {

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
  advancedSearchParams:any = {
    page:this.pagination.page,
    limit:this.pagination.limit
  };

  searchType : string = 'all'
  documentList = [];
  selectedIndex = -1;
  keywordPagination = false;
  documentSearchField = '';
  searchForm:any;
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_BILLING_DOCUMENTS,
    fields: [
      {label:'Title',name:'title',value:'',type:'text'},
      {
        type:'lookup',
        name:'category',
        label:'Type',
        options: [],
        lookupUrl:'GET_BILLING_DOCUMENT_CATEGORIES_UTILITY_URL',
      },
      {label:'Description',name:'description',value:'',type:'text'},
      {
        label:'Date',
        name:'created',
        value:null,
        type:'datepicker',
      },
    // {
    //   type:'select',
    //   name:'doc_type',
    //   label:'Document',
    //   value:'all',
    //   options:[
    //     {label:'All Documents',value:'all'},
    //     {label:'Assigned to me',value:'assign_to_me'},
    //     {label:'Deleted Documents',value:'deleted'}
    //   ]
    // }
  ]};

  /*******************************************
        Sorting Implementation
   ******************************************/
  path: string[] = [];
  order : Array<any> =[]; //Asc on first click
  sortTable(prop: string,currOrder) {
    this.order = [];
    if(currOrder){
      this.order[prop] = currOrder;

    }else{
      this.order[prop] = -1;
    }
    this.path = prop.split('.')
    this.order[prop] = this.order[prop] * (-1); // change order
    return false; // do not reload
  }
  /*******************************************/
  listSetting : any = {};
  listSettingFlag : boolean = false;
  defaultOptions : any = {};
  defaultSearch = false;
  @Input('billing_charge_id') billing_charge_id = '';
  @Input('claim_id') claim_id = '';
  @Input('plan_id') plan_id = '';
  @Input('view') view = 'template';
  @Input('component') component = '';
   @Input('batch_id') batch_id = '';
   current_practice_id = localStorage.getItem("current_practice_id");
   user_id = localStorage.getItem("user_id");
  constructor(    
    private billingService : BillingService,
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private shareData : ShareDataService) { }

  ngOnInit() {
    this.initListSettings();
    this.advancedSearchParams['billing_charge_id'] = this.billing_charge_id;
    this.advancedSearchParams['claim_id'] = this.claim_id;
    this.advancedSearchParams['plan_id'] = this.plan_id;
    if(this.component!='claim'){
     this.advancedSearchParams['batch_id'] = this.batch_id;
    }
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('list-setting')?this.shareData.getLocalData('list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.documentSearchField = this.listSetting['keyword'];
      this.searchkeywordDocument(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchDocument(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.documentSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('list-setting',this.listSetting);
  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting');
    }
  }
  searchDocument(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
      }
    }
   
    paramObj.params['billing_charge_id'] = this.billing_charge_id;
    paramObj.params['claim_id'] = this.claim_id;
    paramObj.params['plan_id'] = this.plan_id;
    if(this.component!='claim'){
     paramObj.params['batch_id'] = this.batch_id;
    }
    this.billingService.searchBillingDocuments(paramObj).subscribe(res=>{
      var response = res['response'];
     
      if(response.code==0){
        if(response.data){
          this.documentList = response.data['documents']?response.data['documents']:response.data;
          if(response.data['total_count']){
            this.pagination.collectionSize = response.data['total_count'];
          }

        }
      }
    },err=>{
    this.toasterService.error(err.message);
    });
   
  }


  // ADD MODIFIERS PAGE URL //
  addDocumentPopupRef;
  addDocument(popupRef){
    if(this.view == 'template'){
      this.router.navigate(['/billing/add-document']);
    }else if(this.view == 'popup'){
      this.document_id = '';
      this.addDocumentPopupRef = this.modalService.open(popupRef,{size:'lg'});
    }
  }
  //  REMOVE ACTION 
  deleteDocument(id , popupRef){

    var paramObj = {id : id};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.billingService.deleteBillingDocument(paramObj).subscribe(res=>{
          let response = res['response'];
          if(response.code == 0){
            this.toasterService.success(response.msg);
            this.searchDocument();
          }else{
            this.toasterService.error(response.msg);
          }
        },err=>{
          this.toasterService.error(err.error.message?err.error.message : err.message);
        });
      }
    });
    
  }

  // SEARCH BY KEYWORD //
  searchkeywordDocument(currPage = 1){
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage

    var paramObj = {
      params : {
        page : this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        keyword : this.documentSearchField
      }
    }
    paramObj.params['billing_charge_id'] = this.billing_charge_id;
    paramObj.params['claim_id'] = this.claim_id;
    paramObj.params['plan_id'] = this.plan_id;
    if(this.component!='claim'){
     paramObj.params['batch_id'] = this.batch_id;
    }
    this.billingService.searchBillingDocuments(paramObj).subscribe(res=>{
      var response = res['response'];
      this.documentList = [];
      if(response.code==0){
        if(response.data){
          this.documentList = response.data['documents']?response.data['documents']:response.data;
          if(response.data['total_count']){
            this.pagination.collectionSize = response.data['total_count'];
          }

        }
      }
    },err=>{
      this.toasterService.error(err.message);
    });

  }

  checkKeywordSearch(event){
    if(this.documentSearchField=="" && event.key!="Enter"){
      this.searchkeywordDocument();
    }
  }
  clearKeywordSearch(){
    this.documentSearchField="";
    this.searchkeywordDocument();
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchDocument();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1;
          this.pagination.currentPage = 1;
        }
        if(res.data['total_count']){
          this.pagination.collectionSize = res.data['total_count'];
          //this.pagination.page = res['meta']['page'];
        }
        this.documentList = res.data['documents']?res.data['documents']:res.data;
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  loadDocumentListing(pageNo){
    //this.currentPage = pageNo;
    if(this.searchType=='all'){
      this.searchDocument(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchkeywordDocument(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
  document_id = '';
  editDocument(document,popupRef){
    this.setListSettings();
    if(this.view == 'template'){
      this.router.navigate(['/billing/add-document'], { queryParams: { id: document.id } });
    }else if(this.view == 'popup'){ 
      this.document_id = document.id;
      this.batch_id = document.batch_id?document.batch_id:'';
      this.addDocumentPopupRef = this.modalService.open(popupRef,{size:'lg'});
    }
  }
  documentCategories = [];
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
  documentAdded(){
    this.searchDocument();
  }
  getImageIc(doc){
    if(doc['mime_type']){
      if(['audio/wav', 'audio/mp3'].indexOf(doc.mime_type)>=0){
        return "../../../../assets/images/audioDoc.svg";
      }else if(doc.mime_type.indexOf('sheet')>0){
        return "../../../../assets/images/excelDoc.svg";
      }else if(['image/png', 'image/jpeg', 'image/gif'].indexOf(doc.mime_type)>=0){
        return "../../../../assets/images/imgDoc.svg";
      }else if(doc.mime_type == 'application/pdf'){
        return "../../../../assets/images/pdfDoc.svg";
      }else if(doc.mime_type == 'video/mp4'){
        return "../../../../assets/images/videoDoc.svg";
      }else if(doc.mime_type.indexOf('word')>0){
        return "../../../../assets/images/wordDoc.svg";
      }else if(['audio/wav', 'image/png', 'image/jpeg', 'application/pdf', 'video/mp4', 'image/gif'].indexOf(doc.mime_type)<0 && doc.mime_type.indexOf('word')<0 && doc.mime_type.indexOf('sheet')<0 ){
        return "../../../../assets/images/documentDoc.svg";
      }
    }else{
      return "../../../../assets/images/documentDoc.svg";
    }
  }
  documentTitle = '';
  viewDocURL = '';
  viewDocument(document,popupRef){
    this.documentTitle = document.title;
    this.viewDocURL = '';
    this.viewDocURL = this.shareData.getOrganizationBaseURL() + 'documents/view_by_uuid.json?uuid=' + document.uuid + '&token=' + localStorage.getItem('access_token') + '&tz=' + new Date().getTimezoneOffset() + "&_t="+ new Date().getTime();
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,  size: 'lg' ,windowClass: 'md-modal-window' });
    if(['text/html','text/xml','text/plain','image/jpeg','image/png','image/gif',
      'image/tiff','image','image/bmp','audio/mpeg','audio/mpeg','audio/wav','audio/mp3',
    'mpeg','ogg','wav','mp3','video/mp4','application/pdf','pdf'].indexOf(document.mime_type)>=0){

    }else{
      var document_baseUrl = this.viewDocURL;
      document_baseUrl = encodeURIComponent(document_baseUrl);
      this.viewDocURL = 'https://view.officeapps.live.com/op/embed.aspx?src='+document_baseUrl;
    }
  }
  allowedPracticeAndUser(): boolean {
    const allowedUsers = ['99092', '69822', '96318', '50195'];
    return this.current_practice_id !== '165' || (this.current_practice_id === '165' && allowedUsers.includes(this.user_id));
  }
}

