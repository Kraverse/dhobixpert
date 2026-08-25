export const MARKETING_ASSET_PATHS = {
  logo: "/manus-storage/dhobyexpert-mark_2ccc198f.png",
  hero: "/manus-storage/dhobyexpert-textile-care-hero_eac51280.jpg",
  laundry: "/manus-storage/dhobyexpert-laundry-care-replacement_953a9f2d.jpg",
  dryCleaning: "/manus-storage/dhobyexpert-drycleaning-care-replacement_070d4394.jpg",
  pressing: "/manus-storage/dhobyexpert-pressing-care-replacement_d77eaf87.jpg",
} as const;

const LOCAL_DEVELOPMENT_ASSET_FALLBACKS: Record<string, string> = {
  "dhobyexpert-mark_2ccc198f.png":
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663827739214/rATFkomeHArTdtHl.png",
  "dhobyexpert-textile-care-hero_eac51280.jpg":
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663827739214/TTfVcnowksntydRF.jpg",
  "dhobyexpert-laundry-care-replacement_953a9f2d.jpg":
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663827739214/VPpnDKXRIJfWsuBU.jpg",
  "dhobyexpert-drycleaning-care-replacement_070d4394.jpg":
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663827739214/pqPXrFwAPHuNEcqS.jpg",
  "dhobyexpert-pressing-care-replacement_d77eaf87.jpg":
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663827739214/EqhvEibiiNyrBvQQ.jpg",
};

export function getLocalDevelopmentAssetFallback(assetPath: string) {
  return LOCAL_DEVELOPMENT_ASSET_FALLBACKS[assetPath];
}
