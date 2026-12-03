import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
import { useEffect, useMemo } from "react";

function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function surface(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext("2d")!);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function grain(ctx: CanvasRenderingContext2D, width: number, height: number, seed: number, intensity: number) {
  const rng = random(seed);
  const pixels = ctx.getImageData(0, 0, width, height);
  for (let index = 0; index < pixels.data.length; index += 4) {
    const delta = (rng() - .5) * intensity;
    for (let channel = 0; channel < 3; channel++) pixels.data[index + channel] += delta;
  }
  ctx.putImageData(pixels, 0, 0);
}

export function useElectricFinishes() {
  const textures = useMemo(() => {
    const belt = surface(96, 96, ctx => {
      ctx.fillStyle = "#e6e1d5";
      ctx.fillRect(0, 0, 96, 96);
      for (let y = 0; y < 96; y += 4) {
        ctx.fillStyle = "rgba(121,116,104,.13)";
        ctx.fillRect(0, y, 96, 1);
      }
      for (let x = 0; x < 96; x += 3) {
        ctx.fillStyle = "rgba(249,244,231,.28)";
        ctx.fillRect(x, 0, 1, 96);
      }
      grain(ctx, 96, 96, 484, 17);
    });
    belt.wrapS = belt.wrapT = RepeatWrapping;
    return {
      belt,
      concrete: surface(512, 256, ctx => {
        const rng = random(213);
        ctx.fillStyle = "#b9b7a3";
        ctx.fillRect(0, 0, 512, 256);
        for (let y = 0; y < 256; y += 64) {
          for (let x = 0; x < 512; x += 64) {
            ctx.fillStyle = rng() > .5 ? "rgba(238,229,192,.16)" : "rgba(83,84,74,.07)";
            ctx.fillRect(x, y, 64, 64);
            ctx.strokeStyle = "rgba(67,68,57,.28)";
            ctx.strokeRect(x + .5, y + .5, 64, 64);
          }
        }
        for (let index = 0; index < 90; index++) {
          const x = rng() * 512;
          const y = rng() * 256;
          const radius = 4 + rng() * 29;
          const fade = ctx.createRadialGradient(x, y, 0, x, y, radius);
          fade.addColorStop(0, "rgba(69,66,51,.13)");
          fade.addColorStop(1, "rgba(69,66,51,0)");
          ctx.fillStyle = fade;
          ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
        }
        grain(ctx, 512, 256, 391, 18);
      }),
      brick: surface(768, 192, ctx => {
        const rng = random(521);
        ctx.fillStyle = "#b49b83";
        ctx.fillRect(0, 0, 768, 192);
        const shades = ["#86634e", "#98715a", "#a37b61", "#936753", "#ad8167", "#8b6654"];
        for (let row = 0; row < 8; row++) {
          for (let x = (row % 2) * 16 - 32; x < 768; x += 32) {
            ctx.fillStyle = shades[Math.floor(rng() * shades.length)];
            ctx.fillRect(x + 1, row * 24 + 1, 30, 22);
            ctx.fillStyle = "rgba(236,196,158,.28)";
            ctx.fillRect(x + 1, row * 24 + 1, 30, 2);
            ctx.fillStyle = "rgba(58,44,37,.24)";
            ctx.fillRect(x + 1, row * 24 + 21, 30, 2);
          }
        }
        grain(ctx, 768, 192, 317, 23);
      }),
      timber: surface(512, 128, ctx => {
        const rng = random(684);
        ctx.fillStyle = "#a98458";
        ctx.fillRect(0, 0, 512, 128);
        for (let index = 0; index < 245; index++) {
          const x = rng() * 512;
          const y = rng() * 128;
          const length = 15 + rng() * 310;
          ctx.strokeStyle = index % 2 ? "rgba(89,53,29,.16)" : "rgba(246,210,145,.22)";
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.bezierCurveTo(x + length * .32, y - 2, x + length * .74, y + 3, x + length, y);
          ctx.stroke();
        }
        for (const y of [32, 64, 96]) {
          ctx.fillStyle = "#755839";
          ctx.fillRect(0, y, 512, 1.2);
        }
        grain(ctx, 512, 128, 96, 12);
      }),
      glass: surface(128, 160, ctx => {
        const light = ctx.createLinearGradient(12, 0, 115, 148);
        light.addColorStop(0, "#dce5cb");
        light.addColorStop(.49, "#b2c8bd");
        light.addColorStop(1, "#7d9e94");
        ctx.fillStyle = light;
        ctx.fillRect(0, 0, 128, 160);
        ctx.fillStyle = "rgba(245,248,218,.32)";
        ctx.beginPath();
        ctx.moveTo(0, 20);
        ctx.lineTo(106, 0);
        ctx.lineTo(96, 13);
        ctx.lineTo(0, 43);
        ctx.fill();
        grain(ctx, 128, 160, 123, 12);
      }),
      shadow: surface(96, 96, ctx => {
        const shade = ctx.createRadialGradient(48, 48, 2, 48, 48, 47);
        shade.addColorStop(0, "rgba(40,34,23,.57)");
        shade.addColorStop(.47, "rgba(40,34,23,.31)");
        shade.addColorStop(1, "rgba(40,34,23,0)");
        ctx.fillStyle = shade;
        ctx.fillRect(0, 0, 96, 96);
      }),
    };
  }, []);

  useEffect(() => () => Object.values(textures).forEach(texture => texture.dispose()), [textures]);
  return textures;
}

export type ElectricFinishes = ReturnType<typeof useElectricFinishes>;
