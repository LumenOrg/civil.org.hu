export interface Position {
  latitude: number;
  longitude: number;
}

export function distanceKm(left: Position, right: Position): number {
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const lat = radians(right.latitude - left.latitude);
  const lon = radians(right.longitude - left.longitude);
  const arc = Math.sin(lat / 2) ** 2
    + Math.cos(radians(left.latitude)) * Math.cos(radians(right.latitude)) * Math.sin(lon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(arc)));
}
