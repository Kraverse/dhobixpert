export const MARKETING_ASSET_PATHS = {
  logo: "/manus-storage/dhobyexpert-dx-laundry-logo_bf4b0716.png",
  hero: "/manus-storage/dhobyexpert-textile-care-hero_eac51280.jpg",
  laundry: "/manus-storage/foldingdhobixpert_a732839c.png",
  dryCleaning: "/manus-storage/drycleaningdh_ddd39586.png",
  pressing: "/manus-storage/ironpressdb_82a118cf.png",
  premiumCare: "/manus-storage/premiumcare_83c78dac.png",
} as const;

const LOCAL_DEVELOPMENT_ASSET_FALLBACKS: Record<string, string> = {
  "dhobyexpert-dx-laundry-logo_bf4b0716.png":
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663827739214/FcvCCCPDDMTOgIBG.png",
  "dhobyexpert-textile-care-hero_eac51280.jpg":
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663827739214/TTfVcnowksntydRF.jpg",
  // Development-only fallbacks retain the established no-credential local image path.
  // Production and managed previews resolve the Phase 3 originals above.
  "foldingdhobixpert_a732839c.png":
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663827739214/VkyvAQrYAYGSDwrL.png",
  "drycleaningdh_ddd39586.png":
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663827739214/ahJmungcXgBwMUPS.png",
  "ironpressdb_82a118cf.png":
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663827739214/qwPRdUWEHXIdtOpI.png",
  "premiumcare_83c78dac.png":
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663827739214/IeGpRMCSVIUkjfGy.png",
};

export function getLocalDevelopmentAssetFallback(assetPath: string) {
  return LOCAL_DEVELOPMENT_ASSET_FALLBACKS[assetPath];
}
