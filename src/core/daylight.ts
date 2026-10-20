// Beijing daylight uses the same public-domain solar model by Paul Schlyter
// as PHP date_sun_info. See the timelib attribution in docs/typescript-migration.md.
const rad = Math.PI / 180;
const deg = 180 / Math.PI;
const longitude = 116.4074;
const latitude = 39.9042;
const beijingOffset = 8 * 3600;
const sin = (value: number) => Math.sin(value * rad);
const cos = (value: number) => Math.cos(value * rad);
const revolution = (value: number) => value - 360 * Math.floor(value * (1 / 360));
const signedRevolution = (value: number) => value - 360 * Math.floor(value * (1 / 360) + 0.5);

export function beijingDaylight(civilTime: string) {
  const midnight = Date.parse(civilTime.slice(0, 10) + 'T00:00:00Z') / 1000;
  const d = (midnight / 86400 + 2440587.5) - 2451545 + 2 - longitude / 360;
  const sidereal = revolution(revolution((180 + 356.0470 + 282.9404)
    + (0.9856002585 + 4.70935e-5) * d) + 180 + longitude);
  const anomaly = revolution(356.0470 + 0.9856002585 * d);
  const eccentricity = 0.016709 - 1.151e-9 * d;
  const eccentricAnomaly = anomaly + eccentricity * deg * sin(anomaly) * (1 + eccentricity * cos(anomaly));
  const orbitX = cos(eccentricAnomaly) - eccentricity;
  const orbitY = Math.sqrt(1 - eccentricity * eccentricity) * sin(eccentricAnomaly);
  const radius = Math.sqrt(orbitX * orbitX + orbitY * orbitY);
  let ecliptic = deg * Math.atan2(orbitY, orbitX) + (282.9404 + 4.70935e-5 * d);
  if (ecliptic >= 360) ecliptic -= 360;
  const x = radius * cos(ecliptic);
  const planeY = radius * sin(ecliptic);
  const obliquity = 23.4393 - 3.563e-7 * d;
  const y = planeY * cos(obliquity);
  const z = planeY * sin(obliquity);
  const rightAscension = deg * Math.atan2(y, x);
  const declination = deg * Math.atan2(z, Math.sqrt(x * x + y * y));
  const transit = 12 - signedRevolution(sidereal - rightAscension) / 15;
  const altitude = -35 / 60 - 0.2666 / radius;
  const cosine = (sin(altitude) - sin(latitude) * sin(declination)) / (cos(latitude) * cos(declination));
  if (Math.abs(cosine) >= 1) throw new RangeError('无法计算北京当日的日出日落。');
  const arc = (deg * Math.acos(cosine)) / 15;
  const rise = Math.trunc((transit - arc) * 3600 + midnight);
  const set = Math.trunc((transit + arc) * 3600 + midnight);
  const instant = Date.parse(civilTime.replace(' ', 'T') + '+08:00') / 1000;
  const format = (unix: number) => new Date((unix + beijingOffset) * 1000).toISOString().slice(0, 19).replace('T', ' ');
  return {
    guirenPeriod: instant >= rise && instant < set ? 'day' as const : 'night' as const,
    sunrise: format(rise),
    sunset: format(set),
  };
}
