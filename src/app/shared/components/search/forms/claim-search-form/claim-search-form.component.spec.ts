import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ClaimSearchFormComponent } from './claim-search-form.component';

describe('ClaimSearchFormComponent', () => {
  let component: ClaimSearchFormComponent;
  let fixture: ComponentFixture<ClaimSearchFormComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ClaimSearchFormComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ClaimSearchFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
