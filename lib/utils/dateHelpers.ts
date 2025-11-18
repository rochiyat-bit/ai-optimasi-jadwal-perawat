import { format, addDays, differenceInHours, parse, isAfter, isBefore, isEqual } from 'date-fns';

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'yyyy-MM-dd');
}

export function formatTime(time: string): string {
  return time;
}

export function getDayOfWeek(date: Date | string): number {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.getDay(); // 0 = Sunday, 6 = Saturday
}

export function getDatesBetween(startDate: string, endDate: string): string[] {
  const dates: string[] = [];
  let currentDate = new Date(startDate);
  const end = new Date(endDate);

  while (currentDate <= end) {
    dates.push(formatDate(currentDate));
    currentDate = addDays(currentDate, 1);
  }

  return dates;
}

export function calculateHoursBetween(
  date1: string,
  time1: string,
  date2: string,
  time2: string
): number {
  try {
    const datetime1 = new Date(`${date1}T${time1}`);
    let datetime2 = new Date(`${date2}T${time2}`);

    // Handle overnight shifts (when end time is before start time)
    if (datetime2 < datetime1) {
      datetime2 = addDays(datetime2, 1);
    }

    return differenceInHours(datetime2, datetime1);
  } catch (error) {
    console.error('Error calculating hours between dates:', error);
    return 0;
  }
}

export function addHoursToDateTime(date: string, time: string, hours: number): {
  date: string;
  time: string;
} {
  try {
    let datetime = new Date(`${date}T${time}`);
    datetime = new Date(datetime.getTime() + hours * 60 * 60 * 1000);

    return {
      date: formatDate(datetime),
      time: format(datetime, 'HH:mm:ss')
    };
  } catch (error) {
    console.error('Error adding hours to datetime:', error);
    return { date, time };
  }
}

export function getEndDateTime(date: string, startTime: string, durationHours: number): {
  date: string;
  time: string;
} {
  return addHoursToDateTime(date, startTime, durationHours);
}

export function isDateInRange(date: string, startDate: string, endDate: string): boolean {
  const d = new Date(date);
  const start = new Date(startDate);
  const end = new Date(endDate);

  return (isAfter(d, start) || isEqual(d, start)) && (isBefore(d, end) || isEqual(d, end));
}

export function sortDatesAscending(dates: string[]): string[] {
  return dates.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
}

export function isSameDate(date1: string, date2: string): boolean {
  return formatDate(date1) === formatDate(date2);
}
