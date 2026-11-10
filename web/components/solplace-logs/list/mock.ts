export interface SolplaceLogItem {
  id: string;
  name: string;
  description: string;
  address: string; // 목록에는 시/구까지만 표시
  image: string;
}

// 전체 개수. 0으로 바꾸면 빈 화면, 23이면 3페이지로 무한 스크롤 확인
const TOTAL = 23;

const COLORS = ["#e57373", "#64b5f6", "#81c784", "#ffb74d", "#ba68c8", "#4db6ac"];

// 테스트용 번호가 적힌 색 이미지 (실제 사진 주소로 교체)
const makeImage = (n: number, color: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800">
      <rect width="600" height="800" fill="${color}"/>
      <text x="50%" y="50%" font-size="160" fill="#fff" text-anchor="middle"
            dominant-baseline="middle" font-family="sans-serif">${n}</text>
    </svg>`
  )}`;

const TEMPLATES = [
  {
    name: "Bramble & Brioche 한남점",
    description: "한국에서 느낄 수 없었던 따뜻하고 아늑한 브런치 카페예요.",
    address: "서울시 용산구",
  },
  {
    name: "오브레크 경주",
    description: "티라미수에 맛보다 더 어울리는 분위기가 좋은 디저트 카페.",
    address: "경북 경주시",
  },
  {
    name: "미드나잇 딤섬",
    description: "너무 편안한 분위기의 딤섬 전문점이에요.",
    address: "서울시 성동구",
  },
  {
    name: "모찌 비주",
    description: "세상에 없던 쫀득한 식감의 수제 모찌 가게.",
    address: "서울시 마포구",
  },
];

const makeItem = (index: number): SolplaceLogItem => {
  const template = TEMPLATES[index % TEMPLATES.length];
  return {
    id: String(index + 1),
    ...template,
    image: makeImage(index + 1, COLORS[index % COLORS.length]),
  };
};

// TODO: 서버 연결 시 API 호출로 교체 (page: 0부터 시작)
export async function fetchSolplaceLogs(
  page: number,
  size: number
): Promise<{ items: SolplaceLogItem[]; hasNext: boolean }> {
  await new Promise((resolve) => setTimeout(resolve, 500)); // 로딩 확인용 지연

  const start = page * size;
  const count = Math.max(0, Math.min(size, TOTAL - start));

  return {
    items: Array.from({ length: count }, (_, i) => makeItem(start + i)),
    hasNext: start + size < TOTAL,
  };
}