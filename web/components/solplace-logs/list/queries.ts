import { gql } from "@apollo/client";
import { toImageUrl } from "@/commons/libraries/imageUrl";

// 카드 한 장에 필요한 값
export interface SolplaceLogItem {
  id: string;
  name: string;
  description: string;
  address: string; // 목록에는 시/구까지만 표시
  image: string;
}

interface SolplaceLogData {
  id: string;
  title: string;
  contents: string;
  address: string | null;
  addressCity: string | null;
  addressTown: string | null;
  images: string[];
}

export interface FetchSolplaceLogsData {
  fetchSolplaceLogs: SolplaceLogData[];
}

export interface FetchSolplaceLogsVariables {
  page: number;
}

export const FETCH_SOLPLACE_LOGS = gql`
  query fetchSolplaceLogs($page: Int) {
    fetchSolplaceLogs(page: $page) {
      id
      title
      contents
      address
      addressCity
      addressTown
      images
    }
  }
`;

// 서버 값 → 카드 값
export const toItem = (log: SolplaceLogData): SolplaceLogItem => ({
  id: log.id,
  name: log.title,
  description: log.contents,
  address:
    [log.addressCity, log.addressTown].filter(Boolean).join(" ") ||
    log.address ||
    "",
  image: toImageUrl(log.images?.[0]),
});