import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { NgbCalendar } from '@ng-bootstrap/ng-bootstrap';
import { api_params } from '../serviceUrls';
import { ShareDataService } from '../share-data/share-data.service';
@Injectable()
export class ClaimScrubberFilters {

  constructor(
    private shareData : ShareDataService,
    private calenderService : NgbCalendar,
    private http:HttpClient
    ) { }
  searchOptionsForFields:any = {
    clearForm:0,
    url:'',
    fields: [
    {label:'ICD Code',name:'icd10_code',value:'',type:'text'},
    {label:'Age',name:'age',value:'',type:'text'},
    {label:'Code Description',name:'icd10_short_description',value:'',type:'text'},
    {
      type:'combo',
      name:'dates',
      label:'Dates',
      fields:{
        from_date:{name:'effective_start_date',label:'Effective Start Date', type:'datepicker'},
        to_date:{name:'effective_end_date',label:'Effective End Date', type:'datepicker',disabled : true}
      }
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
    {
      type:'lookup',
      name:'encounter_type',
      bindLabel : 'type',
      model : 'slug',
      label:'Visit Type',
      options: [],
      lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL',
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
    {
      type:'select',
      name:'sex',
      label:'Gender',
      value:'',
      options:[
        {label:'All',value:''},
        {label:'Male',value:'male'},
        {label:'Female',value:'female'},
        {label:'Other',value:'other'},
      ],
    },
    {
      type:'lookup',
      name:'financial_clause',
      label:localStorage.getItem('current_practice_id') == '165'? 'Category' : 'Financial Class',
      options: [],
      lookupUrl:'GET_FINANCIAL_CLASS_TEXT_UTILITIES',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
     {  
      type:'lookup',
      name:'modifier',
      label:'Modifier',
      bindLabel : 'id',
      model : 'id',
      options: [],
      lookupUrl:'GET_MODIFIER_LOOKUP_URL',
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }},
    {
      type:'lookup',
      lookupType:'typeahead',
      name:'cpt_code',
      label:'CPT CODE',
      bindLabel : 'id',
      model : 'id',
      options: [],
      lookupUrl:'GET_PROCEDURE_CODE_LOOKUP_URL',
      params:{
        is_imo:true,
        cache:true
      },
      api : {
        multiple : true,
        closeOnSelect : true,
        clearSearchOnAdd : true,
      }
    },
     {
      type:'lookup',
      lookupType:'typeahead',
      name:'dx_code',
      label:'DX CODE',
      bindLabel : 'code',
      model : 'code',
      options: [],
      lookupUrl:'DIAGNOSIS_LOOKUP',
      params:{
        cache:true
      },
      api : {
        multiple : true,
        closeOnSelect : true,
        clearSearchOnAdd : true,
      }
    },
    {
        type:'lookup',
        name:'place_of_service',
        label:'Place of Service',
        options: [],
        lookupUrl:'GET_UTILITIES_POS_CODE_TYPE',
        any_date_required:false,
        params:{
          cache:true,
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
        }
      },
    {
      type:'lookup',
      lookupType:'typeahead',
      name:'ordering_provider',
      label:'Ordering Provider',
      options: [],
      lookupUrl:'GET_PROVIDERS_LISTING_URL',
      params:{
        user_status: true,
        provider_type: 'rendering',
        cache:true
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
    {
      type:'lookup',
      lookupType:'typeahead',
      name:'rendering_provider',
      label:'Rendering Provider',
      options: [],
      lookupUrl:'GET_PROVIDERS_LISTING_URL',
      params:{
        user_status: true,
        provider_type: 'rendering',
        cache:true
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
    {
      type:'lookup',
      lookupType:'typeahead',
      name:'attending_provider',
      label:'Attending Provider',
      options: [],
      lookupUrl:'GET_PROVIDERS_LISTING_URL',
      params:{
        user_status: true,
        provider_type: 'rendering',
        cache:true
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
   { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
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
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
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
      name:'races',
      label:'Races',
      options: [],
      lookupUrl:'GET_UTILITIES_RACE_URL',
      params:{
        cache:true,
        is_ipms : true
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
    {
      type:'lookup',
      name:'ethnicties',
      label:'Ethnicity',
      options: [],
      lookupUrl:'GET_UTILITIES_ETHNICITY_URL',
      params:{
        cache:true,
        is_ipms : true
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
    {
      type:'lookup',
      name:'language',
      label:'Preferred Language',
      options: [],
      lookupUrl:'GET_UTILITIES_LANGUAGE_URL',
      params:{
        cache:true,
        is_ipms : true
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
    {
      type:'lookup',
      name:'gender_identity',
      label:'Gender Identity',
      options: [],
      lookupUrl:'GET_UTILITIES_GENDER_IDENTITY_URL',
      params:{
        cache:true,
        is_ipms : true
      },
      api : {
       multiple : true,
       closeOnSelect : false,
       clearSearchOnAdd : true,
      }
    },
     {
      type:'lookup',
      name:'sexual_orientation',
      label:'Sexual Orientation',
      options: [],
      lookupUrl:'GET_UTILITIES_SEXUAL_ORIENTATION_URL',
      params:{
        cache:true,
        is_ipms : true
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
  ]};
  searchOptionsForAction:any = {
    clearForm:0,
    url:'',
    fields: [
    {label:'ICD Code',name:'icd10_code',value:'',type:'text'},
    {label:'Age',name:'age',value:'',type:'text'},
    {label:'Code Description',name:'icd10_short_description',value:'',type:'text'},
    {
      type:'combo',
      name:'dates',
      label:'Dates',
      fields:{
        from_date:{name:'effective_start_date',label:'Effective Start Date', type:'datepicker'},
        to_date:{name:'effective_end_date',label:'Effective End Date', type:'datepicker',disabled : true}
      }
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
    {
      type:'lookup',
      name:'encounter_type',
      bindLabel : 'type',
      model : 'slug',
      label:'Visit Type',
      options: [],
      lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL',
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
    {
      type:'select',
      name:'sex',
      label:'Gender',
      value:'',
      options:[
        {label:'All',value:''},
        {label:'Male',value:'male'},
        {label:'Female',value:'female'},
        {label:'Other',value:'other'},
      ],
    },
    {
      type:'lookup',
      name:'financial_clause',
      label:localStorage.getItem('current_practice_id') == '165'? 'Category' : 'Financial Class',
      options: [],
      lookupUrl:'GET_FINANCIAL_CLASS_TEXT_UTILITIES',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
     {  
      type:'lookup',
      name:'modifier',
      label:'Modifier',
      bindLabel : 'id',
      model : 'id',
      options: [],
      lookupUrl:'GET_MODIFIER_LOOKUP_URL',
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }},
     {
      type:'lookup',
      lookupType:'typeahead',
      name:'cpt_code',
      label:'CPT CODE',
      bindLabel : 'id',
      model : 'id',
      options: [],
      lookupUrl:'GET_PROCEDURE_CODE_LOOKUP_URL',
      params:{
        is_imo:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
     {
      type:'lookup',
      lookupType:'typeahead',
      name:'dx_code',
      label:'DX CODE',
      bindLabel : 'code',
      model : 'code',
      options: [],
      lookupUrl:'DIAGNOSIS_LOOKUP',
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
     {
      type:'lookup',
      name:'pos',
      bindLabel : 'title',
      model : 'option_id',
      label:'POS',
      options: [],
      lookupUrl:'GET_UTILITIES_POS_CODE_TYPE',
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
    {
      type:'lookup',
      lookupType:'typeahead',
      name:'ordering_provider',
      label:'Ordering Provider',
      options: [],
      lookupUrl:'GET_PROVIDERS_LISTING_URL',
      params:{
        user_status: true,
        provider_type: 'rendering'
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
    {
      type:'lookup',
      lookupType:'typeahead',
      name:'rendering_provider',
      label:'Rendering Provider',
      options: [],
      lookupUrl:'GET_PROVIDERS_LISTING_URL',
      params:{
        user_status: true,
        provider_type: 'rendering'
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
    {
      type:'lookup',
      lookupType:'typeahead',
      name:'attending_provider',
      label:'Attending Provider',
      options: [],
      lookupUrl:'GET_PROVIDERS_LISTING_URL',
      params:{
        user_status: true,
        provider_type: 'rendering'
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
    {
      type:'lookup',
      lookupType:'typeahead',
      name:'plan_id',
      label:'Plan',
      options: [],
      lookupUrl:'INSURANCE_LOOKUP_URL',
      params:{
        self_pay_required: true,
        ipms: true,
        response:'detailed'
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
    {
      type:'lookup',
      lookupType:'typeahead',
      name:'location',
      label:'Location',
      options: [],
      lookupUrl:'LOCATION_LISTING_URL',
      params:{
        non_visible_too: 1
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
  ]};
}