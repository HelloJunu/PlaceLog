export const HEADER_OPTIONS = (params: { solplaceLogId?: string }) => ({
    GLOBAL: {
        "/onboarding/login": { hasLogo: true, hasBack: false, title: "" },
        "/onboarding/signup": { hasLogo: false, hasBack: true, title: "회원가입" }, 
        "/solplace-logs": { hasLogo: false, hasBack: false, title: "플레이스" },
        "/solplace-logs/new": { hasLogo: false, hasBack: true, title: "플레이스 등록" },
        "/solplace-logs/new/map": { hasLogo: false, hasBack: true, title: "", isTransparent: true },
        "/mypages": { hasLogo: false, hasBack: false, title: "내 설정" },
        [`/solplace-logs/${params.solplaceLogId}/edit`]: { hasLogo: false, hasBack: true, title: "플레이스 수정" },
        [`/solplace-logs/${params.solplaceLogId}/edit/map`]: { hasLogo: false, hasBack: true, title: "", isTransparent: true },
    },

    LOCAL: {
        [`/solplace-logs/${params.solplaceLogId}`]: { hasLogo: false, hasBack: true, title: "", isTransparent: true },
    },
});