// 관리자가 사진을 올릴 때, 큰 사진은 브라우저에서 먼저 줄여서(WebP, 긴 변 1600px) 올린다.
// 방문자가 받는 용량(= Supabase 전송량)이 한 장에 수 MB 에서 수백 KB 로 줄어든다.
//  - 이미 작은 파일, GIF·SVG, 읽을 수 없는 파일은 줄이지 않고 원본 그대로 올린다.
//  - 줄인 결과가 원본보다 크면 원본을 쓴다.
//  - 어떤 이유로든 실패하면 원본을 쓴다 (업로드를 막지 않는다).
const MAX_SIDE = 1600;
const MIN_BYTES = 300 * 1024;
const QUALITY = 0.82;

export async function compressImage(file) {
  try {
    if (!file || !/^image\/(png|jpe?g|webp)$/i.test(file.type) || file.size < MIN_BYTES) return file;
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d").drawImage(bitmap, 0, 0, w, h);
    bitmap.close?.();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", QUALITY));
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;
    const stem = file.name.replace(/\.[^.]+$/, "") || "image";
    return new File([blob], `${stem}.webp`, { type: "image/webp", lastModified: Date.now() });
  } catch {
    return file;
  }
}
