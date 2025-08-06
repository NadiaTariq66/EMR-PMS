import { Component, OnInit } from '@angular/core';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-roles-listing',
  templateUrl: './roles-listing.component.html',
  styleUrls: ['./roles-listing.component.css']
})
export class RolesListingComponent implements OnInit {

  advancedSearchParams:any = {
    page:1,
    limit:10000,
    referrer: 'pms'
  };
  providerRolesList = [];
  selectedIndex = -1;
  providerRoleSearchField = '';
  searchForm:any;
  roleObj:any;
  popupSettings:any = {};
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_PROVIDERS_ROLES_URL,
    fields: [
      {
        type:'lookup',
        name:'user_type_id',
        label:'User Type',
        options: [],
        lookupUrl:'GET_USER_TYPES_URL',
        params:{
          referrer: 'pms',
          include_admin: 1,
          include_all_option: 1
        }
      }
    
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
  defaultOptions : any = {};
  defaultSearch = false;
  constructor(
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private shareData : ShareDataService,
    private modalService : NgbModal,
  ) { }

  ngOnInit() {
    this.searchProviderRolesList();
  }

  searchProviderRolesList(searchKeyword = false){
    var paramObj = {
      params : {
        page : 1,
        start : '0',
        limit : 10000,
        referrer: 'pms'
      }
    }
    if(searchKeyword==true){
      paramObj.params['keyword'] = this.providerRoleSearchField;
    }
    this.shareData.showHideLoader('show');
    this.settingService.getProviderRoles(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        if(response.data){
          this.providerRolesList = response.data;
        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
  searchkeywordProviderRoles(){
    this.searchProviderRolesList(true);
  }
  checkKeywordSearch(event){
    if(this.providerRoleSearchField=="" && event.key!="Enter"){
      this.searchProviderRolesList(true);
    }
  }
  clearKeywordSearch(){
    this.providerRoleSearchField="";
    this.searchProviderRolesList(true);
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchProviderRolesList();
      }else if(res.code == 0){
        
        this.providerRolesList = res.data;
      }
    }    
  } 
 
  editProviderRole(providerRole){
    this.shareData.setData({ "role": providerRole });
    this.router.navigate(['/setting/application-setup/edit-role'], { queryParams: { id: providerRole.id } });
  }
  copyProviderRole(popupRef,providerRole)
  {
    this.roleObj = providerRole;    
    this.popupSettings.popupModal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,keyboard : false});
  }
  onCopyProviderRole(event) {
    this.searchProviderRolesList();
  }
}
