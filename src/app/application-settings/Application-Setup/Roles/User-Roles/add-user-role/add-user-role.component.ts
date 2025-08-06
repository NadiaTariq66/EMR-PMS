import { Component, OnInit, OnDestroy } from '@angular/core';
import { ShareDataService, CommonService, SettingService } from 'src/app/shared';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-user-role',
  templateUrl: './add-user-role.component.html',
  styleUrls: ['./add-user-role.component.css']
})
export class AddUserRoleComponent implements OnInit,OnDestroy {

  availableRoles:any = {};
  selectedRoles:any = {};
  providersList = [];
  user_id = null;
  modeParamSubscription;
  constructor(
    public CommonService: CommonService,
    public shareData: ShareDataService,
    private settingService: SettingService,
    private router: Router,
    private route : ActivatedRoute,
    private toasterService : ToastrService,
  ) { }

  ngOnInit() {
    this.getAllProviders();
    this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
      this.user_id = p.get('id'); 
    });
    
    this.resetRoleModels();
    if((this.user_id && this.user_id!=null && this.user_id!='')){
      this.getUserRoleData(this.user_id);
    }
  }

  ngOnDestroy(){
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
  }
  resetRoleModels(){
    this.availableRoles = {
      name:'all',
      sortBy:"title",
      ascending:true,
      selectAll:false,
      selectedCount:0,
      filter:'',
      list:[],
      raw:[],
      temp:[]
    };
    this.selectedRoles = {
      name:'selected',
      sortBy:"title",
      ascending:true,
      selectAll:false,
      selectedCount:0,
      filter:'',
      list:[],
      raw:[],
      temp:[]
    };
  }
 
  closeUserRole(){
    this.resetRoleModels();
    this.router.navigate(['setting/application-setup/users-roles'])
  }

  toggleRole(listObj,role){
    if(role.selected){
      listObj.selectedCount++;
      listObj.temp.push(role);
    }else{
      listObj.selectedCount--;
      listObj.temp.splice(listObj.temp.findIndex(this.provideIndex(role.id)),1);
    }
    listObj.selectAll = (listObj.selectedCount == listObj.raw.length)?true:false;
  }
  toggleSelectAll(listObj){
    listObj.list.map(x => {
      x.selected = listObj.selectAll;
    });
    if(listObj.selectAll){
      listObj.temp = listObj.temp.concat(listObj.list);
      listObj.selectedCount = listObj.list.length;
    }else{
      listObj.temp = [];
      listObj.selectedCount = 0;
    }
  } 
  moveRolesToList(fromList,toList){
    
      let index;
      fromList.temp.map(x => {
        x.selected = false;
        if(!fromList.selectAll || (fromList.selectAll && fromList.temp.length != fromList.raw.length)){
          index = fromList.list.findIndex(this.provideIndex(x.id));
          fromList.list.splice(index,1);
        }
      });
      if(fromList.selectAll && fromList.temp.length == fromList.raw.length){
        fromList.list = [];
        fromList.raw = [];
      }
      toList.list = toList.list.concat(fromList.temp);
      toList.raw = toList.raw.concat(fromList.temp);
      toList.list.sort(this.sortComparison(toList.sortBy,toList.ascending));
      fromList.temp = [];
      fromList.selectAll = false;
      fromList.selectedCount = 0;
  }
  provideIndex(id){
    return function(el){
      return id === el.id
    }
  }
  sortList(listObj:any,sortBy:string){
    if(listObj.sortBy == sortBy){
      listObj.ascending = !listObj.ascending;
    }else{
      listObj.sortBy = sortBy;
      listObj.ascending = true;
    }
    listObj.list.sort(this.sortComparison(listObj.sortBy,listObj.ascending));
  }
  sortComparison(prop,ascending:boolean = true){
    return function(a,b){
      if (a[prop] < b[prop]){
        return ascending ? -1:1;
      }
      if (a[prop] > b[prop]){
        return ascending ? 1:-1;
      }   
      return 0;
    }
  }
  filterList(listObj,evt,searchTxt= ''){
    if(evt && evt.target.value){
      searchTxt = evt.target.value;
    }
    let sortList:any = [];
    sortList = sortList.concat(this.availableRoles.raw);
    searchTxt =  searchTxt?searchTxt.toLowerCase() : '';
    listObj.list = sortList.filter(this.filterHelper(searchTxt));
    listObj.list.sort(this.sortComparison(listObj.sortBy,listObj.ascending));
  }
  filterHelper(txt){
    return function(el){
      return el.title.toLowerCase().indexOf(txt) > -1;
    }
  }
  beforeSave(obj) {
  this.selectedRoles.list.map(function(el){
    obj.append('selected_roles[]',el.id);
    });
  }
  saveList(){
    let formDataPayload = new FormData();
    formDataPayload.append('user_id',this.user_id);
    this.beforeSave(formDataPayload);
  
    this.shareData.showHideLoader('show');
    this.settingService.updateUserRole(formDataPayload).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      var response = res['response'];
      if(response.code==0){
        this.closeUserRole();
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  onPaste(event: ClipboardEvent) {
    let clipboardData = event.clipboardData || window['clipboardData'];
    let pastedText = clipboardData.getData('text');
    // this.availableRoles.filter = pastedText;
    this.filterList(this.availableRoles,null,pastedText);
  }
  getAllProviders(){
    this.settingService.getAllProviders().subscribe(res=>{
    if(res['response']['code']==0){
      this.providersList = res['response']['data'];
    }
    },err=>{
    });
  }
  onProviderChange(userID) {
    this.getUserRoleData(userID);
  }
  getUserRoleData(userID){
    var paramObj = {
      params : {
        user_id : userID
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getUserRoleDataByID(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        if(response.data){
          var data = response.data;

          if(data.unselected_roles.length > 0){
            this.availableRoles.raw = data.unselected_roles;
            this.availableRoles.list = data.unselected_roles;
            this.availableRoles.list.sort(this.sortComparison(this.availableRoles.sortBy));
          }
          else {
            this.availableRoles.raw = [];
            this.availableRoles.list = [];
          }

          if(data.selected_roles.length > 0){
            this.selectedRoles.list = data.selected_roles;
            this.selectedRoles.raw = data.selected_roles;
            this.selectedRoles.list.sort(this.sortComparison(this.selectedRoles.sortBy,this.selectedRoles.ascending));
          }
          else {
            this.selectedRoles.raw = [];
            this.selectedRoles.list = [];
          }
        }
      }else{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
}
