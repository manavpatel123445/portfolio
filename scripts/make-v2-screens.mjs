// Cuts the phone and website screens for design V2 out of the sample project images.
// For real projects, save your own: phone 696 x 1636, website 1450 x 1000.
import sharp from "sharp";
const phones = {
  tiffin: { left: 701, top: 401, width: 298, height: 599 },
  clinic: { left: 551, top: 71, width: 348, height: 818 },
  trail: { left: 141, top: 71, width: 348, height: 818 },
};
for (const [id, area] of Object.entries(phones)) {
  const full = Math.round(area.width * 818 / 348);
  const cut = await sharp(`public/assets/projects/${id}.png`).extract(area)
    .extend({ bottom: Math.max(0, full - area.height), background: "#ffffff" }).png().toBuffer();
  await sharp(cut).resize(696, 1636, { fit: "fill", kernel: "lanczos3" }).webp({ quality: 88 }).toFile(`public/assets/v2/${id}-phone.webp`);
}
for (const id of ["tiffin", "stockroom", "relay", "studio"]) {
  const source = id === "tiffin" ? "public/assets/v2/tiffin-web.png" : `public/assets/projects/${id}.png`;
  await sharp(source).webp({ quality: 88 }).toFile(`public/assets/v2/${id}-web.webp`);
}
