import {
  Directive,
  Input,
  HostListener,
  HostBinding
} from "@angular/core";
import { ToastrService } from 'ngx-toastr';

@Directive({
  selector: '[appCopyTextDirective]'
})
export class CopyTextDirectiveDirective {

  constructor(private toasterService: ToastrService) { }
  @Input('appCopyTextDirective') text:string;
  @HostBinding('class')
    className = 'fa fa-clipboard clipboard';
    // The HostListener will listen to click events and run the below function, the HostListener supports other standard events such as mouseenter, mouseleave etc.
    @HostListener('click') copyText() {
      let selBox = document.createElement('textarea');
      selBox.style.position = 'fixed';
      selBox.style.left = '0';
      selBox.style.top = '0';
      selBox.style.opacity = '0';
      selBox.value = this.text;
      document.body.appendChild(selBox);
      selBox.focus();
      selBox.select();
      document.execCommand('copy');
      document.body.removeChild(selBox);
      this.toasterService.success('Copy to clipboard!');
  }
}
