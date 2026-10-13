export const HEADER_OPTIONS = (params: { id?: string }) => ({
    GLOBAL: {
        "/solplace-logs/new": {hasLogo: false, hasBack: true, title: "플레이스 등록"}
    },

    LOCAL: {
        [`/solplace-logs/${params.id}`]: {hasLogo: false, hasBack: false, title: ""}
    }
})
