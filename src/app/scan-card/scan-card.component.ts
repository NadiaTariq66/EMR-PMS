import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders} from '@angular/common/http';

@Component({
  selector: 'app-scan-card',
  templateUrl: './scan-card.component.html',
  styleUrls: ['./scan-card.component.css']
})
export class ScanCardComponent implements OnInit {

  player;

   videoCanvas ;
   videoContext;
   cameraBtn;
   camera;
   result;
   resultFace;
   canvas;
   context;
   sharpnessInput:any;
   glareInput;
   dpiInput;

   loader;
  subscriptionId = 'f061aff8-54f5-4558-9e47-c1397521816e';
  instanceId;

  Credential = {
    passive_username:"xxx",
    passive_password:"xxx",
    id_username: "acuant_user@ethizo.com",
    id_password: "6kiExr^yt98gHXEA",
    passive_subscriptionId:"xxx",
    id_endpoint:"https://services.assureid.net",
    liveness_endpoint:"https://preview.passlive.acuant.net"
  }
  base64AuthToken: string;

  constructor(private http:HttpClient) { }

  ngOnInit() {
   this.loadScript();
  }

  loadScript(){
    const sdk = document.createElement("script");
    //sdk.src = "http://localhost/assets/js/AcuantJavascriptWebSdk.min.js";
   sdk.src = "http://ethizo-qa.carecinch.com/AcuantJavascriptWebSdk.min.js";
   sdk.async = true;
   document.body.appendChild(sdk);
    // this.player = document.getElementById('acuant-player');

    // this.videoCanvas = document.getElementById('acuant-video-canvas');
    // this.videoContext = this.videoCanvas.getContext('2d');

    // this.cameraBtn = document.getElementById('camera-btn');
    // this.camera = document.getElementById('camera');
    // this.result = document.getElementById('result-id');

    // this.resultFace = document.getElementById('result-face');

    // this.canvas = document.getElementById('result-canvas');
    // this.context =  this.canvas.getContext('2d');

    // this.sharpnessInput = document.getElementById('sharpness');
    // this.glareInput = document.getElementById('glare');
    // this.dpiInput = document.getElementById('dpi');

    // this.loader = document.getElementById('acuant-loader');
    // console.log(this.videoCanvas.style.display);
    // console.log(this.player.style.display);
    window['onAcuantSdkLoaded'] = function(){
      console.log('onAcuantSdkLoaded');
       // this.initialize();
       this.init();
    }.bind(this);

   

  
}
  //  onAcuantSdkLoaded() {
  //   this.init();
  // }

   openFrontCamera() {
     console.log('Inside Open Front Camera()');
    window['AcuantPassiveLiveness'].startSelfieCapture(this.onCapture);
  }

   setUIValues(id, value) {
    let el = (<HTMLInputElement>document.getElementById(id));
    el.value = value;
  }
  faceScore : string = '';
  faceResult : string = '';
  faceTransaction : string = '';
  faceErrorCode : string = '';
  faceErrorDescription : string = '';

   onCapture(image) {
     console.log('Inside Capture function:',image);
     let thisObj = this;
    // this.loader.style.display = "block";
    // this.loader = true;
    window['AcuantPassiveLiveness'].postLiveness({
      endpoint: 'https://preview.passlive.acuant.net',
      token: btoa('acuant_user@ethizo.com' + ':' + '6kiExr^yt98gHXEA'),
      image: image,
      //subscriptionId: 'f061aff8-54f5-4558-9e47-c1397521816e'
      subscriptionId: this.subscriptionId
    }, function (result) {
      console.log('Inside Post Liveness Result:',result);
      // this.cameraBtn.style.display = "block";
      thisObj.cameraBtn = true;
      if (result) {
        if (result.LivenessResult) {
          thisObj.faceScore = result.LivenessResult.Score;
          thisObj.faceResult = result.LivenessResult.LivenessAssessment;
          // this.setUIValues("face-score", result.LivenessResult.Score);
          // this.setUIValues("face-result", result.LivenessResult.LivenessAssessment);
        }
        else {
          // this.setUIValues("face-score", "");
          // this.setUIValues("face-result", "");
          thisObj.faceScore = "";
          thisObj.faceResult = "";
          
        }
        // this.setUIValues("face-transaction", result.TransactionId);
        // this.setUIValues("face-error-code", result.ErrorCode);
        // this.setUIValues("face-error-description", result.Error);
        thisObj.faceTransaction = result.TransactionId;
        thisObj.faceErrorCode = result.ErrorCode;
        thisObj.faceErrorDescription = result.Error;
      }
      // this.resultFace.style.display = "block";
      // this.loader.style.display = "none";
      thisObj.loader = false;
      thisObj.resultFace = true;
    })
  }

//   initialize(){
  
//     window['AcuantJavascriptWebSdk'].initialize(
//         (function(){
//             if('development' === 'development'){
//                 return btoa(`'':''`);
//             }
//             else{
//                 return null;
//             }
//         })(), 
//         'https://services.assureid.net',
//         {
//             onSuccess:function(){
//               this.showCameraButton();
//               console.log('Acuant SDK initialized successfully');                 
//             }.bind(this),

//             onFail: function(){
//               console.log('Unable to initialize Acuant SDK.');                 
//             }.bind(this)
//         });
// }

