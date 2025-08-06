import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';
import { BillingService } from 'src/app/Billing/billing.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-patient-statement-batch-listing',
  templateUrl: './patient-statement-batch-listing.component.html',
  styleUrls: ['./patient-statement-batch-listing.component.css']
})
export class PatientStatementBatchListingComponent implements OnInit {
  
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
  statementBatchList = [];
  keywordPagination = false;
  statementBatchSearchField = '';
  searchForm:any;
  popupSettings :any = {};
  selectedIndex;
   public scrollConfig: PerfectScrollbarConfigInterface = {}
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_PATIENT_STATEMENT_BATCH_URL,
    fields: [
    {label:'No of Patient',name:'no_of_patients',value:'',type:'text'},
    {label:'Batch Number',name:'statement_batch_number',value:'',type:'text'},
    {label:'Bill Amount',name:'bill_amount',value:'',type:'text'},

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

  constructor(
    private billingService : BillingService,
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private shareData : ShareDataService
  ) { }

  ngOnInit() {
    this.initListSettings();
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('Statement-Batch-list-setting')?this.shareData.getLocalData('Statement-Batch-list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.statementBatchSearchField = this.listSetting['keyword'];
      this.SearchPatientStatement(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.SearchPatientStatement(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.statementBatchSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('Statement-Batch-list-setting',this.listSetting);
  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('Statement-Batch-list-setting');
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('Statement-Batch-list-setting');
      this.listSettingFlag = false;
    }
  }
  SearchPatientStatement(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        is_completed:'1'
       // cache: this.cache.drugs
      }
    }
    if(this.statementBatchSearchField){
      paramObj.params['keyword']=this.statementBatchSearchField;
    }
    this.shareData.showHideLoader('show');
    this.billingService.searchPatientStatementBatchList(paramObj).subscribe(res=>{
    var response = res['response'];
    var meta = res['meta'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        this.pagination.collectionSize = meta['totalRecords']
        if(response.data){
          this.statementBatchList = response.data;

        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }


  deleteStatementBatch(id , popupRef){

    // var paramObj = {params:{id : id}};
    // this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
    //   if(res=='delete'){
    //     this.shareData.showHideLoader('show');

    //     this.settingService.removeDrugs(paramObj).subscribe(res=>{
    //     var response = res['response'];
    //     this.shareData.showHideLoader('hide');

    //       if(response.code==0){
    //         this.toasterService.success(response.msg);
    //         this.SearchPatientStatement(this.pagination.currentPage);
    //       }else{
    //         this.toasterService.error(response.msg);
            
    //       }
    //     },err=>{
    //       this.shareData.showHideLoader('hide');
    //       this.toasterService.error(err.message);


    //     });
    //   }
    // });
    
  }
  checkKeywordSearch(event){
    if(this.statementBatchSearchField=="" && event.key!="Enter"){
      this.SearchPatientStatement();
    }
  }
  clearKeywordSearch(){
    this.statementBatchSearchField="";
    this.SearchPatientStatement();
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.SearchPatientStatement();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1;
        }
        
        this.pagination.collectionSize = res['meta']['total'];
        

        this.statementBatchList = res.data;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  batchDetailList = [];
  batchModelRef;
  openPatientStatementBatches(drugs,popupRef){
    this.batchDetailList = [];
    if(drugs.id){
      let paramObj = {
        params : {
          id : drugs.id
        }
      }
      this.shareData.showHideLoader('show');
      this.billingService.searchPatientStatementBatchDetail(paramObj).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code == 0){
          if(response.data){
            this.batchDetailList = response.data;
          }
        }else{
          this.toasterService.error(response.msg);
        }
        this.batchModelRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }else{
      this.toasterService.error('Select any patient first.');
    }
  }
  loadStatementBatchListing(pageNo){
    //this.currentPage = pageNo;
    if(this.searchType=='all'){
      this.SearchPatientStatement(pageNo);
    }else if(this.searchType=='keyword'){
      this.SearchPatientStatement(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }

}
