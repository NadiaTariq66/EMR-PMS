import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { Observable,of } from 'rxjs';
import { CommonService } from '../common/common.service';
import { ShareDataService } from '../share-data/share-data.service';

@Injectable({ providedIn: 'root' })
export class PracticeResolver implements Resolve<any> {

    constructor(
        private commonService : CommonService
    ) {}
    page = '1';
    start = '0';
    limit = '1000';
    resName = "list";
    resolve(): Observable<any> {
        let paramObj = {params : {}};
        let isAdmin  = localStorage.getItem('is_admin')? JSON.parse(localStorage.getItem('is_admin')) : false;
        if(!isAdmin){
            paramObj.params = {
                'page' :this.page,
                'start' : this.start,
                'limit' : this.limit,
                'user_id' :localStorage.getItem('user_id'),
                'response' : this.resName,
                'is_billing' : true,
            }
        }else{
            paramObj.params = {
                'is_billing' : true,
            }
        }
        return this.commonService.getPracticeListing(paramObj);
    }
}
