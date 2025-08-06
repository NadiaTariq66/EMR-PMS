import { Component, OnInit, ComponentFactoryResolver, ViewContainerRef, Input, Output, EventEmitter } from '@angular/core';
import { api_params, ShareDataService, AdvanceSearchTemplateService } from 'src/app/shared';
import { pagination_setting } from 'src/environments/environment';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BillingService } from '../../billing.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-payment-batch-listing',
  templateUrl: './payment-batch-listing.component.html',
  styleUrls: ['./payment-batch-listing.component.css']
})
export class PaymentBatchListingComponent implements OnInit {

  @Input('view') view = 'template';
  @Input('activeID') selectedIndex:number = -1;
  @Input('payment_type_id') payment_type_id:string = '';
  @Output('selectedItem') selectedItem:any = new EventEmitter();
  popupSettings :any = {};
  pagination:any = {
    page:1,
    limit:50,
    maxSize:pagination_setting.maxSize,
    rotate : pagination_setting.rotate,
    ellipses : pagination_setting.ellipses,
    boundaryLinks : pagination_setting.boundaryLinks,

    currentPage:1,
    collectionSize:0
  }
  advancedSearchParams:any = {
    page:this.pagination.page,
    limit:this.pagination.limit,
    response :'detailed'
  };
  path: string[] = [];
  order : Array<any> =[]; //Asc on first click
  setting_storage_key = "payment-batch-list-setting";
  templateSubscription;
  listSetting : any = {};
  listSettingFlag : boolean = false;
  batchList = [];
  batchSearchField="";
  defaultSearch = false;
  defaultOptions : any = {};
  searchForm:any;
  searchType : string = 'all';
  currentPracticeID;
  isPaginationCounterEnabled:boolean=false;
  searchOptions:any = {
    clearForm:0,
    url:api_params.SEARCH_PAYMENT_BATCH,
    fields: [
      { label:'Batch Number',name:'payment_batch_number',value:'',type:'text' },
      { label:'Insurance Plan',name:'plan_name',value: '',type: 'text'},
      { label:'Check Number',name:'check_number',value:'',type:'text' },
      { label:'Check Amount',name:'check_amount',value:'',type:'text' },
      {
        type:'combo',
        name:'dates',
        label:'Check Date',
        fields:{
          from_date:{name:'check_date_from',label:'Check Date From', type:'datepicker'},
          to_date:{name:'check_date_to',label:'Check Date To', type:'datepicker',disabled : true}
        }
      },
      {
        type:'lookup',
        name:'payment_type_id',
        label:'Payment Type',
        placeholder:"Choose Payment Type",
        options: [],
        model:'',
        lookupUrl:'GET_UTILITIES_PAYMENT_METHOD',
        api : {
          excluded_items : '1,5,6,7,8,9',
          closeOnSelect : true,
        },
        params:{
          cache : true
        }
      },
      {
        label:'Card Number (Last 4)',
        name:'card_number',
        value:null,
        type:'text',
      },
      { 
        label:'Posted User',
        name:'posted_user',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true,
          include_items : [
            {name:'Dr. Ethizo System',id:'7089',option_id:'7089'},
          ]
        }       
      },
      {
        type:'combo',
        name:'dates',
        label:'Posted Date',
        fields:{
          from_date:{name:'posted_date_from',label:'Posted Date From', type:'datepicker'},
          to_date:{name:'posted_date_to',label:'Posted Date To', type:'datepicker',disabled : true}
        }
      },
      {
        type:'combo',
        name:'balance',
        label:'Unposted Amount',
        allow_negative:true,
        fields:{
          min_balance:{name:'unposted_amount_from',label:'Min. Unposted Amount', type:'balance'},
          max_balance:{name:'unposted_amount_to',label:'Max. Unposted Amount', type:'balance',disabled : true}
        }
      },

      {
        type:'combo',
        name:'dates',
        label:'Deposit Date',
        fields:{
          from_date:{name:'deposit_date_from',label:'Deposit Date From', type:'datepicker'},
          to_date:{name:'deposit_date_to',label:'Deposit Date To', type:'datepicker',disabled : true}
        }
      },
      {
        type:'lookup',
        name:'deposit_method',
        bindLabel : 'title',
        model : 'option_id',
        label:'Deposit Method',
        options: [],
        lookupUrl:'GET_UTILITIES_BATCH_DEPOSIT_METHOD'
      },
      {
        type:'checkbox',
        name:'is_manual',
        label:'Manual',
        value:false,
      } 
  ]};

  current_tab='';//complete
  constructor(
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private shareData : ShareDataService,
    private billingService : BillingService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService
  ) { }

  ngOnInit() {
    this.isPaginationCounterEnabled=this.shareData.isPaginationCounterEnabled();
    this.currentPracticeID=localStorage.getItem('current_practice_id');
    this.initListSettings();
    this.setTemplateRefs();

    if(this.current_tab == 'complete'){
      this.advancedSearchParams['is_completed'] = 1;
    }else if(this.current_tab == 'inComplete'){
      this.advancedSearchParams['is_completed'] = 0;
    }
  }

  initListSettings(){
    this.listSetting = this.shareData.getLocalData(this.setting_storage_key)?this.shareData.getLocalData(this.setting_storage_key) : {};
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : '';
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.searchType = 'keyword';
      this.batchSearchField = this.listSetting['keyword'];
      this.searchPaymentBatchesByKeyword(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      if(this.view == 'popup' && this.payment_type_id){
        this.searchOptions.fields.filter(x=>x.name=="payment_type_id")[0].disabled = true;
        this.defaultOptions['payment_type_id'] = this.payment_type_id;
        this.advancedSearchParams['payment_type_id'] = this.payment_type_id;
        if(this.payment_type_id == '2' || this.payment_type_id == '3'){
          this.searchOptions.fields = this.searchOptions.fields.filter(x => x.name!="card_number");
        }else if(this.payment_type_id == '4'){
          this.searchOptions.fields = this.searchOptions.fields.filter(x => x.name!="check_number" && x.label!="Check Date");
          this.searchOptions.fields.filter(x=>x.name=="check_amount")[0].label = 'Amount';
        }
        setTimeout(() => {
            this.defaultSearch = true;
        },800);
      }else{
        this.searchPaymentBatches(page);
      }
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }

  setTemplateRefs(){

    this.templateSubscription = this.advanceTemplateService.getSearchOptionsTemplates(
      this.searchOptions,
      this.resolver,
      this.containerRef)
      .subscribe(res=>{
        // this.searchOptions = 
        // console.log('res --',res);
      });
  }

  searchPaymentBatches(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        response : 'detailed',
        attachment : true
      }
    }

    if(this.current_tab == 'complete'){
      paramObj.params['is_completed'] = 1;
    }else if(this.current_tab == 'inComplete'){
      paramObj.params['is_completed'] = 0;
    }

    if(this.view == 'popup' && this.payment_type_id){
      paramObj.params['payment_type_id'] = this.payment_type_id;
    }
    
    this.billingService.SearchPaymentBatch(paramObj).subscribe(res=>{
    var response = res['response'];
     this.batchList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total'];
        if(response.data){
          this.batchList = response.data;
          this.batchList.forEach(element => {
            element['check_amount'] = element['check_amount'] ? parseFloat(element['check_amount']).toFixed(2) : 0.00 ;
            element['batch_paid_amount'] = element['batch_paid_amount'] ? parseFloat(element['batch_paid_amount']).toFixed(2) : 0.00 ;
            element['check_paid_amount'] = element['check_paid_amount'] ? parseFloat(element['check_paid_amount']).toFixed(2) : 0.00 ;
            element['check_unpaid_amount'] = element['check_unpaid_amount'] ? parseFloat(element['check_unpaid_amount']).toFixed(2) : 0.00 ;
          });
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
    this.toasterService.error(err.message);
    });
   
  }

  searchPaymentBatchesByKeyword(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        response : 'detailed',
        attachment : true,
        keyword : this.batchSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.batchSearchField)) : '',
      }
    }

    if(this.current_tab == 'complete'){
      paramObj.params['is_completed'] = 1;
    }else if(this.current_tab == 'inComplete'){
      paramObj.params['is_completed'] = 0;
    }

    if(this.view == 'popup' && this.payment_type_id){
      paramObj.params['payment_type_id'] = this.payment_type_id;
    }
    
    this.billingService.SearchPaymentBatchByKeyword(paramObj).subscribe(res=>{
    var response = res['response'];
     this.batchList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total'];
        if(response.data){
          this.batchList = response.data;
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
    this.toasterService.error(err.message);
    });
   
  }

  addEditOpenScreen(action,popupRef,item){
    if(this.view == 'template'){
      if(action == 'edit'){
        this.setListSettings();
        this.router.navigate(['/billing/edit-payment-batch'], { queryParams: { id: item.id } });
      }else{
        this.router.navigate(['billing/add-payment-batch']);
      }
    }else{
      if(action == 'edit'){
        this.popupSettings.id = item.id;
        this.popupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      }else{
        this.popupSettings.id = null;
        this.popupSettings.modal = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      }
    }
  }

  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.batchSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    // console.log('pag:',this.advancedSearchParams);
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData(this.setting_storage_key,this.listSetting);
  }

  deletePaymentBatch(id , popupRef){

    var paramObj = {id : id};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){

        this.billingService.removePaymentBatch(paramObj).subscribe(res=>{
        var response = res['response'];

          if(response.code==0){
            this.toasterService.success(response.msg);
            this.batchList.splice(this.batchList.findIndex(p=>p.id == id) ,1);
          }else{
            this.toasterService.error(response.msg);
            
          }
        },err=>{
          this.toasterService.error(err.message);
        });
      }
    });

  }

  getFormObject(formData){
    this.searchForm = formData;
  }

  searchkeyword(){
    this.searchType= "keyword";
    this.searchPaymentBatchesByKeyword();
  }

  checkKeywordSearch(event){
    if(this.batchSearchField=="" && event.key!="Enter"){
      this.searchPaymentBatchesByKeyword();
    }
  }
  clearKeywordSearch(){
    this.batchSearchField="";
    this.searchPaymentBatchesByKeyword();
  }

  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchPaymentBatches();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1

        }
        
        
        this.pagination.collectionSize = res['meta']['total']
        this.batchList = res.data;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }else if(res.code == -1){
        this.batchList = [];
        this.toasterService.error(res.msg);
      }
    }    
  }

  loadBatchListing(pageNo){
    if(this.searchType=='all'){
      this.searchPaymentBatches(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchPaymentBatchesByKeyword(pageNo);
    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }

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

  ngOnDestroy(){
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData(this.setting_storage_key);
    }
  }

  selectItem(item){
    if(this.view == 'popup'){
      this.selectedItem.emit({id:item.id , check_number : item.check_number,obj:item});
    }
  }

  batchUpdated(event){
      if(event && event.data){
        this.initListSettings();
        this.popupSettings.modal.close();
      }
  }

  /************************
    EXPORT EXCEL
   **********************/
    btnQuickLinksStatus : boolean = false;
    advanceSearchFilters = {};

    getAdvanceSearchFormValue(val){
    let formValue = Object.assign({},val);
    delete formValue['page'];
    delete formValue['limit'];
    this.advanceSearchFilters = formValue;
    this.shareData.convertMultiselectedLookupIntoCSVAdvanceSearch(this.searchOptions['fields'], this.advanceSearchFilters);
    this.advanceSearchFilters = this.shareData.filterNullValuesOfAdvanceSearch((this.advanceSearchFilters));
    }
    
    exportAsCSV(){
      
      let paramObj = {
        params : Object.assign({},this.advanceSearchFilters),
        responseType:'blob',
      }
      paramObj.params['respone'] = "detailed"
      paramObj.params['isformatedResponse'] = true;
      if(this.searchType=='keyword'){
        paramObj.params['keyword'] = this.batchSearchField;
      }

      if(this.current_tab == 'complete'){
        paramObj.params['is_completed'] = 1;
      }else if(this.current_tab == 'inComplete'){
        paramObj.params['is_completed'] = 0;
      }

      this.billingService.exportPaymentBatchExcel(paramObj).subscribe(res=>{
        if(res['response']){
            this.toasterService.error(res['response']['msg']);
            return;
        }
        this.shareData.downloadFile(res,'Payment Batches');
      },err=>{
        this.toasterService.error(err.message);
      });
  
      
  }

  openTab(screen)
  {
    this.current_tab = screen;
    if(this.current_tab == 'complete'){
      this.advancedSearchParams['is_completed'] = 1;
    }else if(this.current_tab == 'inComplete'){
      this.advancedSearchParams['is_completed'] = 0;
    }
    this.searchPaymentBatches();
  }

  obAttachedBatchID = '';
  viewEOBAttachments(popupRef,claimID){
    this.obAttachedBatchID = claimID;
    this.modalService.open(popupRef,{size:'lg'});
  }
  manualPageLimit(evt){
    let page_limit = evt;
    if(page_limit){
      page_limit = parseInt(page_limit);
    }else{
      page_limit = 30;
    }
    this.advancedSearchParams.limit = page_limit,
    this.pagination.limit = page_limit;
    if(this.searchType != 'advanced'){
      this.searchPaymentBatches(this.pagination.page);
    }else{
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    } 
  }

}
