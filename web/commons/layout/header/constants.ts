export const HEADER_OPTIONS = (params: { solplaceLogId?: string }) => ({
    GLOBAL: {
        "/solplace-logs/new": {hasLogo: false, hasBack: true, title: "플레이스 등록"},
        "/solplace-logs/new/map": { hasLogo: false, hasBack: true, title: "", isTransparent: true },
        [`/solplace-logs/${params.solplaceLogId}/edit`]: {
            hasLogo: false, hasBack: true, title: "플레이스 수정",
        },
        [`/solplace-logs/${params.solplaceLogId}/edit/map`]: {
            hasLogo: false, hasBack: true, title: "", isTransparent: true,
        },
        "/solplace-logs": { hasLogo: false, hasBack: false, title: "플레이스" },
    },

    LOCAL: {
        [`/solplace-logs/${params.solplaceLogId}`]: {hasLogo: false, hasBack: true, title: "", isTransparent: true}
    }
})
