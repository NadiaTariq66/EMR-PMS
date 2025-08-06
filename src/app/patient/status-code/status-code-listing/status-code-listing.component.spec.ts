import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StatusCodeListingComponent } from './status-code-listing.component';

describe('StatusCodeListingComponent', () => {
  let component: StatusCodeListingComponent;
  let fixture: ComponentFixture<StatusCodeListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StatusCodeListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StatusCodeListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