   init() {
     console.log('Inside init function');
     let thisObj = this;
     this.base64AuthToken = btoa(this.Credential.id_username + ':' + this.Credential.id_password);
    window["AcuantJavascriptWebSdk"].initialize(this.base64AuthToken, this.Credential.id_endpoint, {
      onSuccess: function () {
        console.log("intialize succeded");
        thisObj.showCameraButton();
      },
      onFail: function () {
        console.log("intialize failed");
      }
    });
  }

   showCameraButton() {
    console.log("Inside Show Camera Button");
    // this.cameraBtn.style.display = "block";
    this.cameraBtn = true;
  }

   closeCamera() {
    console.log('Inside close camera function');
    // this.camera.style.display = "none";
    // this.result.style.display = "block";
    // this.cameraBtn.style.display = "block";
    this.cameraBtn = true;
    this.camera = false;
    this.result = false;
    window['AcuantCameraUI'].end();
  }

   openCamera() {
     console.log('Inside open camera function:',window['AcuantCamera'].isCameraSupported);
    if (window['AcuantCamera'].isCameraSupported) {
      // this.cameraBtn.style.display = "none";
      // this.result.style.display = "none";
      // this.resultFace.style.display = "none";
      // this.camera.style.display = "block";
      this.camera = true;
      this.cameraBtn = false;
      this.resultFace = false;
      this.result = false;
    }

    this.startCamera();
  }

   options = {
    text:{
      NONE: "ALIGN",
      SMALL_DOCUMENT: "MOVE CLOSER",
      GOOD_DOCUMENT: null,//null countdown
      CAPTURING: "CAPTURING"
    }
  }

   end() {
    window['AcuantCameraUI'].end();
    window['AcuantJavascriptWebSdk'].end();
  }

   startCamera() {
    console.log('Inside Start camera function');
    window['AcuantCameraUI'].start((response) => {
      this.closeCamera();
      this.drawImageOnResult(response);
    }, (error) => {
      alert("Camera not supported\n" + error);
      console.log(error);
    }, this.options);
  }

  createDocumentInstance(image) {
    console.log('inside create document instance function..');
   let isScanCardApiParams = new HttpParams();
   isScanCardApiParams = isScanCardApiParams.append('isScanCardApi', 'true');

    let headers = new HttpHeaders({
      'Authorization': this.base64AuthToken,
      'Content-Type': 'application/json',
      'Accept':'application/json' });
    let body = {"AuthenticationSensitivity": 0, "ClassificationMode": 0, "Device": {"HasContactlessChipReader": false,"HasMagneticStripeReader": false,       "SerialNumber": "xxx", "Type": {"Manufacturer": "xxx", "Model": "xxx",  "SensorType": 0 } },"ImageCroppingExpectedSize": 0,    "ImageCroppingMode": 3, "ManualDocumentType": null, "ProcessMode": 1, "SubscriptionId": this.subscriptionId }
    
    this.http.post('https://services.assureid.net/AssureIDService/Document/Instance',body,{ headers: headers,params:isScanCardApiParams})
    .subscribe(
        res =>{
            console.log("Doc Instance response..", res);
            alert("Doc Instance  response " + res);
            this.instanceId = res;
            this.postfrontImage(this.dataURLToBlob(image));
        },
        err => {
            console.log("Doc Instance Error" + err.message);
        }
    )
  }

