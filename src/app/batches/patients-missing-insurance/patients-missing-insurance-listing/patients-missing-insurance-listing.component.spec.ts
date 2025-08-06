import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientsMissingInsuranceListingComponent } from './patients-missing-insurance-listing.component';

describe('PatientsMissingInsuranceListingComponent', () => {
  let component: PatientsMissingInsuranceListingComponent;
  let fixture: ComponentFixture<PatientsMissingInsuranceListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientsMissingInsuranceListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientsMissingInsuranceListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
