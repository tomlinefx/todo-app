export function pad(n: number): string {
  return String(n).padStart(2, '0')
}

export function formatDateForDisplay(date: Date): string {
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

export function formatDateForFilename(date: Date): string {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`
}

export function formatDateTimeForFilename(date: Date): string {
  return `${formatDateForFilename(date)}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
}
