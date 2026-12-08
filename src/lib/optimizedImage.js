import manifest from "./optimizedImages.json";

// 원본 사진은 Supabase 에 한 장에 수 MB(최대 15MB)라 방문할 때마다 전송량이 크게 나간다.
// 그래서 같은 파일 이름의 "줄인 사본"(WebP, 긴 변 1280px)을 public/img/ 에 두고, 있으면 그것을 대신 보여 준다.
//  - 사본이 없는 사진(새로 올린 것 등)은 원래 주소를 그대로 쓴다. → 아무것도 깨지지 않는다.
//  - 원본은 Supabase 에 그대로 남아 있다 (삭제·수정하지 않음).
//  - 사본 표는 src/lib/optimizedImages.json (파일 이름 → 사본 경로). 사진을 새로 줄이면 이 표가 갱신된다.
const MARK = "/storage/v1/object/public/media/";

export function optimized(url) {
  if (!url || typeof url !== "string" || !url.includes(MARK)) return url;
  try {
    const name = decodeURIComponent(url.split("?")[0].split("/").pop());
    return manifest[name] || url;
  } catch {
    return url;
  }
}