  canvasWidth = 'auto';
  canvasHeight = 'auto';
   drawImageOnResult(result) {
    console.log('Inside drawImageOnResult function : ' + result);
    if (result && result.image) {
      var image = new Image();
      image.onload =  () => {
        let width = result.image.width;
        let height = result.image.height;

      this.sharpnessInput = result.sharpness;
      this.glareInput = result.glare;
      this.dpiInput = result.dpi;

      // this.canvas.width = width;
      // this.canvas.height = height;
      this.canvasWidth = width;
      this.canvasHeight = height;
      // this.context.clearRect(0, 0, width, height);
       //this.context.drawImage(image, 0, 0, width, height);
      window.scrollTo(0, window.screen.height);
      };
      console.log("Image to send Api " + result.image.data);
      alert("Image to send Api " + result.image.data)
      this.createDocumentInstance(result.image.data);
      
      image.src = result.image.data;
     
    }
  }

  dataURLToBlob(canvasDataURL) {
    let binary = atob(canvasDataURL.split(',')[1]);
    let array = [];
    for (let i = 0; i < binary.length; i++) {
        array.push(binary.charCodeAt(i));
    }
    return new Blob([new Uint8Array(array)], { type: 'image/jpg' });
}

postfrontImage(blobData) {
  let isScanCardApiParams = new HttpParams();
   isScanCardApiParams = isScanCardApiParams.append('isScanCardApi', 'true');

  let headers = new HttpHeaders({
    'Authorization': this.base64AuthToken });
  
  this.http.post('https://services.assureid.net/AssureIDService/Document/'+ this.instanceId + '/Image?side=0&light=0&metrics=true',blobData,{ headers: headers,params:isScanCardApiParams})
  .subscribe(
      res =>{
          console.log("postfrontImage  response" + res);
          //this.getClassification(this.instanceId);
          this.getMedicalCardData(this.instanceId,this.subscriptionId)
      },
      err => {
          console.log("postfrontImage Error" + err.message);
      }
  )
}

getMedicalCardData(instanceId,subscriptionId) {
  console.log('Inside getMedicalCardData: ',instanceId);
  let isScanCardApiParams = new HttpParams();
   isScanCardApiParams = isScanCardApiParams.append('isScanCardApi', 'true');

  let headers = new HttpHeaders({
    'Authorization': 'Basic ' + this.base64AuthToken,
    'Accept': 'application/json',
    'Content-Type': 'application/json', });
  
  this.http.get('https://medicscan.acuant.net/api/v1/MedicalCard?subscriptionId='+ subscriptionId + '&instanceId=' + instanceId,{ headers: headers,params:isScanCardApiParams})
  .subscribe(
      res =>{
          console.log("getMedicalCardData  response:", res);
          alert("getMedicalCardData  response " + res);
          //this.getResult(this.instanceId);
      },
      err => {
          console.log("getMedicalCardData Error" + err.message);
      }
  )
}

getClassification(instanceId) {
  console.log('Inside getClassification:',instanceId);
  let isScanCardApiParams = new HttpParams();
   isScanCardApiParams = isScanCardApiParams.append('isScanCardApi', 'true');

  let headers = new HttpHeaders({
    'Authorization': this.base64AuthToken,
    'Content-Type': 'application/json',
    'Accept':'application/json' });
  
  this.http.get('https://services.assureid.net/AssureIDService/Document/'+ instanceId + '/Classification',{ headers: headers,params:isScanCardApiParams})
  .subscribe(
      res =>{
          console.log("getClassification  response:", res);
          alert("getClassification  response " + res);
          this.getResult(this.instanceId);
      },
      err => {
          console.log("getClassification Error" + err.message);
      }
  )
}

getResult(instanceId) {
  console.log('Insde Get Result:',instanceId);
  let isScanCardApiParams = new HttpParams();
   isScanCardApiParams = isScanCardApiParams.append('isScanCardApi', 'true');

  let headers = new HttpHeaders({
    'Authorization': this.base64AuthToken,
    'Content-Type': 'application/json',
    'Accept':'application/json' });
  
  this.http.get('https://services.assureid.net/AssureIDService/Document/'+ instanceId,{ headers: headers,params:isScanCardApiParams})
  .subscribe(
      res =>{
          console.log("getResult  response:",res);
          alert("getResult  response " + res);
          
      },
      err => {
          console.log("getResult Error" + err.message);
      }
  )
}
 
}
