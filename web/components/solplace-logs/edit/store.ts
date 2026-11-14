import { create } from "zustand";

export const MAX_CONTENT_LENGTH = 100;

export interface EditImage {
  id: string;
  src: string; // 기존 사진은 서버 주소, 새 사진은 미리보기용 blob 주소
  file?: File; // 새로 추가한 사진만 있음
}

const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const revoke = (images: EditImage[]) =>
  images.forEach((image) => {
    if (image.file) URL.revokeObjectURL(image.src);
  });

interface EditState {
  logId: string | null;
  images: EditImage[];
  isPickingLocation: boolean; // 지도 화면에 다녀오는 중인지

  init: (logId: string, images: string[]) => void;
  startPickingLocation: () => void;
  finishPickingLocation: () => void;
  addImages: (files: File[]) => void;
  removeImage: (id: string) => void;
  reset: () => void;
}

export const useSolplaceLogsEditStore = create<EditState>((set, get) => ({
  logId: null,
  images: [],
  isPickingLocation: false,

  init: (logId, images) =>
    set({
      logId,
      images: images.map((src, index) => ({ id: `origin-${index}`, src })),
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

  reset: () => {
    revoke(get().images);
    set({ logId: null, images: [], isPickingLocation: false });
  },
}));