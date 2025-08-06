import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, NavigationEnd, RoutesRecognized, CanActivateChild, ActivatedRoute } from '@angular/router';
import { ShareDataService, CommonService } from './shared';
import { Subscription, Observable } from 'rxjs';
import { take, map } from 'rxjs/operators';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private router: Router,private currentActivatedRoute: ActivatedRoute,
    private shareData : ShareDataService,private commonService : CommonService,) { }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {

    let state1: ActivatedRouteSnapshot = state.root;

    while (state1.firstChild) {
      state1 = state1.firstChild;
    }
    
    const stateData = <any>state1.data;
    let activeComponentKey,permissionKey;
    if(state.url.includes('/billing/add-charge?bill_id')) {
      activeComponentKey = 'esuper_bills';
      permissionKey = 'create_charge';
    }
    else if(state.url.includes('/billing/create-charge?appointment_id')) {
      activeComponentKey = 'uncharged_appointments';
      permissionKey = 'creat_charge';
    }
    else {
      activeComponentKey = stateData ? stateData.key : '';
      permissionKey = stateData.permissionKey;
    }
    
     let currentPermissions = this.shareData.getCurrentPermissions();
  
    if (currentPermissions) {
      let obj = this.shareData.get_permission_mapping(activeComponentKey);
      let rights = currentPermissions[obj.moduleName]?currentPermissions[obj.moduleName][obj.screenName] : false;
      return this.canActivateToRoute(rights,stateData,permissionKey);
    }else {
      var paramObj = {
        params:{
          is_ipms : 1,
        }
      }
      return this.commonService.getUserPermissions(paramObj).pipe(map(res => {
        let response = res['response'];
        if(response && response['code'] == 0){
          currentPermissions = this.shareData.getHardcodePermissionObj();
          currentPermissions['billing_reports'] = res['response']['data']['billing_reports'];
          currentPermissions['modules_meta_data'] = res['response']['data']['modules_meta_data'];
          //currentPermissions = this.shareData.getHardcodePermissionObj();
          this.shareData.setUserPermissions(currentPermissions);
          let obj = this.shareData.get_permission_mapping(activeComponentKey);
          let rights = currentPermissions[obj.moduleName][obj.screenName];
          return this.canActivateToRoute(rights,stateData,permissionKey);
        }
      }));
    }
  }
  canActivateToRoute(rights,stateData,permissionKey) {
      if(rights) {
        if(stateData.componentView == 'list'){
            if(permissionKey?rights[permissionKey]:rights.view) {
              return true;
            }
            else {
              this.router.navigate(['/login']);
              return false;
            }
      }else if(stateData.componentView == 'add'){
          if(permissionKey?rights[permissionKey]:rights.add) {
            return true;
          }
          else {
            this.router.navigate(['/login']);
            return false;
          }
      }else if(stateData.componentView == 'edit'){
          if(permissionKey?rights[permissionKey]:rights.edit) {
            return true;
          }
          else {
            this.router.navigate(['/login']);
            return false;
          }
      } 
    }
    else {
        this.router.navigate(['/login']);
        return false;
      }
  }
}
