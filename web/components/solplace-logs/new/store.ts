import { create } from "zustand";

export interface PreviewImage {
  id: string;
  file: File;
  preview: string;
}

const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

interface SolplaceLogsNewState {
  images: PreviewImage[];
  addImages: (files: File[]) => void;
  removeImage: (id: string) => void;
  reset: () => void;
}

export const useSolplaceLogsNewStore = create<SolplaceLogsNewState>(
  (set, get) => ({
    images: [],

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

    // 등록이 끝났을 때 호출
    reset: () => {
      get().images.forEach((image) => URL.revokeObjectURL(image.preview));
      set({ images: [] });
    },
  })
);