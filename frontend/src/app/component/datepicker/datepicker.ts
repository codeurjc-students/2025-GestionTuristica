import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { DaterangepickerComponent, NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { ReservedRange } from '../../services/reservation.service';
import dayjs, { Dayjs } from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';

dayjs.extend(isoWeek);
@Component({
  selector: 'app-datepicker',
  imports: [NgxDaterangepickerMd],
  templateUrl: './datepicker.html',
  styleUrl: './datepicker.scss',
})
export class Datepicker {

  @ViewChild(DaterangepickerComponent) rangepicker!: DaterangepickerComponent;

  @Input() reservedDates: ReservedRange[] = [];

  @Output() selectedRange = new EventEmitter<ReservedRange>();

  selectedStartDate?: Dayjs;
  selectedEndDate?: Dayjs;
  minDate = dayjs();
  showpicker = true;

  customDate = (date: Dayjs): string | boolean => {
    const isReserved = (this.reservedDates.some(range =>
      date.isAfter(dayjs(range.startDate).endOf('day'), 'day') && date.isBefore(dayjs(range.endDate).endOf('day'), 'day')
    ))

    return isReserved ? 'reserved' : false;
  }

  customDateInfo = this.customDate as (date: Dayjs) => boolean;

  onRangeSelected(event: { startDate: Dayjs, endDate: Dayjs }) {
    if (!event.startDate || !event.endDate)
      return;
    this.selectedStartDate = event.startDate;
    this.selectedEndDate = event.endDate;
    this.selectedRange.emit({
      startDate: dayjs(event.startDate).startOf('day').toDate(),
      endDate: dayjs(event.endDate).startOf('day').toDate()
    })
  }

  clearSelection() {
    this.rangepicker.clear();
    this.rangepicker.updateCalendars();
  }
}
