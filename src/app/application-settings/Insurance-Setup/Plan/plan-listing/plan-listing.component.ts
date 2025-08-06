import { Component, OnInit, Input, Output ,EventEmitter, Testability, OnDestroy} from '@angular/core';
import { SettingService, api_params, ShareDataService } from '../../../../shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';
import { Subscription } from 'rxjs';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-plan-listing',
  templateUrl: './plan-listing.component.html',
  styleUrls: ['./plan-listing.component.css']
})
export class PlanListingComponent implements OnInit,OnDestroy {  
  current_practice_id = localStorage.getItem('current_practice_id');
  user_id = localStorage.getItem('user_id');
  btnQuickLinksStatus : boolean = true; 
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
    all :'true',
    ipms:true,
  };
  searchType : string = 'all'

  //For Pagination
  // page= 1;
  // limit = 3;
  // collectionSize;
  // maxSize = 4;
  // currentPage = 1;
  selectedIndex = -1;
  keywordPagination = false;
  planList =  [];
  planSearchField = '';
  collapsible = [false];
  @Input('view') view:string = 'template';
  @Input('importPopupRef') importPopupRef;
  @Input() screen : string;
  @Input('isFromDentalPlans') isFromDentalPlans:boolean = false;
  @Output('selectedPlan') selectedPlan = new EventEmitter<any>();
  @Output('importPlans') importPlans = new EventEmitter<any>();
  public scrollConfig: PerfectScrollbarConfigInterface = {}
  checkAllFlag : boolean = false;
  headerChecked = [];
  planAddressChecked = [];
  popupSettings:any = {}
  claimIndicatorList = [];
  planCategoryList = [];
  searchForm:any;
  planFormEditState : boolean = false;
  searchOptions:any = {
    clearForm:0,
    url:api_params.FETCH_PLAN_DATA_URL,
    fields: [
    {label:'Plan',name:'name',value:'',type:'text'},
    {label:'Payer Name',name:'payer_name',value:'',type:'text'},
    {label:'Payer ID',name:'payer_id',value:'',type:'text'},
    {
      type:'lookup',
      name:'category',
      label:this.current_practice_id == '165'? 'Financial Class' : 'Category',
      options: [],
      lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
      model : 'id',
      api : {
        excluded_items : this.current_practice_id == '165' || this.current_practice_id == '102'? this.shareData.SMC_Excluded_Plan_Categories() : (this.current_practice_id == '387'? this.shareData.FOUR_CORNERS_Excluded_Plan_Categories(): ''),
      }
    },
    {
      type:'lookup',
      name:'claim_indicator',
      label:'Claim Filing Indicator',
      options: [],
      lookupUrl: 'GET_UTILITIES_CLAIM_INDICATOR_URL',
      model : 'id'
    },
    {
      type:'select',
      name:'active',
      label:'Status',
      value:'',
      options:[
        {label:'All',value:null},
        {label:'Active',value:'true'},
        {label:'Inactive',value:'false'}
      ]
    },
    {
      type:'select',
      name:'is_electronic_claim',
      label:'Electronic Claim',
      value:'',
      options:[
        {label:'All',value:null},
        {label:'Active',value:'true'},
        {label:'Inactive',value:'false'}
      ]
    },
    {
      type:'select',
      name:'is_capitation',
      label:'Capitated',
      value:'',
      options:[
        {label:'All',value:null},
        {label:'Active',value:'true'},
        {label:'Inactive',value:'false'}
      ]
    },
    {
      type:'lookup',
      name:'sub_category',
      label:'Managed Care Plan Type',
      options: [],
      lookupUrl: 'GET_MCR_PLAN_TYPE_URL',
      model : 'option_id'
    },
    {
      type:'select',
      name:'cob_claims',
      label:'Accepts Electronic COB',
      value:'',
      options:[
        {label:'All',value:null},
        {label:'Active',value:'true'},
        {label:'Inactive',value:'false'}
      ]
    },
    // { 
    //   label:'Plan Type',
    //   name:'plan_type',
    //   type:'lookup',
    //   options: [],
    //   lookupUrl:'GET_UTILITIES_PLAN_TYPES_URL',
    // }

  ]};
  listSetting : any = {};
  listSettingFlag : boolean = false;
  defaultOptions : any = {};
  defaultSearch = false;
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
  
  constructor(
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private shareData : ShareDataService
  ) { }
  
  ngOnInit() {
    if(this.screen == 'import-insurance') {
      this.advancedSearchParams['practice_id'] = 0;
      this.advancedSearchParams['limit'] = 100;
    }
    if(this.isFromDentalPlans){
      this.searchOptions.url = this.searchOptions.url + "?plan_type="+2;
    }else {
      this.addPlanTypeSearchFilter();
    }
    this.subscribeFinancialClassStatus();
    
    this.initListSettings();
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('plan-list-settings')?this.shareData.getLocalData('plan-list-settings') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.planSearchField = this.listSetting['keyword'];
      this.searchkeywordPlan(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchPlan(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
    //this.subscribeDentalPracticeStatus();
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.planSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('plan-list-settings',this.listSetting);
  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('plan-list-settings');
      this.listSettingFlag = false;
    }
    if(this.isdentalEnableSubscription){
      this.isdentalEnableSubscription.unsubscribe();
    }
    if(this.financialClassSubscription){
      this.financialClassSubscription.unsubscribe();
    }
  }
  searchPlan(currPage = 1,resetCheckBoxes=true){
    //this.currentPage = currPage;
    this.pagination.page = currPage;
    
    var paramObj = {
      params : {
        role : '1',
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        all : 'true',
        ipms:true,
      }
    }
    if(this.screen == 'import-insurance') {
      paramObj.params['practice_id'] = 0;
      paramObj.params['limit'] = 100;
    }
    if(this.isFromDentalPlans){
      paramObj.params['plan_type'] = '2';
    }
    //this.keywordPagination = false;
    //console.log('Before Searching Plan:',paramObj);
    this.settingService.getPlanListing(paramObj).subscribe(res=>{
    var response = res['response'];
     
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total'];
        this.pagination.limit = response['meta']['limit'];
        if(response.data){
          this.planList = response.data;
          this.formatList();
          if(this.screen == 'import-insurance' && resetCheckBoxes) {
            this.resetCheckBoxes();
          }

        }
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
   
  }
  getFormObject(formData){
    this.searchForm = formData;
    // console.log('FOrm Data:',formData);
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchPlan();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1
        }
        this.pagination.collectionSize = res['meta']['total'];
        this.pagination.limit = res['meta']['limit'];
        this.planList = res.data;
        this.formatList();
        
        //Typeof prop is used to avoid  (pageChange) event called. Because of string in pagecoming from
        //backend response evt called repeatdly as result of infinte loop.
        this.pagination.page = typeof res['meta']['page'] == "string"? parseInt(res['meta']['page']) : res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
        if(this.screen == 'import-insurance') {
          this.resetCheckBoxes();
        }
      }
    }    
  }
  loadPlanListing(pageNo){
    //this.currentPage = pageNo;
    if(this.searchType=='all'){
      this.searchPlan(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchkeywordPlan(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
    // if(this.keywordPagination){
    //   this.searchkeywordPlan(this.currentPage);
    // }else{
    //   this.searchPlan( this.currentPage );
    // }
   
  }
  searchkeywordPlan(currPage = 1,resetCheckBoxes=true){
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage
    //this.keywordPagination = true;
    // this.currentPage = currPage;
    // this.page = currPage;
    
    var paramObj = {
      params : {
        role : '1',
        page : this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        all : 'true',
        keyword : this.planSearchField,
        ipms:true,
      }
    }
    if(this.screen == 'import-insurance') {
      paramObj.params['practice_id'] = 0;
      paramObj.params['limit'] = 100;
    }
    if(this.isFromDentalPlans){
      paramObj.params['plan_type'] = '2';
    }
    this.settingService.getPlanListByKeyword(paramObj,this.screen).subscribe(res=>{
      var response = res['response'];      

      this.planList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total'];
        this.pagination.limit = response['meta']['limit'];
        if(response.data){
          this.planList = response.data;
          this.formatList();
          if(this.screen == 'import-insurance' && resetCheckBoxes) {
            this.resetCheckBoxes();
          }
        }
      }
    },err=>{
      this.toasterService.error(err.message);
    });

  }

  formatList(){

    this.planList.forEach(element => {
      element['type1'] = element.plan_name.split(',').length > 0 ? element.plan_name.split(',')[0] : '';
      element['type2'] = element.plan_name.split(',').length > 1 ? element.plan_name.split(',')[1] : '';
    });
  }

  deletePlan(plan , popupRef){
    var paramObj = {params:{id : plan.id}};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.settingService.removePlan(paramObj).subscribe(res=>{
        var response = res['response'];

          if(response.code==0){
            this.toasterService.success('Plan removed successfully');
            this.searchPlan(this.pagination.currentPage);
          // this.searchkeywordPlan();
          }else{
            this.toasterService.error(response.msg);
            
          }
        },err=>{
          this.toasterService.error(err.message);


        });
      }
    });
    
  }
  changePlanStatus(plan){
    console.log('Plan status:',plan);
    var paramObj = {params : {}}
    if(plan.active==true){
      paramObj.params['active'] = "false"
    }else{
      paramObj.params['active'] = "true"

    }
    paramObj.params['id'] = plan.id
    if(this.screen == 'import-insurance') {
      paramObj.params['practice_id'] = 0;
    }

    this.settingService.updatePlanStatus(paramObj).subscribe(res=>{
      var response = res['response'];

      if(response.code==0){
        this.toasterService.success(response.msg);
        this.searchPlan(this.pagination.currentPage);
        //this.searchkeywordPlan();

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);

    });
    

  }

  addEditPlan(action,popupRef,plan){
    if(this.view == 'template'){
      if(action == 'edit'){
        this.setListSettings();
        if(this.isFromDentalPlans){
          this.router.navigate(['/setting/insurance-setup/edit-plan'], { queryParams: { id: plan.id,isDental: this.isFromDentalPlans } });
        }else{
          this.router.navigate(['/setting/insurance-setup/edit-plan'], { queryParams: { id: plan.id } });
        }
      }else{
        if(this.isFromDentalPlans){
          this.router.navigate(['/setting/insurance-setup/add-plan'], { queryParams: { isDental: this.isFromDentalPlans } });
        }else{
          this.router.navigate(['/setting/insurance-setup/add-plan']);
        }
      }
    }else{
      if(action == 'edit'){
        this.planFormEditState = true;
        this.popupSettings.plan = plan.id;
        this.popupSettings.isFromDentalPlans = this.isFromDentalPlans;
        this.popupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      }else{
        this.planFormEditState = false;
        this.popupSettings.plan = null;
        this.popupSettings.isFromDentalPlans = this.isFromDentalPlans;
        this.popupSettings.modal = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      }
    }
  }
  planAdded(){
    if(this.planFormEditState==true){
      this.popupSettings.modal.close();
      this.searchPlan(this.pagination.currentPage);
    }else{
      this.searchPlan(this.pagination.currentPage);
    }
    
  }
  selectPlan(plan){
    if(this.view == 'popup'){
      this.selectedPlan.emit(plan);
    }
  }
  getPlanFormSettings(){
    this.settingService.getPlanFormSetting({}).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          console.log('Add Plan Form:',response.data);
          var data = response.data;
        
          if(data['claim_indicators']){
            this.claimIndicatorList = data['claim_indicators'];
            

          }
         
          if(data['insurance_plan_categories']){
            this.planCategoryList = data['insurance_plan_categories'];
        

          }
          this.searchOptions.fields.forEach(option => {
            if(option.name=='category'){
              option.options = this.planCategoryList
            }
            if(option.name=='claim_indicator'){
              option.options = this.claimIndicatorList
            }
            
          });
          
        } 
      }
    });

  }
  checkKeywordSearch(event){
    if(this.planSearchField=="" && event.key!="Enter"){
      this.searchkeywordPlan();
    }
  }
  clearKeywordSearch(){
    this.planSearchField="";
    this.searchkeywordPlan();
  }
  checkAll(evt){
      this.btnQuickLinksStatus=!this.btnQuickLinksStatus;
    for(let i=0;i<this.planList.length;i++){
      if(evt && evt.target.checked){
        this.headerChecked[i] = true;
      }else{
        this.headerChecked[i] = false;
      }
      this.checkHeader(evt,i);
    }
    // }else{
      
      
    // }
  }
  checkHeader(evt,index){
    
    if(evt && evt.target.checked){
      if(this.planList[index].hasOwnProperty('Address')) {
        for(let i=0;i<this.planList[index]['Address'].length;i++){
          this.planAddressChecked[index][i] = true;
        }
      }
      if(this.planList[index]['Address'].length > 1) {
        this.collapsible[index] = true;
      }
      this.checkBtnQuickLinksStatus();
  }
  else{
    if(this.planList[index].hasOwnProperty('Address')) {
      for(let i=0;i<this.planList[index]['Address'].length;i++){
        this.planAddressChecked[index][i] = false;
      }
    }
    if(this.planList[index]['Address'].length > 1) {
      this.collapsible[index] = false;
    }
    let count=0;
    for(let i=0; i<this.planList.length;i++) {
      if(this.headerChecked[i]) {
        count++;
      }
    }
    if(count == 0) {
      this.checkAllFlag = false;
      this.btnQuickLinksStatus=true;
    }
    else {
      this.btnQuickLinksStatus=false;
    }
  }
}
checkPlanAddress(evt,index) {
  
  if(!this.headerChecked[index]) {
      if(evt && evt.target.checked) {
        this.headerChecked[index] = true;
      }
      else {
        this.headerChecked[index] = false;
      }
  }
  this.checkBtnQuickLinksStatus();
}
checkBtnQuickLinksStatus() {
  let count=0;
  for(let i=0; i<this.planList.length;i++) {
    if(this.headerChecked[i]) {
      count++;
    }
  }
  if(count == 0) {
    this.btnQuickLinksStatus=true;
  }
  else {
    this.btnQuickLinksStatus=false;
  }
}
resetCheckBoxes(){

  this.checkAllFlag = false;
  this.planAddressChecked = [];
  for(let i=0;i<this.planList.length;i++){
    this.headerChecked[i] = false;
    if(this.planList[i].hasOwnProperty('Address')) {
      for(let j=0;j<this.planList[i]['Address'].length;j++){
        if(this.planAddressChecked[i]){
          this.planAddressChecked[i][j] = false;
        }else{
          let arr = [];
          this.planAddressChecked[i] = arr;
          this.planAddressChecked[i][j] = false;
  
        }
  
      }
    }
    
  }
}
importPlanList() {
  let selectedPlanList = [];
  let addressChecked = [];
    for(let i =0; i<this.planList.length;i++) {
      let obj : { plan_id: string, address_id: string } = { plan_id: '',address_id:'' };;
      if(this.headerChecked[i]) {
        obj.plan_id = this.planList[i].id;
      }
      if(this.planList[i].hasOwnProperty('Address')) {
        for(let j=0;j<this.planList[i].Address.length;j++) {
          if(this.planAddressChecked[i][j]) {
           addressChecked.push(this.planList[i].Address[j].id);
          }
        }
        obj.address_id = addressChecked.join();
        addressChecked = [];
      }
      
      if((obj.plan_id && obj.address_id) || obj.plan_id) {
        selectedPlanList.push(obj);
      }
    }
    
    if(selectedPlanList.length > 0) {
      var paramObj = {
        params : {
          page : this.pagination.page,
          limit : this.pagination.limit,
        }
      }
    this.settingService.importInsurancePlans(selectedPlanList,paramObj).subscribe(res=>{
    var response = res['response'];
      if(response.code==0){
        if(response.data){
          let success = [];
          let error = [];
          response.data.forEach((obj) => (obj.error_message == '' ? success : error).push(obj.plan_name));
          if(success.length > 0) {
            this.importPlans.emit();
            if(this.importPopupRef){
            this.importPopupRef.close();
            this.toasterService.success(success.join() + ' plan(s) Imported Successfully');
            }
          }
          if(error.length > 0) {
            this.toasterService.error(error.join() + ' plan(s) already exists with this name!');
            }
          }
        }
    },err=>{
      this.toasterService.error(err.message);
    });
  
    }
    else {
      this.toasterService.error('Select any Plan first to continue');
    }
    
}
refreshPlanList() {
  this.searchPlan();
}
  getCategoryUtility(){
    var paramObj = { params : {cache : true,displayLoader:false}};

    this.settingService.getCategoriesUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      
      if(response.code==0){
        if(response.data){
          this.planCategoryList = response.data;
          this.searchOptions.fields.forEach(option => {
            if(option.name=='category'){
              option.options = this.planCategoryList
            }
          });
        }

      }else{
      this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  getClaimIndicatorUtility(){
    var paramObj = { params : {cache : true,displayLoader:false}};

    this.settingService.getClaimIndicatorUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      
      if(response.code==0){
        if(response.data){
          this.claimIndicatorList = response.data;
          this.searchOptions.fields.forEach(option => {
            if(option.name=='claim_indicator'){
              option.options = this.claimIndicatorList
            }
          });
        }

      }else{
      this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  addPlanTypeSearchFilter(){
    this.searchOptions['fields'].push(
      { 
        label:'Plan Type',
        name:'plan_type',
        type:'lookup',
        options: [],
        lookupUrl:'GET_UTILITIES_PLAN_TYPES_URL',
        api : {
          excluded_items : !this.isFromDentalPlans ? '2' : '',
        }
      });
  }
  importInsurance(popupRef){
    this.importPopupRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,  size: 'lg', keyboard : false});
    
  }
  /**************************************************
            DENTAL MODULDE STATUS SUBSCRIPTION
     **************************************************/
    isdentalEnableSubscription:Subscription = null;
    isDentalEnabled : boolean = false;
    subscribeDentalPracticeStatus(){
      this.isdentalEnableSubscription = this.shareData.dentalModuleStatusObs.subscribe(dentalStatus=>{
        this.isDentalEnabled = dentalStatus;
        // if(dentalStatus){
        //   this.setDentalSettings();
        // }
      });
    }
    /******************************************************/
    financialClassSubscription : Subscription;
    isFinancialClassEnabled : boolean = false;
    subscribeFinancialClassStatus(){
      this.financialClassSubscription = this.shareData.financialClassStatusObs.subscribe(status=>{
        this.isFinancialClassEnabled = status;
        console.log('isFinancialClassEnabled:',this.isFinancialClassEnabled);
        if(this.isFinancialClassEnabled){
          this.searchOptions.fields.push({
            type:'lookup',
            name:'financial_clause',
            model : 'title',
            label: this.current_practice_id == '165'? 'Category' : 'Financial Class',
            options: [],
            lookupUrl:'GET_FINANCIAL_CLASS_TEXT_UTILITIES',
            any_date_required:false,
            params:{
              cache:true,
            },
            api : {
              multiple : false,
              closeOnSelect : true,
              clearSearchOnAdd : true,
            }
          });
        }
      });
    }
    
    

/************************
    EXPORT EXCEL
   **********************/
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

    paramObj.params['role'] = 1;
    paramObj.params['all'] = true;
    paramObj.params['ipms'] = true;
    paramObj.params['isformatedResponse'] = true;
    if(this.searchType=='keyword' && this.planSearchField){
        paramObj.params['keyword'] = this.planSearchField;  
      }
    if(this.isFromDentalPlans){
      paramObj.params['plan_type'] = '2';
    }
    this.settingService.getPlanInExcel(paramObj).subscribe(res=>{
      if(res['response']){
          this.toasterService.error(res['response']['msg']);
          return;
      }
      this.shareData.downloadFile(res,this.isFromDentalPlans?'Dental Plans List':'Insurance Plans');
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  allowedPracticeAndUser(): boolean {
    const smcAllowedUsers = ['99092', '69822', '96318', '50195'];
    const summitAllowedUsers = ['105248', '3936', '50195', '69864'];

    return ((this.current_practice_id !== '165' && this.current_practice_id !== '204')  || (
    (this.current_practice_id === '165' && smcAllowedUsers.includes(this.user_id)) || (this.current_practice_id === '204' && summitAllowedUsers.includes(this.user_id))));
  }
}
