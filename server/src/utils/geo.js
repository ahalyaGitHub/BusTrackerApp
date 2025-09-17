// simple haversine
function toRad(value) {
  return (value * Math.PI) / 180;
}
function haversineDistanceKm(a, b) {
  const R = 6371; // km
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat/2);
  const sinDLon = Math.sin(dLon/2);
  const aHarv = sinDLat*sinDLat + sinDLon*sinDLon * Math.cos(lat1)*Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(aHarv), Math.sqrt(1-aHarv));
  return R * c;
}

function estimateEtaMinutes(distanceKm, avgSpeedKmph) {
  if (!avgSpeedKmph || avgSpeedKmph <= 0) avgSpeedKmph = 20;
  const hours = distanceKm / avgSpeedKmph;
  return Math.round(hours * 60);
}

module.exports = { haversineDistanceKm, estimateEtaMinutes };
