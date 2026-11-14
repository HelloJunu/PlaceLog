export const SEOUL_CITY_HALL = { lat: 37.5662952, lng: 126.9779451 };

export interface PlaceQuery {
  name: string;
  content: string;
  address: string;
  lat: number;
  lng: number;
}

interface ParamReader {
  get(name: string): string | null;
}

// 쿼리스트링 → 값 (좌표가 없거나 잘못되면 서울시청)
export const readPlaceQuery = (params: ParamReader): PlaceQuery => {
  const rawLat = params.get("lat");
  const rawLng = params.get("lng");
  const lat = Number(rawLat);
  const lng = Number(rawLng);
  const valid =
    rawLat !== null &&
    rawLng !== null &&
    Number.isFinite(lat) &&
    Number.isFinite(lng);

  return {
    name: params.get("name") ?? "",
    content: params.get("content") ?? "",
    address: params.get("address") ?? "",
    lat: valid ? lat : SEOUL_CITY_HALL.lat,
    lng: valid ? lng : SEOUL_CITY_HALL.lng,
  };
};

export const toQueryString = (values: PlaceQuery) =>
  new URLSearchParams({
    name: values.name,
    content: values.content,
    address: values.address,
    lat: String(values.lat),
    lng: String(values.lng),
  }).toString();

// 지도 화면 주소 만들기 (redirect: 확정 후 돌아갈 경로)
export const buildMapUrl = (
  mapPath: string,
  redirect: string,
  values: PlaceQuery
) => `${mapPath}?${toQueryString(values)}&redirect=${encodeURIComponent(redirect)}`;

// 외부 주소로 보내지 않도록 내부 경로만 허용
export const sanitizeRedirect = (value: string | null, fallback = "/solplace-logs") =>
  value && value.startsWith("/") && !value.startsWith("//") ? value : fallback;