// 列表、推荐、地图和独立店铺页使用相同的距离和排序规则。
export function haversineMeters(a, b) {
  const toRad = (d) => (d * Math.PI) / 180;
  const h = Math.sin(toRad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(toRad(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371000 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function distance(place, anchor, t) {
  if (place.atAnchor === anchor.id) return { mode: 'walk', minutes: 0, label: t('onSite') };
  const walk = (minutes) => ({ mode: 'walk', minutes, label: t('walkLabel', { m: minutes }) });
  const drive = (minutes) => ({ mode: 'drive', minutes, label: t('driveLabel', { m: minutes }) });
  if (anchor.id === 'dorm') {
    if (place.verifiedWalkMinFromDorm != null && place.verifiedWalkMinFromDorm <= 30) return walk(place.verifiedWalkMinFromDorm);
    if (place.driveMinFromDorm != null) return drive(place.driveMinFromDorm);
    if (place.verifiedWalkMinFromDorm != null) return walk(place.verifiedWalkMinFromDorm);
  }
  const roadMeters = haversineMeters(anchor, place) * 1.32;
  const minutes = Math.max(1, Math.round(roadMeters / 78));
  return minutes <= 35 ? walk(minutes) : drive(Math.max(4, Math.round((roadMeters / 1000 / 28) * 60)));
}

export function sortedPlaces(places, anchor, t, isPhoto) {
  const distances = new Map(places.map((place) => [place.id, distance(place, anchor, t)]));
  return places.toSorted((a, b) => {
    const photoFirst = Number(isPhoto(b)) - Number(isPhoto(a));
    if (photoFirst) return photoFirst;
    const da = distances.get(a.id);
    const db = distances.get(b.id);
    if (da.mode !== db.mode) return da.mode === 'walk' ? -1 : 1;
    return b.tier - a.tier || da.minutes - db.minutes;
  });
}
