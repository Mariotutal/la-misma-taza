export type ResultCard = {
  headline: string;
  detail: string;
  coffee: string;
  bagNotes: string;
  footer: string;
};

const width = 960;
const gutter = 64;
const usableWidth = width - 2 * gutter;
const navy = "#141f54";
const ink = "#f5f4ee";
const muted = "#bac5ec";
const orange = "#ffb67c";
const display = 'Karrik, "Gabarito Variable", sans-serif';
const body = '"Gabarito Variable", sans-serif';

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  let line = "";
  for (const character of text.trim().replace(/\s+/gu, " ")) {
    line += character;
    if (ctx.measureText(line).width <= maxWidth) continue;
    const space = line.lastIndexOf(" ");
    const split = space > 0 ? space : line.length - character.length;
    if (split <= 0) continue;
    lines.push(line.slice(0, split));
    line = line.slice(split).trimStart();
  }
  if (line) lines.push(line);
  return lines;
}

function write(ctx: CanvasRenderingContext2D, lines: string[], y: number, step: number) {
  lines.forEach((line, index) => ctx.fillText(line, gutter, y + index * step));
}

async function loadCup() {
  const cup = new Image();
  cup.src = "/mesa/reveal-movil.webp";
  try {
    await cup.decode();
    return cup;
  } catch {
    return null;
  }
}

export async function renderResultCard(card: ResultCard): Promise<Blob> {
  const words = [card.headline, card.detail, card.coffee, card.bagNotes, card.footer].join(" ");
  let assetTimeout: ReturnType<typeof setTimeout> | undefined;
  const assetDeadline = new Promise<null>((resolve) => {
    assetTimeout = setTimeout(() => resolve(null), 1500);
  });
  const [cup] = await Promise.all([
    Promise.race([loadCup(), assetDeadline]),
    Promise.race([document.fonts?.load("400 64px Karrik", words).catch(() => []), assetDeadline]),
    Promise.race([document.fonts?.load('500 34px "Gabarito Variable"', words).catch(() => []), assetDeadline]),
  ]).finally(() => clearTimeout(assetTimeout));
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  ctx.font = `400 67px ${display}`;
  const headline = wrap(ctx, card.headline, cup ? 462 : usableWidth);
  ctx.font = `500 33px ${body}`;
  const detail = wrap(ctx, card.detail, cup ? 462 : usableWidth);
  ctx.font = `500 39px ${body}`;
  const coffee = wrap(ctx, card.coffee, usableWidth);
  ctx.font = `400 46px ${display}`;
  const bag = wrap(ctx, card.bagNotes, usableWidth);

  const detailTop = 156 + headline.length * 70 + 15;
  const tableBottom = Math.max(410, detailTop + detail.length * 39 + 36);
  const coffeeTop = tableBottom + 78;
  const notesTop = coffeeTop + coffee.length * 47 + 26;
  const footerTop = notesTop + (bag.length ? 48 + bag.length * 54 : 0) + 42;
  canvas.width = width;
  canvas.height = footerTop + 78;

  ctx.fillStyle = navy;
  ctx.fillRect(0, 0, width, canvas.height);
  if (cup) {
    const imageHeight = width * cup.height / cup.width;
    ctx.drawImage(cup, 0, 0, width, imageHeight);
    const shadow = ctx.createLinearGradient(0, 0, width, 0);
    shadow.addColorStop(0, navy);
    shadow.addColorStop(.45, "#141f54dd");
    shadow.addColorStop(.7, "#141f5400");
    ctx.fillStyle = shadow;
    ctx.fillRect(0, 0, width, imageHeight);
    const edge = ctx.createLinearGradient(0, 270, 0, tableBottom);
    edge.addColorStop(0, "#141f5400");
    edge.addColorStop(1, navy);
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, width, Math.max(imageHeight, tableBottom));
  }

  ctx.textBaseline = "top";
  ctx.font = `400 42px ${display}`;
  ctx.fillStyle = ink;
  ctx.fillText("TAZA A", gutter, 57);
  ctx.font = `400 67px ${display}`;
  ctx.fillStyle = orange;
  write(ctx, headline, 156, 70);
  ctx.font = `500 33px ${body}`;
  ctx.fillStyle = ink;
  write(ctx, detail, detailTop, 39);

  ctx.fillStyle = "#6574a9";
  ctx.fillRect(gutter, tableBottom + 24, usableWidth, 2);
  ctx.font = `500 39px ${body}`;
  ctx.fillStyle = ink;
  write(ctx, coffee, coffeeTop, 47);
  if (bag.length) {
    ctx.font = `600 28px ${body}`;
    ctx.fillStyle = muted;
    ctx.fillText("En la bolsa decía", gutter, notesTop);
    ctx.font = `400 46px ${display}`;
    ctx.fillStyle = ink;
    write(ctx, bag, notesTop + 46, 54);
  }
  ctx.fillStyle = muted;
  ctx.font = `500 28px ${body}`;
  ctx.fillText(card.footer, gutter, footerTop, usableWidth);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("PNG unavailable")), "image/png");
  });
}
