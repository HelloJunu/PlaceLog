export interface SolplaceLog {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  content: string;
  images: string[];
}

// 서울시청 (지도 기본 좌표)
export const SEOUL_CITY_HALL = { lat: 37.5662952, lng: 126.9779451 };

// TODO: 실제 사진 경로로 교체 (public/images 아래 파일)
// const PLACEHOLDER = "/images/logo.png";

const COLORS = ["#e57373", "#64b5f6", "#81c784", "#ffb74d", "#ba68c8"];

const makeSlide = (n: number, color: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800">
      <rect width="600" height="800" fill="${color}"/>
      <text x="50%" y="50%" font-size="160" fill="#fff" text-anchor="middle"
            dominant-baseline="middle" font-family="sans-serif">${n}</text>
    </svg>`
  )}`;

export function getMockSolplaceLog(id: string): SolplaceLog {
  return {
    id,
    name: "Bramble & Brioche 한남점",
    address: "서울특별시 용산구 이태원로49길 24-14",
    ...SEOUL_CITY_HALL,
    content: [
      "Bramble & Brioche는 하루를 천천히 시작하고 싶은 사람들을 위한 아늑한 브런치 카페예요. 바쁜 일상에서 잠깐 벗어나, 따뜻한 공간에서 여유를 느끼고 싶다면 이곳이 제격이에요.",
      "이곳에서는 누구든 부담 없이 와서 편하게 시간을 보낼 수 있어요. 혼자 책을 읽거나 친구와 담소를 나누기에도 딱 좋죠. 브리오슈는 매일 신선하게 구워지고, 상큼한 브램블 베리 잼과 함께라면 기분까지 상쾌해질 거예요.",
      "특별할 것 없는 평범한 하루를 조금 더 특별하게 만들고 싶을 때, Bramble & Brioche가 그 순간을 채워줄 거예요. 인테리어도 감성적이고 따뜻해서, 그냥 앉아 있기만 해도 힐링되는 공간이에요.",
      "언제든지 오세요. 이곳에서 당신만의 시간을 편안하게 즐길 수 있어요. 따뜻한 브런치 한 접시가 기다리고 있어요.",
    ].join("\n\n"),
    images: COLORS.map((color, index) => makeSlide(index + 1, color)),
  };
}