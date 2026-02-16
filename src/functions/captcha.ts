import { createCanvas } from "canvas";

export interface CaptchaData {
  text: string;
  imageBuffer: Buffer;
}

export function generateCaptchaCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function generateCaptchaImage(text: string): Buffer {
  const width = 200;
  const height = 100;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "#999999";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(
      Math.random() * width,
      Math.random() * height,
    );
    ctx.lineTo(
      Math.random() * width,
      Math.random() * height,
    );
    ctx.stroke();
  }

  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.5})`;
    ctx.beginPath();
    ctx.arc(
      Math.random() * width,
      Math.random() * height,
      Math.random() * 2,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  ctx.font = "bold 50px Arial";
  ctx.fillStyle = "#000000";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const charWidth = width / text.length;
  for (let i = 0; i < text.length; i++) {
    ctx.save();

    const x = charWidth * (i + 0.5);
    const y = height / 2 + (Math.random() - 0.5) * 15;

    ctx.translate(x, y);
    ctx.rotate((Math.random() - 0.5) * 0.6);
    ctx.scale(1 + (Math.random() - 0.5) * 0.4, 1 + (Math.random() - 0.5) * 0.3);

    const grayValue = Math.floor(Math.random() * 50);
    ctx.fillStyle = `rgb(${grayValue}, ${grayValue}, ${grayValue})`;
    
    ctx.fillText(text[i], 0, 0);
    ctx.restore();
  }

  return canvas.toBuffer("image/png");
}

export async function generateCaptcha(): Promise<CaptchaData> {
  const text = generateCaptchaCode();
  const imageBuffer = generateCaptchaImage(text);
  return { text, imageBuffer };
}
