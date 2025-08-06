import { Inject, Injectable, OnInit, PLATFORM_ID } from '@angular/core';
import { HttpEvent,HttpEventType, HttpInterceptor, HttpHandler, HttpRequest, HttpResponse, HttpErrorResponse } from '@angular/common/http';
import { environment } from "../../../environments/environment";
import { api_params } from "./serviceUrls";
  
import { Observable, throwError, of } from 'rxjs';
// import { Observable } from 'rxjs/Observable';
import { catchError, tap, finalize } from 'rxjs/operators'
import { RequestCache } from './request-cache.service';
import { ShareDataService } from './share-data/share-data.service';
import { isPlatformBrowser } from '@angular/common';


@Injectable({
    providedIn : 'root',
})
export class HttpConfig implements HttpInterceptor {
  constructor(
    private cache: RequestCache,
    private shareData : ShareDataService,
    @Inject(PLATFORM_ID) private platformId: Object,
    ){}
  token : string;
  tzOffset : string;
  practice_id : string;
  actor_id : string;
  counter:number = 0;
  loaderComponent = [];
  ipms  = 'true';
  BASE_URL = '';
  intercept(req: HttpRequest<any>, next: HttpHandler) { 
    //If any activity is performed in network 
    //the below Obs$ will be used to reset pincode stopwatch
    this.shareData.resetPinCodeStopWatchStatus(true);

    let cachedResponse;
    let isCacheable:any = req.params.get('cache');
    let resetCache:any = req.params.get('resetCache');
    if(isCacheable == true && resetCache != true){
      cachedResponse = this.cache.get(req);
    }
    let cres:any;
    if(cachedResponse){
      if (!(cachedResponse instanceof HttpResponse)) {
        let resClone = new HttpResponse(cachedResponse);
        cres = of(resClone); 
      }else{
        cres = of(cachedResponse); 
      }
      return cres;
    }else{
      this.BASE_URL = this.shareData.getOrganizationBaseURL();
      return this.sendRequest(req, next, this.cache);
    }
  }
  sendCachedResponse(data,next): Observable<HttpEvent<any>> {
  let reqres = next.handle(data).pipe(
    tap(event => {
      if (event instanceof HttpResponse) {
      }
      return event;
    })
  );
  return reqres;
  }

  sendRequest(
    req: HttpRequest<any>,
    next: HttpHandler,
    cache: RequestCache): Observable<HttpEvent<any>> {
      let lastResponse;
      let lastError;
      let newReq = this.setParams(req);
      
      let decodeUrl;
      if(newReq.params.has('displayLoader')){
        decodeUrl = '';
        let newParams = newReq.params.delete('displayLoader');
        newReq = newReq.clone({
          url : newReq.url,
          params : newParams
        });
      }
      else {
        this.counter++;
        decodeUrl = decodeURIComponent(newReq.urlWithParams);
        this.loaderComponent[decodeUrl] = true;
      }
      console.log('Loader Count:',this.counter);
      console.log('API Request URL:',newReq.urlWithParams);
      if(this.counter > 0 && this.loaderComponent[decodeUrl] == true) {
        this.shareData.showHideLoader('show');
      }
    let reqres = next.handle(newReq).pipe(
      tap((event:any) => {
        lastResponse = event;
      if (event instanceof HttpResponse) {
        let url = (event && event.url)?event.url : '';
        this.manageLoaderCount(url);
        console.log('Loader Response Count:',this.counter);
        console.log('API Response URL:',event.url);
        
        if(!req.params.has('isformatedResponse')) {
          var response = event.body['response'];
            if(response.code == -2){
              this.shareData.forceLogout();
            }else{
              let isCacheable:any = req.params.get('cache');
              if(isCacheable == true){
                cache.put(req, event);
              }
            }
          
        }
          return event;
      }
      }),
      catchError((error: any) => {
        lastError = error;
        console.log('Loader Error Count:',this.counter);
        console.log('API Error URL:',error);
        let url = (error && error.url)? error.url : '';
        this.manageLoaderCount(url);
        return throwError(error);
    }),
    finalize(() => {
      // helps dealing with cancelled requests
      if (lastResponse.type === HttpEventType.Sent && !lastError) {
        let url = (lastResponse && lastResponse.url)?lastResponse.url : '';
        console.log('Loader Response Count:',this.counter);
        console.log('API Response URL:',lastResponse.url);
        this.manageLoaderCount(url);
      }
    })
    );
     return reqres;
  }

