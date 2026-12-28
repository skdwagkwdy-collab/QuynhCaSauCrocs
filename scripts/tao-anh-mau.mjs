/**
 * Vẽ ẢNH MẪU (hình minh họa SVG) cho sản phẩm mẫu, lưu vào public/anh-mau/.
 * Chỉ dùng khi chưa có ảnh chụp thật. Chạy lại: node scripts/tao-anh-mau.mjs
 *
 * Mỗi sản phẩm có 3 ảnh: -1 nhìn ngang, -2 cả đôi/hai chiếc, -3 cận cảnh.
 */
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = new URL("../public/anh-mau/", import.meta.url);
mkdirSync(OUT, { recursive: true });

// ---- Các dáng sản phẩm. c = màu chính, d = màu tối, l = màu sáng, s = màu đế ----
// Khung vẽ 800x800, mũi giày quay sang trái, mặt đất ở y = 600.
const LOAFER_UPPER =
  "M104 556 C92 512 136 478 214 462 C288 446 336 408 380 374 C396 362 414 364 428 376 C492 428 578 418 640 366 C662 350 684 360 688 386 C698 446 700 504 694 556 Z";
const SNEAKER_UPPER =
  "M100 540 C88 486 128 456 206 442 C276 430 322 384 366 326 C378 310 398 306 414 316 L444 334 C508 372 580 366 630 318 C650 300 676 310 682 338 C696 406 702 474 698 540 Z";

