import dayjs from 'dayjs';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Datepicker } from './datepicker';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';

describe('Datepicker', () => {
  let component: Datepicker;
  let fixture: ComponentFixture<Datepicker>;

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [Datepicker, NgxDaterangepickerMd.forRoot()]
    })
      .compileComponents();

    fixture = TestBed.createComponent(Datepicker);
    component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.selectedRange, 'emit');
    spyOn(component.rangepicker, 'clear');
    spyOn(component.rangepicker, 'updateCalendars');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit dates when event onRangeSelected occurs', () => {
    component.onRangeSelected({ startDate: dayjs('2026-12-25'), endDate: dayjs('2026-12-31') });
    expect(component.selectedRange.emit).toHaveBeenCalledWith({
      startDate: dayjs('2026-12-25').startOf('day').toDate(),
      endDate: dayjs('2026-12-31').startOf('day').toDate()
    })
  });

  it('should call rangepicker clear and updateCalendars on clearSelection', () => {
    component.clearSelection();
    expect(component.rangepicker.clear).toHaveBeenCalled();
    expect(component.rangepicker.updateCalendars).toHaveBeenCalled();
  });
});
