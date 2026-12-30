import type { MonitoringConfig } from "./monitoring.types";
export function localParts(date: Date, timezone: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {timeZone:timezone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(date).map(p=>[p.type,p.value]));
  return {day:`${p.year}-${p.month}-${p.day}`,time:`${p.hour}:${p.minute}`};
}
export const shiftDay = (day: string, n: number) => new Date(Date.parse(`${day}T12:00:00Z`) + n*86400000).toISOString().slice(0,10);
// Resolve wall time without depending on the process timezone. A nonexistent DST
// minute advances to the first valid minute; a repeated minute uses its first instant.
export function wallInstant(day: string, time: string, timezone: string): Date {
  const target=Date.parse(`${day}T${time}:00Z`); let guess=target;
  for(let i=0;i<4;i++){const p=localParts(new Date(guess),timezone),shown=Date.parse(`${p.day}T${p.time}:00Z`);guess+=target-shown;}
  let candidate: number | undefined;
  for(let n=-180;n<=180;n++){const instant=guess+n*60000,p=localParts(new Date(instant),timezone);if(p.day===day && p.time>=time && (candidate===undefined || p.time<localParts(new Date(candidate),timezone).time))candidate=instant;}
  if(candidate===undefined)throw new Error("Cannot resolve scheduled wall time.");
  return new Date(candidate);
}
export function scheduledInstant(config: MonitoringConfig, now: Date, direction: "next" | "latest") {
  const today=localParts(now,config.timezone).day;
  for(let n=0;n<=8;n++){
    const day=shiftDay(today,direction==="next"?n:-n);
    if(config.frequency==="weekly" && new Date(`${day}T12:00:00Z`).getUTCDay()!==config.weekday)continue;
    const instant=wallInstant(day,config.time,config.timezone);
    if(direction==="next" ? instant>now : instant<=now)return instant;
  }
  throw new Error("Cannot resolve schedule.");
}
export function reportingWindow(now: Date, timezone: string, days: number, delay: number) {
  const endDate=shiftDay(localParts(now,timezone).day,-delay);
  return {startDate:shiftDay(endDate,1-days),endDate};
}
