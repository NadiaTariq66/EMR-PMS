import { Component, OnInit } from '@angular/core';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';

@Component({
  selector: 'app-user-roles-listing',
  templateUrl: './user-roles-listing.component.html',
  styleUrls: ['./user-roles-listing.component.css']
})
export class UserRolesListingComponent implements OnInit {

  advancedSearchParams:any = {
    page:1,
    limit:10000,
    referrer: 'pms'
  };
  practiceUsersList = [];
  selectedIndex = -1;
  practiceUserSearchField = '';
  localFilterParams = ['name','email','DOB','roles'];
  searchForm:any;

  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_PRACTICE_USERS_LISTING_URL,
    fields: [
      {
        type:'lookup',
        name:'role_id',
        label:'Role',
        options: [],
        lookupUrl:'GET_PROVIDERS_ROLES_URL',
        params:{
          referrer: 'pms',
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
    private shareData : ShareDataService
  ) { }

  ngOnInit() {
    this.searchPracticeUsers();
  }

  searchPracticeUsers(){
    var paramObj = {
      params : {
        page : 1,
        start : '0',
        limit : 10000,
        referrer: 'pms'
      }
    }
   
    this.shareData.showHideLoader('show');
    this.settingService.getPracticeUsersListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        if(response.data){
          this.practiceUsersList = response.data;
        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
  
  clearKeywordSearch(){
    this.practiceUserSearchField="";
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchPracticeUsers();
      }else if(res.code == 0){
        
        this.practiceUsersList = res.data;
      }
    }    
  } 
 
  editPracticeUser(practiceUser){
    this.router.navigate(['/setting/application-setup/edit-assigned-user-role'], { queryParams: { id: practiceUser.id } });

  }

}
