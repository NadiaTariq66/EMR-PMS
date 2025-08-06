
import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';
import { delay, mergeMap, map } from 'rxjs/operators';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-fee-schedule-listing',
  templateUrl: './fee-schedule-listing.component.html',
  styleUrls: ['./fee-schedule-listing.component.css']
})
export class FeeScheduleListingComponent implements OnInit,OnDestroy {
  current_practice_id = localStorage.getItem('current_practice_id');
  urlSubscription;
  isDental:boolean=false;
  @Input('IsViewOnly') IsViewOnly = false;
  feeScheduleID;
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
    limit:this.pagination.limit,
  };
  searchType : string = 'all'
  feeScheduleList = [];
  selectedIndex = -1;
  keywordPagination = false;
  feeScheduleSearchField = '';
  searchForm:any;

  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_FEE_SCHEDULE_LISTING_URL,
    fields: [
      {label:'Name',name:'name',value:'',type:'text'},
      {
        type:'combo',
        name:'dates',
        label:'Dates',
   fields:{
          from_date:{name:'effective_start_date',label:'Effective Start Date', type:'datepicker'},
          to_date:{name:'effective_end_date',label:'Effective End Date', type:'datepicker',disabled : true}
        }
      },
      // {
      //   label:'Effective Start Date',
      //   name:'effective_start_date',
      //   value:null,
      //   type:'datepicker',
      // },
      // {
      //   label:'Effective End Date',
      //   name:'effective_end_date',
      //   value:null,
      //   type:'datepicker',
      // },
    
   { 
      label:'Plan',
      name:'plan_id',
      value:'',
      type:'lookup',
      options: [],
      lookupUrl:'INSURANCE_LOOKUP_URL',
      params:{
      response:'detailed',
      self_pay_required: true,
      ipms:true,
      plan_type:'all'
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        displayMoreTag : true,
        chooseAll : true,
        clearSearchOnAdd : true,
        sortByAdd : true
      }
    },
    { 
      label:'Location',
      name:'location_id',
      value:'',
      type:'lookup',
      options: [],
      lookupUrl:'LOCATION_LISTING_URL',
      params:{
        response : 'detailed',
        all : true,
        ...(this.current_practice_id === '165' ? { active: 1 } : {})
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        displayMoreTag : true,
        chooseAll : true,
        clearSearchOnAdd : true,
        sortByAdd : true
      }
    },
    {
      type:'lookup',
      name:'rendering_provider_id',
      label:'Provider',
      options: [],
      lookupUrl:'GET_PROVIDERS_LISTING_URL',
      api : {
        multiple : true,
        closeOnSelect : false,
        displayMoreTag : true,
        chooseAll : true,
        clearSearchOnAdd : true,
        sortByAdd : true
      }
    },
    {
      type:'select',
      name:'is_tier',
      label:'Type',
      value:'',
      options:[
        {label:'All',value:null},
        {label:'Tier',value:'true'},
        {label:'Standard',value:'false'}
      ]
    },
    {
      type:'select',
      name:'is_active',
      label:'Status',
      value:'',
      options:[
        {label:'All',value:null},
        {label:'Active',value:'true'},
        {label:'Inactive',value:'false'}
      ]
    },
    

  ]};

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
  listSetting : any = {};
  listSettingFlag : boolean = false;
  defaultOptions : any = {};
  defaultSearch = false;
  constructor(
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private modalService : NgbModal,
    private shareData : ShareDataService
  ) { }

  ngOnInit() {
  }

  
  ngAfterViewInit()
  {
    this.urlSubscription = this.route.data.pipe(delay(100)).subscribe(p=>{ 
      if(p['action'] == "isDental") {
        this.isDental = true;        
        this.searchOptions.url = this.searchOptions.url + "?is_dental="+1;
      }
      else {
        this.searchOptions.url = this.searchOptions.url + "?is_dental=0";

      }
     
      this.initListSettings();
  
    });
  }

  initListSettings(){
    this.listSetting = this.shareData.getLocalData('fs-list-setting')?this.shareData.getLocalData('fs-list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.feeScheduleSearchField = this.listSetting['keyword'];
      this.searchkeywordFeeSchedule(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchFeeSchedule(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(id=null){
    this.listSettingFlag = true;
    this.listSetting.id = id ? id : this.listSetting.id;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.feeScheduleSearchField;
    }else{
      delete this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('fs-list-setting',this.listSetting);
  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('fs-list-setting');
      this.listSettingFlag = false;
    }
    if(this.urlSubscription){
      this.urlSubscription.unsubscribe();
    }
  }
  searchFeeSchedule(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
      }
    }
    if(this.isDental){
      paramObj.params['is_dental'] = 1;
    }else{
      paramObj.params['is_dental'] = 0;
    }
   
    this.settingService.getFeeScheduleListing(paramObj).subscribe(res=>{
    var response = res['response'];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.feeScheduleList = response.data;
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
    this.toasterService.error(err.message);
    });
   
  }
  addFeeSchedule(is_tier){
    if(this.isDental) {
      if(is_tier)
          this.router.navigate(['setting/payment-setup/add-fee-schedule'], { queryParams: { isDental: this.isDental,isTier:is_tier } });
      else
          this.router.navigate(['setting/payment-setup/add-fee-schedule'], { queryParams: { isDental: this.isDental } });
    }
    else {
      if(is_tier)
         this.router.navigate(['setting/payment-setup/add-fee-schedule'],{ queryParams: { isTier:is_tier } });
      else
         this.router.navigate(['setting/payment-setup/add-fee-schedule']);        
    }
  }
  
  changeFeeScheduleStatus(feeSchedule){
    var paramObj = {params : {}}
    if(feeSchedule.is_active==true){
      paramObj.params['is_active'] = "false"
    }else{
      paramObj.params['is_active'] = "true"

    }
    paramObj.params['id'] = feeSchedule.id
    this.settingService.updateFeeScheduleStatus(paramObj).subscribe(res=>{
    var response = res['response'];

      if(response.code==0){
        this.toasterService.success(response.msg);
        this.searchFeeSchedule(this.pagination.currentPage);

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  searchkeywordFeeSchedule(currPage = 1){
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage

    var paramObj = {
      params : {
        page : this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        keyword : this.feeScheduleSearchField,
      }
    }
    if(this.isDental){
      paramObj.params['is_dental'] = 1;
    }else{
      paramObj.params['is_dental'] = 0;
    }
    this.settingService.getFeeScheduleListingByKeyword(paramObj).subscribe(res=>{
      var response = res['response'];
      

      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.feeScheduleList = response.data;

        }
      }
    },err=>{
      this.toasterService.error(err.message);
    });

  }
  checkKeywordSearch(event){
    if(this.feeScheduleSearchField=="" && event.key!="Enter"){
      this.searchkeywordFeeSchedule();
    }
  }
  clearKeywordSearch(){
    this.feeScheduleSearchField="";
    this.searchkeywordFeeSchedule();
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
  
   
   
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchFeeSchedule();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1

        }
        
        
        this.pagination.collectionSize = res['meta']['total']
        this.feeScheduleList = res.data;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }else if(res.code == -1){
        this.feeScheduleList = [];
        this.toasterService.error(res.msg);
      }
    }    
  }
  loadFeeScheduleListing(pageNo){
    //this.currentPage = pageNo;
    if(this.searchType=='all'){
      this.searchFeeSchedule(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchFeeSchedule(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
  deleteFeeSchedule(id , popupRef){

    var paramObj = {params:{id : id}};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=> {
      if(res=='delete'){

        this.settingService.removeFeeSchedule(paramObj).subscribe(res=>{
        var response = res['response'];

          if(response.code==0){
            this.toasterService.success(response.msg);
            this.searchFeeSchedule(this.pagination.currentPage);
          }else{
            this.toasterService.error(response.msg);
            
          }
        },err=>{
          this.toasterService.error(err.message);


      });
      }
    });
    
  }
  editFeeSchedule(fs){
    this.setListSettings(fs.id);
    if(fs['is_tier'])
        this.router.navigate(['/setting/payment-setup/edit-fee-schedule'], { queryParams: { id: fs.id,isTier:true } });
    else
        this.router.navigate(['/setting/payment-setup/edit-fee-schedule'], { queryParams: { id: fs.id } });

  }
  viewFeeSchedule(fs){
    this.setListSettings();
    if(fs['is_tier'])
        this.router.navigate(['/billing/view-fee-schedule'], { queryParams: { id: fs.id,isTier:true } });
    else
        this.router.navigate(['/billing/view-fee-schedule'], { queryParams: { id: fs.id } });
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
      responseType:'blob'
    }
     
    paramObj.params['isformatedResponse'] = true;
    paramObj.params['is_excel'] = 1;
    if(this.feeScheduleSearchField){
        paramObj.params['keyword'] = this.feeScheduleSearchField;  
      }
    if(this.isDental){
      paramObj.params['is_dental'] = 1;
    }else{
      paramObj.params['is_dental'] = 0;
    }
    this.shareData.showHideLoader('show');
    this.settingService.getFeeScheduleListing(paramObj,this.feeScheduleSearchField?true:false).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      if(res['response']){
          this.toasterService.error(res['response']['msg']);
          return;
      }
      this.shareData.downloadFile(res,'Ledger Accounts');
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  viewFeeScheduleDetail(popupRef,feeSchedule) {
    this.feeScheduleID = feeSchedule.id;
    this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
  }
}

