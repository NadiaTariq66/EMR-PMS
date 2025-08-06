import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientStatementBatchListingComponent } from './patient-statement-batch-listing.component';

describe('PatientStatementBatchListingComponent', () => {
  let component: PatientStatementBatchListingComponent;
  let fixture: ComponentFixture<PatientStatementBatchListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientStatementBatchListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientStatementBatchListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
