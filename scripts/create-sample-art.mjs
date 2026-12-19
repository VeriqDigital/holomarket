// Original merchandise-format placeholders, never product photography or franchise art.
import { writeFileSync } from "node:fs";

const ink = "#162b21";
const paper = "#fafaf8";
function text(x, y, value, size = 14, color = ink, extra = "") {
  return `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-size="${size}" fill="${color}" ${extra}>${value}</text>`;
}
function photoArea(x, y, width, height, background = "#dce8dc") {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${background}"/>
    <path d="M${x+18} ${y+18}h18m-18 0v18m${width-36} -18h-18m18 0v18M${x+18} ${y+height-18}h18m-18 0v-18m${width-36} 18h-18m18 0v-18" fill="none" stroke="${ink}" opacity=".45"/>
    ${text(x+width/2,y+height/2-3,"PHOTO",20,ink,'text-anchor="middle" font-weight="700" letter-spacing="2"')}
    ${text(x+width/2,y+height/2+21,"PENDING",20,ink,'text-anchor="middle" font-weight="700" letter-spacing="2"')}`;
}
function card({ slab = false, alternate = false } = {}) {
  const y = slab ? 123 : 90;
  const x = slab ? 118 : 110;
  const width = slab ? 244 : 260;
  const outer = slab ? `<rect x="80" y="28" width="320" height="482" rx="18" fill="#dce3dc" stroke="#52655a" stroke-width="3"/>
    <rect x="91" y="39" width="298" height="460" rx="12" fill="#eef1e9" stroke="#a6b3a8"/>
    <rect x="105" y="53" width="270" height="51" rx="3" fill="${paper}" stroke="#52655a"/>
    ${text(119,75,"GRADED CARD",14,ink,'font-weight="700" letter-spacing="1"')}
    ${text(119,91,"PLACEHOLDER · NO CERTIFICATION",8)}` : "";
  return `${outer}<rect x="${x-7}" y="${y-7}" width="${width+14}" height="366" rx="12" fill="#c0d0c1" stroke="#52655a"/>
    <rect x="${x}" y="${y}" width="${width}" height="352" rx="8" fill="${alternate ? "#9dc4ac" : "#f1eedf"}" stroke="${ink}" stroke-width="2"/>
    ${text(x+18,y+29,"SINGLE CARD",16,ink,'font-weight="700" letter-spacing="1"')}
    ${photoArea(x+16,y+45,width-32,205,alternate ? "#d8e4d7" : "#bfd4bf")}
    <path d="M${x+18} ${y+274}h${width-36}m-${width-36} 16h${width-80}" stroke="${ink}" opacity=".5"/>
    ${text(x+18,y+325,"ILLUSTRATED PLACEHOLDER",9,ink,'letter-spacing=".8"')}`;
}
function pack(x = 140, y = 68, scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M0 0h200v400H0Z" fill="#217553" stroke="${ink}" stroke-width="3"/>
    <path d="M0 0h200v24H0Zm0 376h200v24H0Z" fill="${ink}"/>
    ${Array.from({length:18},(_,i)=>`<path d="M${6+i*11} 3v18m0 358v18" stroke="#9ecbb0"/>`).join("")}
    ${text(18,54,"SEALED",12,paper,'letter-spacing="3"')}
    ${text(18,91,"BOOSTER",27,paper,'font-weight="900"')}
    ${text(18,121,"PACK",27,paper,'font-weight="900"')}
    ${photoArea(16,147,168,155)}
    ${text(18,342,"SAMPLE ONLY",13,paper,'font-weight="700" letter-spacing="2"')}
    ${text(18,360,"NOT A REAL PRODUCT",9,paper)}</g>`;
}
function box() {
  return `<path d="m83 224 55-36h275l-46 36Z" fill="#afceb5" stroke="${ink}" stroke-width="2"/>
    <path d="m367 224 46-36v258l-46 29Z" fill="#155c41" stroke="${ink}" stroke-width="2"/>
    <path d="M115 197V78h255v119" fill="#217553" stroke="${ink}" stroke-width="2"/>
    ${text(137,108,"SEALED BOOSTER BOX",16,paper,'font-weight="700"')}
    ${text(137,130,"ILLUSTRATED PLACEHOLDER",9,paper,'letter-spacing="1"')}
    ${pack(115,147,.42)}${pack(181,151,.42)}${pack(247,147,.42)}
    <path d="M83 224h284v251H83Z" fill="#268462" stroke="${ink}" stroke-width="3"/>
    ${text(104,258,"SEALED",13,paper,'letter-spacing="3"')}
    ${text(104,295,"BOOSTER",32,paper,'font-weight="900"')}
    ${text(104,331,"BOX",32,paper,'font-weight="900"')}
    <path d="m83 354 284-27v79L83 433Z" fill="${paper}"/>
    <g transform="rotate(-5 225 380)">${text(225,379,"PHOTO PENDING",21,ink,'text-anchor="middle" font-weight="700"')}</g>
    ${text(104,454,"SAMPLE ONLY · NOT A REAL PRODUCT",9,paper)}`;
}

const samples = [
  ["forest-box", box()],
  ["orbit-single", card()],
  ["lunar-slab", card({slab:true})],
  ["moss-pack", pack()],
  ["tidal-single", card({alternate:true})],
  ["solar-slab", card({slab:true,alternate:true})],
];
for (const [filename, illustration] of samples) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="560" viewBox="0 0 480 560"><ellipse cx="244" cy="515" rx="137" ry="13" fill="${ink}" opacity=".1"/>${illustration}</svg>`;
  writeFileSync(new URL(`../public/catalog/${filename}.svg`,import.meta.url),svg);
}
