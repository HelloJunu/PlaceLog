import { create } from "zustand";

export const MAX_CONTENT_LENGTH = 100;

export interface EditImage {
  id: string;
  src: string; // 기존 사진은 서버 주소, 새 사진은 미리보기용 blob 주소
  file?: File; // 새로 추가한 사진만 있음
}

export interface EditLocation {
  address: string;
  lat: number;
  lng: number;
}

interface InitialLog {
  id: string;
  name: string;
  content: string;
  address: string;
  lat: number;
  lng: number;
  images: string[];
}

// 서울시청 기본 좌표
export const DEFAULT_LOCATION: EditLocation = {
  address: "서울특별시 중구 세종대로 110",
  lat: 37.5662952,
  lng: 126.9779451,
};

const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

// 새로 추가한 사진의 미리보기 주소 해제
const revoke = (images: EditImage[]) =>
  images.forEach((image) => {
    if (image.file) URL.revokeObjectURL(image.src);
  });

interface EditState {
  logId: string | null;
  images: EditImage[];
  name: string;
  content: string;
  location: EditLocation;
  isPickingLocation: boolean; // 지도 화면에 다녀오는 중인지

  init: (log: InitialLog) => void;
  startPickingLocation: () => void;
  finishPickingLocation: () => void;
  addImages: (files: File[]) => void;
  removeImage: (id: string) => void;
  setName: (name: string) => void;
  setContent: (content: string) => void;
  setLocation: (location: EditLocation) => void;
  reset: () => void;
}

const EMPTY = {
  logId: null,
  images: [] as EditImage[],
  name: "",
  content: "",
  location: DEFAULT_LOCATION,
  isPickingLocation: false,
};

export const useSolplaceLogsEditStore = create<EditState>((set, get) => ({
  ...EMPTY,

  // 등록했던 값을 초기값으로 채움
  init: (log) =>
    set({
      logId: log.id,
      name: log.name,
      content: log.content.slice(0, MAX_CONTENT_LENGTH),
      location: { address: log.address, lat: log.lat, lng: log.lng },
      images: log.images.map((src, index) => ({
        id: `origin-${index}`,
        src,
      })),
      isPickingLocation: false,
    }),

  startPickingLocation: () => set({ isPickingLocation: true }),
  finishPickingLocation: () => set({ isPickingLocation: false }),

  addImages: (files) =>
    set((state) => ({
      images: [
        ...state.images,
        ...files.map((file) => ({
          id: createId(),
          src: URL.createObjectURL(file),
          file,
        })),
      ],
    })),

  removeImage: (id) => {
    const target = get().images.find((image) => image.id === id);
    if (target?.file) URL.revokeObjectURL(target.src);

    set((state) => ({
      images: state.images.filter((image) => image.id !== id),
    }));
  },

  setName: (name) => set({ name }),
  setContent: (content) =>
    set({ content: content.slice(0, MAX_CONTENT_LENGTH) }),
  setLocation: (location) => set({ location }),

  reset: () => {
    revoke(get().images);
    set(EMPTY);
  },
}));