  setParams(req : HttpRequest<any>){
      let enableLogSql = null;
      if (isPlatformBrowser(this.platformId)) {
        enableLogSql = (window as any).enable_log_sql;
      }
      this.token = localStorage.getItem('access_token');
      this.tzOffset = String(new Date().getTimezoneOffset());
      if(req.params.has('practice_id')) {
        this.practice_id = req.params.get('practice_id');
      }
      else {
        this.practice_id = localStorage.getItem('current_practice_id');
      }
      this.actor_id = localStorage.getItem('user_id');

      var newReq;
      if(req.method=="POST"){
        let globalParams = {};
        if(req['body'] && req['body']['global_params']){
          let gParams =  req['body']['global_params'];
          if(gParams['tz']){
            globalParams['tz'] = this.tzOffset;
          }
          if(gParams['token']){
            globalParams['token'] = this.token;
          }
          if(gParams['actor_id']){
            globalParams['actor_id'] = this.actor_id;
          }
          if(gParams['practice_id']){
            globalParams['practice_id'] = this.practice_id;
          }
          delete req['body']['global_params'];
        }else{
          globalParams['tz'] = this.tzOffset;
          globalParams['token'] = this.token;
          globalParams['actor_id'] = this.actor_id;
          globalParams['practice_id'] = this.practice_id;
        }
        globalParams['ipms'] = this.ipms;
        if(enableLogSql){
          globalParams['log_sql'] = enableLogSql;
        }
        if(req.params.has('isformatedResponse') && req.params.get('isformatedResponse') == 'false') {
          let newParams = req.params.delete('isformatedResponse');
          newReq = req.clone({
            url :  req.url,
            params : newParams,
          });
        }
        else {
          newReq = req.clone({
            url : this.BASE_URL  + req.url,
            setParams : globalParams,
          });
        }   
      }else if(req.method=="GET"){
        if(req.url == api_params.GET_PROFILE_URL) // we need to only send token to verify.
        {
          newReq = req.clone({
            url : this.BASE_URL  + req.url
          });
        }
        else if(req.url == api_params.GET_VERSION_URL) // we need to set application URL insted API.
        {
          newReq = req.clone({
            url : window.location.origin+'/'+ req.url + '?t=' + new Date().getTime()
          });
        }
        else if(req.url == api_params.LOCATION_LISTING_URL) // Refrence CC-22529.
        {
          let pObj = {
            token : this.token,
            tz : this.tzOffset,
            actor_id : this.actor_id,
            practice_id : this.practice_id,
            ipms : this.ipms,
          }
          if(enableLogSql){
            pObj['log_sql'] = enableLogSql;
          }
          newReq = req.clone({
            url : this.BASE_URL  + req.url + '?non_visible_too=1',
            setParams : pObj
          });
        }
        else{
          if(req.params.has('isformatedResponse') && req.params.get('isformatedResponse') == 'false') {
            let newParams = req.params.delete('isformatedResponse');
            newReq = req.clone({
              url :  req.url,
              params : newParams,
            });
          }
          else {
            let pObj = {
              token : this.token,
              tz : this.tzOffset,
              actor_id : this.actor_id,
              practice_id : this.practice_id,
              ipms : this.ipms,
            }
            if(enableLogSql){
              pObj['log_sql'] = enableLogSql;
            }
            newReq = req.clone({
              url : this.BASE_URL  + req.url,
              setParams : pObj
            })
              }
        }
      }else if(req.method=="DELETE"){
        let globalParams = {};
        if(req['body'] && req['body']['global_params']){
          let gParams =  req['body']['global_params'];
          if(gParams['tz']){
            globalParams['tz'] = this.tzOffset;
          }
          if(gParams['token']){
            globalParams['token'] = this.token;
          }
          if(gParams['actor_id']){
            globalParams['actor_id'] = this.actor_id;
          }
          if(gParams['practice_id']){
            globalParams['practice_id'] = this.practice_id;
          }
          delete req['body']['global_params'];
        }else{
          globalParams['tz'] = this.tzOffset;
          globalParams['token'] = this.token;
          globalParams['actor_id'] = this.actor_id;
          globalParams['practice_id'] = this.practice_id;
        }
        globalParams['ipms'] = this.ipms;
        if(enableLogSql){
          globalParams['log_sql'] = enableLogSql;
        }
        if(req.params.has('isformatedResponse') && req.params.get('isformatedResponse') == 'false') {
          let newParams = req.params.delete('isformatedResponse');
          newReq = req.clone({
            url :  req.url,
            params : newParams,
          });
        }
        else {
          newReq = req.clone({
            url : this.BASE_URL  + req.url,
            setParams : globalParams,
          });
        }   
      }
      return newReq;
  }
  private errorHandler(error:Response){
    if (error instanceof HttpErrorResponse) {
      console.log('Inside Catching Err1');

      return throwError('Unexpected Error Ocured'); 

    } else if (error instanceof TypeError) {
      console.log('Inside Catching Err2');

      return throwError('Unexpected Error Ocured'); 
    } else if (error instanceof Error) {
      console.log('Inside Catching Err3');

      return throwError('Unexpected Error Ocured'); 
    } else {
      console.log('Inside Catching Err4');

      return throwError('Nobody threw an error but something happened!'); 
    }
    

  }
  private manageLoaderCount(url){
    if(!url){
      this.counter = 0;
      this.loaderComponent = [];
      this.shareData.showHideLoader('hide');
      return;
    }
    if(this.counter > 0) {
      const decodeUrl = decodeURIComponent(url);
      if(this.loaderComponent[decodeUrl] == true) {
        this.counter--;
        if(this.counter == 0) {
          this.loaderComponent = [];
          this.shareData.showHideLoader('hide');
        }
      }
    }
    //hide loader forcefully after 2.16 minutes in case of any issue
    setTimeout(() => {
        this.shareData.showHideLoader('hide');
      }, 130000);
  }
}