const shapes = {
  loafer: ({ c, d, l, s }) => `
    <path d="M96 552 H698 L700 600 H566 L556 582 H124 C102 582 92 570 96 552Z" fill="${s}"/>
    <path d="M396 368 C470 398 590 392 660 356 L640 420 C560 452 470 440 396 368Z" fill="${d}"/>
    <path d="${LOAFER_UPPER}" fill="${c}"/>
    <path class="tex" d="${LOAFER_UPPER}"/>
    <path d="M116 508 C160 470 250 474 326 446 C356 434 384 408 402 384" fill="none" stroke="${d}" stroke-width="5" stroke-linecap="round"/>
    <path d="M300 424 C336 440 392 492 416 556 H486 C464 482 420 414 372 380Z" fill="${d}"/>
    <path d="M352 462 L432 424 L446 448 L372 488Z" fill="${l}"/>
    <path d="M640 368 C622 430 618 496 624 556" fill="none" stroke="${d}" stroke-width="4"/>`,
  sneaker: ({ c, d, l, s }) => `
    <path d="M378 318 C450 360 580 354 662 304 L640 380 C540 420 440 396 378 318Z" fill="${d}"/>
    <path d="${SNEAKER_UPPER}" fill="${c}"/>
    <path class="tex" d="${SNEAKER_UPPER}"/>
    <path d="M100 540 C88 486 128 456 206 442 C240 466 262 500 266 540Z" fill="${l}"/>
    <path d="M560 540 C556 470 584 404 676 330 C694 400 702 474 698 540Z" fill="${d}"/>
    <path d="M206 442 C276 430 322 384 366 326 L440 392 C404 440 340 484 262 500 C250 474 232 456 206 442Z" fill="${l}"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M${270 + i * 32} ${440 - i * 30} L${326 + i * 32} ${474 - i * 28}" stroke="${s === "#ffffff" ? "#ffffff" : s}" stroke-width="13" stroke-linecap="round"/>`).join("")}
    <path d="M90 534 H706 C716 568 708 600 686 600 H128 C96 600 82 572 90 534Z" fill="${s}"/>
    <path d="M92 566 H710" stroke="${d}" stroke-opacity=".35" stroke-width="4"/>`,
  heel: ({ c, d, s }) => `
    <path d="M612 424 C650 424 684 404 694 372 C706 440 676 510 662 600 H630 C632 540 622 480 584 452Z" fill="${d}"/>
    <path d="M84 594 C130 604 220 604 268 592 C380 562 470 470 600 452 L590 430 C450 440 340 560 250 578 C190 588 120 584 84 594Z" fill="${s}"/>
    <path d="M420 448 C500 420 590 396 660 316 C640 380 600 424 540 446 C500 460 460 462 420 448Z" fill="${d}"/>
    <path d="M80 590 C104 556 190 540 268 486 C300 464 318 446 336 430 C366 478 440 466 520 424 C590 388 634 344 664 306 C694 332 704 380 690 414 C672 452 620 446 566 464 C450 502 390 576 268 592 C200 600 120 598 80 590Z" fill="${c}"/>
    <path class="tex" d="M80 590 C104 556 190 540 268 486 C300 464 318 446 336 430 C366 478 440 466 520 424 C590 388 634 344 664 306 C694 332 704 380 690 414 C672 452 620 446 566 464 C450 502 390 576 268 592 C200 600 120 598 80 590Z"/>`,
  boot: ({ c, d, l, s }) => `
    <path d="M100 554 H692 L694 602 H560 L550 584 H126 C104 584 94 572 100 554Z" fill="${s}"/>
    <path d="M400 176 H666 C660 300 690 430 692 556 H106 C94 508 140 470 226 454 C330 434 404 400 412 330 C416 280 404 226 400 176Z" fill="${c}"/>
    <path class="tex" d="M400 176 H666 C660 300 690 430 692 556 H106 C94 508 140 470 226 454 C330 434 404 400 412 330 C416 280 404 226 400 176Z"/>
    <path d="M478 200 H590 C586 280 594 350 560 420 C520 400 486 360 484 300Z" fill="${d}"/>
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M${496 + i * 21} 206 V${340 + i * 13}" stroke="${c}" stroke-opacity=".5" stroke-width="4"/>`).join("")}
    <path d="M400 176 H666 L665 198 H402Z" fill="${l}"/>
    <path d="M124 500 C200 470 330 474 426 420" fill="none" stroke="${d}" stroke-width="5" stroke-linecap="round"/>`,
  // Dép quai ngang
  slide: ({ c, d, l, s }) => `
    <path d="M92 536 C200 520 330 548 460 532 C560 520 650 500 704 506 C716 550 712 600 690 602 H126 C98 602 84 566 92 536Z" fill="${s}"/>
    <path d="M92 536 C200 520 330 548 460 532 C560 520 650 500 704 506 L706 528 C640 524 560 544 460 556 C330 570 200 544 90 558Z" fill="${l}"/>
    <path d="M150 560 C160 492 226 432 316 432 C410 432 470 482 492 552 C380 572 250 556 150 560Z" fill="${c}"/>
    <path class="tex" d="M150 560 C160 492 226 432 316 432 C410 432 470 482 492 552 C380 572 250 556 150 560Z"/>
    <path d="M172 540 C186 492 244 452 316 452 C390 452 444 490 468 534" fill="none" stroke="${d}" stroke-width="4" stroke-dasharray="12 8"/>`,
  // Sandal hai quai, có quai hậu
  sandal: ({ c, d, l, s }) => `
    <path d="M92 548 C240 532 350 556 470 536 C570 520 650 500 704 506 C716 550 712 600 690 602 H126 C98 602 84 572 92 548Z" fill="${s}"/>
    <path d="M92 548 C240 532 350 556 470 536 C570 520 650 500 704 506 L706 526 C640 522 570 544 470 558 C350 576 240 552 90 568Z" fill="${l}"/>
    <path d="M150 566 C150 500 186 450 232 446 C280 446 306 500 314 564 C260 572 200 562 150 566Z" fill="${c}"/>
    <path d="M382 560 C376 470 400 400 442 366 L510 376 C478 420 462 480 470 552Z" fill="${c}"/>
    <path class="tex" d="M150 566 C150 500 186 450 232 446 C280 446 306 500 314 564 C260 572 200 562 150 566Z M382 560 C376 470 400 400 442 366 L510 376 C478 420 462 480 470 552Z"/>
    <path d="M440 366 C520 340 640 350 690 392 L700 520 L664 516 L656 416 C610 388 540 386 484 404Z" fill="${d}"/>
    <rect x="452" y="358" width="52" height="46" rx="8" fill="none" stroke="${l}" stroke-width="9" transform="rotate(6 478 381)"/>`,
  // Dép xỏ ngón
  flipflop: ({ c, d, l, s }) => `
    <path d="M92 550 C240 538 360 560 480 544 C580 530 650 520 704 524 C714 560 710 602 688 602 H124 C96 602 84 576 92 550Z" fill="${s}"/>
    <path d="M92 550 C240 538 360 560 480 544 C580 530 650 520 704 524 L706 542 C650 540 580 552 480 566 C360 580 240 558 90 568Z" fill="${l}"/>
    <path d="M210 554 C214 510 224 476 246 452 L268 462 C250 490 240 520 238 556Z" fill="${d}"/>
    <path d="M232 470 C262 420 330 426 392 454 C456 482 520 508 560 536 L500 550 C440 520 380 492 330 480 C290 470 262 472 246 486Z" fill="${c}"/>
    <path class="tex" d="M232 470 C262 420 330 426 392 454 C456 482 520 508 560 536 L500 550 C440 520 380 492 330 480 C290 470 262 472 246 486Z"/>`,
  // Thắt lưng cuộn tròn
  belt: ({ c, d, l }) => `
    <g fill="none" stroke-linecap="butt">
      <circle cx="400" cy="410" r="196" stroke="${d}" stroke-width="58"/>
      <circle cx="400" cy="410" r="196" stroke="${c}" stroke-width="46"/>
      <circle class="texs" cx="400" cy="410" r="196" stroke-width="46"/>
      <circle cx="400" cy="410" r="132" stroke="${d}" stroke-width="56"/>
      <circle cx="400" cy="410" r="132" stroke="${c}" stroke-width="44"/>
      <circle class="texs" cx="400" cy="410" r="132" stroke-width="44"/>
    </g>
    <path d="M400 578 H590 C610 578 620 590 620 607 C620 624 610 636 590 636 H400Z" fill="${c}"/>
    ${[470, 510, 550, 590].map((x) => `<circle cx="${x}" cy="607" r="5" fill="${d}"/>`).join("")}
    <rect x="336" y="562" width="104" height="90" rx="12" fill="none" stroke="${l}" stroke-width="16"/>
    <path d="M344 607 H448" stroke="${l}" stroke-width="12" stroke-linecap="round"/>`,
  // Ví gập
  wallet: ({ c, d, l }) => `
    <path d="M196 268 H604 C620 268 630 278 630 294 V330 H170 V294 C170 278 180 268 196 268Z" fill="${d}"/>
    <rect x="206" y="282" width="388" height="60" rx="6" fill="${l}"/>
    <rect x="160" y="304" width="480" height="296" rx="20" fill="${c}"/>
    <rect class="tex" x="160" y="304" width="480" height="296" rx="20"/>
    <rect x="176" y="320" width="448" height="264" rx="12" fill="none" stroke="${d}" stroke-width="4" stroke-dasharray="12 8"/>
    <path d="M640 408 H556 C530 408 516 426 516 450 C516 474 530 492 556 492 H640Z" fill="${d}"/>
    <circle cx="558" cy="450" r="13" fill="${l}"/>`,
  // Hộp xi và bàn chải
  care: ({ c, d, l, s }) => `
    <path d="M150 440 H430 V566 C430 586 414 600 394 600 H186 C166 600 150 586 150 566Z" fill="${c}"/>
    <rect x="138" y="400" width="304" height="66" rx="14" fill="${d}"/>
    <rect x="196" y="496" width="188" height="58" rx="6" fill="${l}"/>
    <path d="M214 517 H366 M240 535 H340" stroke="${d}" stroke-width="7" stroke-linecap="round"/>
    <path d="M484 476 C484 440 500 420 530 420 H660 C684 420 696 440 696 476 V516 H484Z" fill="${s}"/>
    ${Array.from({ length: 13 }, (_, i) => `<path d="M${494 + i * 16} 516 V600" stroke="${d}" stroke-width="10"/>`).join("")}`,
};

// ---- Bảng màu ----
const tone = {
  nau: { c: "#7a4a2e", d: "#4c2c1b", l: "#c9a27a", s: "#2b211c" },
  den: { c: "#34383a", d: "#191c1d", l: "#a9adac", s: "#111313" },
  reu: { c: "#3f5d4c", d: "#253b2f", l: "#b9c4ac", s: "#20251f" },
  trang: { c: "#dfe3e1", d: "#a5aeab", l: "#f7f9f8", s: "#ffffff" },
  xam: { c: "#8d979b", d: "#5c666a", l: "#cbd1d3", s: "#ffffff" },
  bo: { c: "#c08a55", d: "#875a30", l: "#e4c69f", s: "#4a3524" },
  do: { c: "#7c2f33", d: "#4e1b1e", l: "#cfa3a0", s: "#2a1a1a" },
  kem: { c: "#d8c7b0", d: "#a48e72", l: "#efe6d8", s: "#6d5a45" },
};

// Danh sách ảnh cần vẽ: [tên file, dáng, màu, có vân cá sấu dập nổi hay không]
const items = [
  ["giay-luoi-van-ca-sau", "loafer", "nau", true],
  ["giay-luoi-da-tron", "loafer", "den", false],
  ["sneaker-trang", "sneaker", "trang", false],
  ["sneaker-xam", "sneaker", "xam", false],
  ["giay-cao-got", "heel", "do", false],
  ["boot-chelsea", "boot", "reu", false],
  ["dep-quai-ngang", "slide", "den", true],
  ["dep-quai-ngang-nu", "slide", "kem", false],
  ["sandal-quai-hau", "sandal", "bo", false],
  ["dep-xo-ngon", "flipflop", "nau", false],
  ["that-lung-van-ca-sau", "belt", "den", true],
  ["vi-gap", "wallet", "nau", true],
  ["bo-cham-soc-giay", "care", "reu", false],
];

const isShoe = (shape) => !["belt", "wallet", "care"].includes(shape);

function svg({ shape, t, croc, view }) {
  const art = shapes[shape](t);
  const defs = `<defs>
    <pattern id="p" width="64" height="52" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
      <rect width="64" height="52" fill="${t.d}"/>
      <g fill="${t.c}">
        <rect x="2" y="2" width="35" height="22" rx="10"/><rect x="41" y="3" width="21" height="20" rx="9"/>
        <rect x="-14" y="28" width="29" height="21" rx="10"/><rect x="19" y="27" width="27" height="23" rx="10"/><rect x="50" y="28" width="29" height="21" rx="10"/>
      </g>
      <g fill="none" stroke="${t.l}" stroke-width="2.5" stroke-linecap="round" stroke-opacity=".35">
        <path d="M11 7 H27 M47 8 H55 M26 32 H38 M0 33 H6"/>
      </g>
    </pattern>
    <style>.tex{fill:${croc ? "url(#p)" : "none"}}.texs{stroke:${croc ? "url(#p)" : "none"}}</style>
  </defs>`;
  const ground = `<ellipse cx="400" cy="${shape === "belt" ? 652 : 604}" rx="${shape === "belt" ? 230 : 330}" ry="13" fill="#1d2426" fill-opacity=".10"/>`;
  const wrap = (inner, vb = "0 0 800 800", bg = "#eef0f0") =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="800" height="800">${defs}<rect width="800" height="800" fill="${bg}"/>${inner}</svg>`;

  // Dáng thấp (giày, dép) được nâng lên để nằm giữa khung
  const lift = ["boot", "belt", "wallet"].includes(shape) ? (shape === "boot" ? 0 : 40) : 100;
  if (view === 1) return wrap(`<g transform="translate(0 ${-lift})">${ground}${art}</g>`);
  if (view === 2) {
    const back = isShoe(shape)
      ? `<g transform="translate(800 0) scale(-.74 .74) translate(-60 40)">${ground}${art}</g>`
      : `<g transform="translate(250 10) scale(.62)">${ground}${art}</g>`;
    return wrap(`${back}<g transform="translate(20 220) scale(.78)">${ground}${art}</g>`, undefined, "#e6e9e8");
  }
  // Cận cảnh: phóng to một góc của ảnh nhìn ngang
  const crop = { belt: "290 470 300 300", wallet: "390 290 290 290", boot: "350 110 330 330", heel: "440 230 330 330", care: "130 330 330 330" }[shape] ?? "110 270 350 350";
  return wrap(`<g transform="translate(0 -60)">${ground}${art}</g>`, crop);
}

for (const [name, shape, color, croc] of items) {
  for (const view of [1, 2, 3]) {
    writeFileSync(new URL(`${name}-${view}.svg`, OUT), svg({ shape, t: tone[color], croc, view }));
  }
}
console.log(`Đã vẽ ${items.length * 3} ảnh mẫu vào public/anh-mau/`);
