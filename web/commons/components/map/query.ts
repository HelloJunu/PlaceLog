export const SEOUL_CITY_HALL = { lat: 37.5662952, lng: 126.9779451 };

export interface PlaceQuery {
  name: string;
  content: string;
  address: string;
  lat: number;
  lng: number;
  hasLocation: boolean; // 좌표가 정해져 있는지 (false면 lat, lng는 서울시청 기본값)
}

// 지도 화면으로 넘길 값 (좌표가 정해지지 않았으면 lat, lng를 생략)
export interface PlaceQueryInput {
  name: string;
  content: string;
  address: string;
  lat?: number;
  lng?: number;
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
    hasLocation: valid,
  };
};

export const toQueryString = (values: PlaceQueryInput) => {
  const params = new URLSearchParams({
    name: values.name,
    content: values.content,
    address: values.address,
  });

  if (values.lat !== undefined && values.lng !== undefined) {
    params.set("lat", String(values.lat));
    params.set("lng", String(values.lng));
  }

  return params.toString();
};

// 지도 화면 주소 만들기 (redirect: 확정 후 돌아갈 경로)
export const buildMapUrl = (
  mapPath: string,
  redirect: string,
  values: PlaceQueryInput
) =>
  `${mapPath}?${toQueryString(values)}&redirect=${encodeURIComponent(redirect)}`;

// 외부 주소로 보내지 않도록 내부 경로만 허용
export const sanitizeRedirect = (
  value: string | null,
  fallback = "/solplace-logs"
) =>
  value && value.startsWith("/") && !value.startsWith("//") ? value : fallback;