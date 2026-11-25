import { gql } from "@apollo/client";

// 수정 화면이 쓰는 값
export interface EditLog {
  id: string;
  title: string;
  contents: string;
  address: string;
  lat?: number; // 서버에 위치가 없으면 없음
  lng?: number;
  images: string[]; // 서버에 저장된 원래 값 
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

export interface FetchSolplaceLogForEditData {
  fetchSolplaceLog: SolplaceLogData;
}

export interface FetchSolplaceLogForEditVariables {
  id: string;
}

export const FETCH_SOLPLACE_LOG_FOR_EDIT = gql`
  query fetchSolplaceLogForEdit($id: ID!) {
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

// 서버 값 → 화면 값 (위치가 없으면 lat, lng를 비워 둠)
export const toEditLog = (log: SolplaceLogData): EditLog => ({
  id: log.id,
  title: log.title,
  contents: log.contents,
  address: log.address ?? "",
  lat: log.lat ?? undefined,
  lng: log.lng ?? undefined,
  images: log.images ?? [],
});

// 응답에 상세 화면이 쓰는 필드를 모두 넣어서, 수정 후 상세와 캐시가 바로 최신이 되게 함
export const UPDATE_SOLPLACE_LOG = gql`
  mutation updateSolplaceLog(
    $id: ID!
    $updateSolplaceLogInput: UpdateSolplaceLogInput!
  ) {
    updateSolplaceLog(
      id: $id
      updateSolplaceLogInput: $updateSolplaceLogInput
    ) {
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

export interface UpdateSolplaceLogVariables {
  id: string;
  updateSolplaceLogInput: {
    title?: string;
    contents?: string;
    images?: string[];
    address?: string;
    lat?: number;
    lng?: number;
  };
}

export interface UpdateSolplaceLogData {
  updateSolplaceLog: { id: string };
}