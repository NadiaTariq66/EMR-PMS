import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BillingSummaryReportComponent } from './billing-summary-report.component';

describe('BillingSummaryReportComponent', () => {
  let component: BillingSummaryReportComponent;
  let fixture: ComponentFixture<BillingSummaryReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BillingSummaryReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BillingSummaryReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
