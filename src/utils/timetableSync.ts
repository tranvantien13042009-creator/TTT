import { TeacherClass, TeacherTimetableSlot } from '../types';

export function getSlotsForClass(
  className: string,
  slots: TeacherTimetableSlot[]
): TeacherTimetableSlot[] {
  const target = className.trim().toLowerCase();
  if (!target || !Array.isArray(slots)) return [];

  const exact = slots.filter((s) => s.className.trim().toLowerCase() === target);
  if (exact.length > 0) {
    return [...exact].sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.periodStart - b.periodStart);
  }

  return slots
    .filter((s) => {
      const slotName = s.className.trim().toLowerCase();
      return slotName && (slotName.includes(target) || target.includes(slotName));
    })
    .sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.periodStart - b.periodStart);
}

export function formatClassRoomSummary(slots: TeacherTimetableSlot[]): string {
  if (!slots || slots.length === 0) return '';

  const sorted = [...slots].sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.periodStart - b.periodStart);
  const validEntries = sorted
    .map((s) => ({
      dayOfWeek: s.dayOfWeek,
      session: s.session,
      room: (s.room || '').trim()
    }))
    .filter((entry) => Boolean(entry.room));

  if (validEntries.length === 0) return '';

  const uniqueRooms: string[] = [];
  const seenLower = new Set<string>();
  for (const entry of validEntries) {
    const key = entry.room.toLowerCase();
    if (!seenLower.has(key)) {
      seenLower.add(key);
      uniqueRooms.push(entry.room);
    }
  }

  if (uniqueRooms.length === 1) {
    return uniqueRooms[0];
  }

  const seenDayRoom = new Set<string>();
  const labeled: string[] = [];
  for (const entry of validEntries) {
    const pairKey = `${entry.dayOfWeek}:${entry.room.toLowerCase()}`;
    if (seenDayRoom.has(pairKey)) continue;
    seenDayRoom.add(pairKey);
    labeled.push(`${entry.room} (T${entry.dayOfWeek})`);
  }

  return labeled.join(', ');
}

function formatPeriodRange(slot: TeacherTimetableSlot): string {
  const start = slot.periodStart;
  const count = Math.max(1, slot.periodCount || 1);
  const end = start + count - 1;
  if (start >= 6) {
    const aStart = start - 5;
    const aEnd = end - 5;
    return aStart === aEnd ? `Tiết ${aStart} chiều` : `Tiết ${aStart}-${aEnd} chiều`;
  }
  return start === end ? `Tiết ${start}` : `Tiết ${start}-${end}`;
}

export function formatClassScheduleSummary(slots: TeacherTimetableSlot[]): string {
  if (!slots || slots.length === 0) return '';

  const sorted = [...slots].sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.periodStart - b.periodStart);
  const periodGroups = new Map<string, number[]>();

  for (const slot of sorted) {
    const pLabel = formatPeriodRange(slot);
    const existingDays = periodGroups.get(pLabel) || [];
    if (!existingDays.includes(slot.dayOfWeek)) {
      existingDays.push(slot.dayOfWeek);
    }
    periodGroups.set(pLabel, existingDays);
  }

  if (periodGroups.size === 1) {
    const [[pLabel, days]] = Array.from(periodGroups.entries());
    const daysText = days.map((d) => `Thứ ${d}`).join(', ');
    return `${daysText} (${pLabel})`;
  }

  const seenDayPeriod = new Set<string>();
  const parts: string[] = [];
  for (const slot of sorted) {
    const pLabel = formatPeriodRange(slot);
    const key = `${slot.dayOfWeek}:${pLabel}`;
    if (seenDayPeriod.has(key)) continue;
    seenDayPeriod.add(key);
    parts.push(`Thứ ${slot.dayOfWeek} (${pLabel})`);
  }

  return parts.join(', ');
}

export function syncClassesWithTimetable(
  classes: TeacherClass[],
  slots: TeacherTimetableSlot[]
): TeacherClass[] {
  if (!Array.isArray(classes) || !Array.isArray(slots) || slots.length === 0) {
    return classes;
  }

  return classes.map((cls) => {
    const matchedSlots = getSlotsForClass(cls.name, slots);
    if (matchedSlots.length === 0) return cls;

    const nextRoom = formatClassRoomSummary(matchedSlots) || cls.room;
    const nextSchedule = formatClassScheduleSummary(matchedSlots) || cls.schedule;

    if (nextRoom === cls.room && nextSchedule === cls.schedule) {
      return cls;
    }

    return {
      ...cls,
      room: nextRoom,
      schedule: nextSchedule
    };
  });
}
