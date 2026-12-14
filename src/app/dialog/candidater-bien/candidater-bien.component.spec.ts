import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CandidaterBienComponent } from './candidater-bien.component';

describe('CandidaterBienComponent', () => {
  let component: CandidaterBienComponent;
  let fixture: ComponentFixture<CandidaterBienComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CandidaterBienComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CandidaterBienComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
