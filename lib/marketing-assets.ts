export const MARKETING_ASSET_PATHS = {
  logo: "/manus-storage/dhobyexpert-dx-laundry-logo_bf4b0716.png",
  hero: "/manus-storage/dhobyexpert-textile-care-hero_eac51280.jpg",
  laundry: "/manus-storage/dhobyexpert-phase3-laundry-editorial_7bb63d9c.webp",
  dryCleaning: "/manus-storage/dhobyexpert-phase3-dry-cleaning-editorial_9bc54556.webp",
  pressing: "/manus-storage/dhobyexpert-phase3-iron-press-editorial_8d1cf63f.webp",
  premiumCare: "/manus-storage/dhobyexpert-phase3-premium-care-editorial_80f2cfee.webp",
} as const;

const LOCAL_DEVELOPMENT_ASSET_FALLBACKS: Record<string, string> = {
  "dhobyexpert-dx-laundry-logo_bf4b0716.png":
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663827739214/FcvCCCPDDMTOgIBG.png",
  "dhobyexpert-textile-care-hero_eac51280.jpg":
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663827739214/TTfVcnowksntydRF.jpg",
  // Development-only fallbacks retain the established no-credential local image path.
  // Production and managed previews resolve the Phase 3 originals above.
  "dhobyexpert-phase3-laundry-editorial_7bb63d9c.webp":
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663827739214/VPpnDKXRIJfWsuBU.jpg",
  "dhobyexpert-phase3-dry-cleaning-editorial_9bc54556.webp":
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663827739214/pqPXrFwAPHuNEcqS.jpg",
  "dhobyexpert-phase3-iron-press-editorial_8d1cf63f.webp":
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663827739214/EqhvEibiiNyrBvQQ.jpg",
  "dhobyexpert-phase3-premium-care-editorial_80f2cfee.webp":
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663827739214/TTfVcnowksntydRF.jpg",
};

export function getLocalDevelopmentAssetFallback(assetPath: string) {
  return LOCAL_DEVELOPMENT_ASSET_FALLBACKS[assetPath];
}
