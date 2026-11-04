import { create } from "zustand";

export const MAX_CONTENT_LENGTH = 100;

export interface Location {
  address: string;
  lat: number;
  lng: number;
}

export interface PreviewImage {
  id: string;
  file: File;
  preview: string;
}

// 서울시청 기본 좌표
export const DEFAULT_LOCATION: Location = {
  address: "",
  lat: 37.5662952,
  lng: 126.9779451,
};

const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

interface SolplaceLogsNewState {
  images: PreviewImage[];
  name: string;
  content: string;
  location: Location;

  addImages: (files: File[]) => void;
  removeImage: (id: string) => void;
  setName: (name: string) => void;
  setContent: (content: string) => void;
  setLocation: (location: Location) => void;
  reset: () => void;
}

export const useSolplaceLogsNewStore = create<SolplaceLogsNewState>(
  (set, get) => ({
    images: [],
    name: "",
    content: "",
    location: DEFAULT_LOCATION,

    addImages: (files) =>
      set((state) => ({
        images: [
          ...state.images,
          ...files.map((file) => ({
            id: createId(),
            file,
            preview: URL.createObjectURL(file),
          })),
        ],
      })),

    removeImage: (id) => {
      const target = get().images.find((image) => image.id === id);
      if (target) URL.revokeObjectURL(target.preview);

      set((state) => ({
        images: state.images.filter((image) => image.id !== id),
      }));
    },

    setName: (name) => set({ name }),
    setContent: (content) =>
      set({ content: content.slice(0, MAX_CONTENT_LENGTH) }),
    setLocation: (location) => set({ location }),

    // 등록이 끝났을 때 호출 (미리보기 URL도 정리)
    reset: () => {
      get().images.forEach((image) => URL.revokeObjectURL(image.preview));
      set({ images: [], name: "", content: "", location: DEFAULT_LOCATION });
    },
  })
);