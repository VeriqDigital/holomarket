// Original geometric placeholders. No third-party card art or brand assets.
import { writeFileSync } from "node:fs";

const samples = [
  ["forest-box", "box", "FOREST STUDY", "#23654f", "#9ed5b0", "forest"],
  ["orbit-single", "single", "ORBIT STUDY", "#8ec9b1", "#163e30", "orbit"],
  ["lunar-slab", "slab", "LUNAR STUDY", "#24362d", "#b2d2af", "moon"],
  ["moss-pack", "pack", "MOSS STUDY", "#376951", "#c6dcad", "forest"],
  ["tidal-single", "single", "TIDAL STUDY", "#e8e4d3", "#2b6857", "wave"],
  ["solar-slab", "slab", "SOLAR STUDY", "#8ebba0", "#22392c", "sun"],
];
function motif(type, bg, fg) {
  const circles = `<circle cx="240" cy="245" r="81" fill="none" stroke="${fg}" stroke-width="1.5"/><circle cx="240" cy="245" r="105" fill="none" stroke="${fg}" stroke-width="1" opacity=".5"/>`;
  if (type === "forest") return `<circle cx="272" cy="187" r="41" fill="${fg}"/>${[0,1,2,3,4].map(i => `<path d="M${118+i*44} 345V232m-24 55 24-30 24 30m-46 28 22-26 22 26" fill="none" stroke="${fg}" stroke-width="2.5"/>`).join("")}<path d="M103 355h265" stroke="${fg}"/>`;
  if (type === "moon") return `${circles}<circle cx="240" cy="245" r="54" fill="${fg}"/><circle cx="263" cy="225" r="47" fill="${bg}"/><path d="m145 163 5 13 13 5-13 5-5 13-5-13-13-5 13-5Zm172 141 5 13 13 5-13 5-5 13-5-13-13-5 13-5Z" fill="${fg}"/>`;
  if (type === "wave") return `${circles}${[0,1,2,3,4,5].map(i => `<path d="M120 ${225+i*19}q60-45 120 0t120 0" fill="none" stroke="${fg}" stroke-width="3"/>`).join("")}`;
  if (type === "sun") return `${circles}<circle cx="240" cy="245" r="39" fill="${fg}"/>${Array.from({length:12},(_,i)=>`<path d="M240 185v-20" stroke="${fg}" stroke-width="3" transform="rotate(${i*30} 240 245)"/>`).join("")}`;
  return `${circles}<ellipse cx="240" cy="245" rx="113" ry="34" fill="none" stroke="${fg}" stroke-width="3" transform="rotate(-40 240 245)"/><circle cx="240" cy="245" r="29" fill="${fg}"/><circle cx="313" cy="183" r="10" fill="${fg}"/>`;
}
for (const [file,kind,title,bg,fg,type] of samples) {
  const slab = kind === "slab";
  const box = kind === "box";
  const pack = kind === "pack";
  const x = box ? 95 : 104, y = slab ? 111 : 84;
  const outer = slab ? `<rect x="80" y="28" width="320" height="482" rx="20" fill="#d0d9d0" stroke="#53645b" stroke-width="3"/><rect x="91" y="39" width="298" height="460" rx="13" fill="#e1e8df" stroke="#a6b3a8"/><rect x="104" y="52" width="272" height="43" rx="3" fill="#fafaf8"/><text x="119" y="70" fill="#24362d" font-size="10" font-family="Arial,sans-serif" letter-spacing="1.7">ILLUSTRATIVE SLAB</text><text x="119" y="84" fill="#53645b" font-size="8" font-family="Arial,sans-serif">SAMPLE ONLY · NO CERTIFICATION</text>` : "";
  const side = box ? `<path d="M95 84 143 55h264l-40 29Z" fill="#a8cdb2" stroke="#163e30" stroke-width="2"/><path d="m367 84 40-29v363l-40 31Z" fill="#174a36" stroke="#163e30" stroke-width="2"/><path d="m384 100 10-8v306l-10 8Z" fill="#73a589"/>` : "";
  const crimp = pack ? `<path d="M104 84h272v22H104Zm0 343h272v22H104Z" fill="#162b21"/>${Array.from({length:24},(_,i)=>`<path d="M${110+i*11} 87v16m0 326v17" stroke="#9ed5b0" stroke-width="1"/>`).join("")}` : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="560" viewBox="0 0 480 560"><ellipse cx="244" cy="507" rx="137" ry="14" fill="#121815" opacity=".1"/>${outer}${side}<rect x="${x}" y="${y}" width="272" height="${slab?373:365}" rx="${pack?0:box?2:13}" fill="${bg}" stroke="#163e30" stroke-width="2"/><rect x="${x+12}" y="${y+12}" width="248" height="${slab?349:341}" rx="${box||pack?0:5}" fill="none" stroke="${fg}" stroke-width="1" opacity=".65"/><g fill="${fg}" font-family="Arial,sans-serif"><text x="${x+26}" y="${y+39}" font-size="9" letter-spacing="2.4">COLLECTIBLE STUDIES</text><text x="${x+26}" y="${y+65}" font-size="22" font-weight="700" letter-spacing=".5">${title}</text></g>${motif(type,bg,fg)}<path d="M${x+26} ${y+295}h220" stroke="${fg}" opacity=".6"/><text x="${x+26}" y="${y+319}" fill="${fg}" font-family="Arial,sans-serif" font-size="10" letter-spacing="2">ORIGINAL SAMPLE ART</text><text x="${x+26}" y="${y+337}" fill="${fg}" font-family="Arial,sans-serif" font-size="8" letter-spacing="1.1">DESIGN PREVIEW · NOT A REAL PRODUCT</text>${crimp}</svg>`;
  const illustration = svg.replace(motif(type,bg,fg), `<g transform="translate(240 275) scale(.8) translate(-240 -245)">${motif(type,bg,fg)}</g>`);
  writeFileSync(new URL(`../public/catalog/${file}.svg`,import.meta.url),illustration);
}
