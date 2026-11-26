import { gql } from "@apollo/client";
import { SEOUL_CITY_HALL } from "@/commons/components/map/query";
import { toImageUrl } from "@/commons/libraries/imageUrl";

// 상세 화면이 쓰는 값
export interface SolplaceLogDetail {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  content: string;
  images: string[];
}

interface SolplaceLogData {
  id: string;
  title: string;
  contents: string;
  address: string | null;
  lat: number | null;
  lng: number | null;
  addressCity: string | null;
  addressTown: string | null;
  images: string[];
}

export interface FetchSolplaceLogData {
  fetchSolplaceLog: SolplaceLogData;
}

export interface FetchSolplaceLogVariables {
  id: string;
}

export const FETCH_SOLPLACE_LOG = gql`
  query fetchSolplaceLog($id: ID!) {
    fetchSolplaceLog(id: $id) {
      id
      title
      contents
      address
      lat
      lng
      addressCity
      addressTown
      images
    }
  }
`;

// 서버 값 → 화면 값 (위치가 없으면 서울시청)
export const toDetail = (log: SolplaceLogData): SolplaceLogDetail => ({
  id: log.id,
  name: log.title,
  address:
    log.address ||
    [log.addressCity, log.addressTown].filter(Boolean).join(" "),
  lat: log.lat ?? SEOUL_CITY_HALL.lat,
  lng: log.lng ?? SEOUL_CITY_HALL.lng,
  content: log.contents,
  images: (log.images ?? []).map(toImageUrl).filter(Boolean),
});

// ───────── 삭제 ─────────
export const DELETE_SOLPLACE_LOG = gql`
  mutation deleteSolplaceLog($id: ID!) {
    deleteSolplaceLog(id: $id)
  }
`;

export interface DeleteSolplaceLogVariables {
  id: string;
}

export interface DeleteSolplaceLogData {
  deleteSolplaceLog: boolean;
}