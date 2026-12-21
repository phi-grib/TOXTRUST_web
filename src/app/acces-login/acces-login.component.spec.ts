import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccesLoginComponent } from './acces-login.component';

describe('AccesLoginComponent', () => {
  let component: AccesLoginComponent;
  let fixture: ComponentFixture<AccesLoginComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccesLoginComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AccesLoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
