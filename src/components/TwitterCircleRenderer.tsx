import {type Ref, useEffect, useImperativeHandle, useRef, useState} from "react";
import type {TwitterCircleRendererHandle, TwitterUsers} from "../types.ts";

// 呼び出し側で円形にクリップされている前提の人型アイコン
function drawFallbackIcon(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.fillStyle = '#cfd9de';
  ctx.fillRect(x - size / 2, y - size / 2, size, size);

  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x, y - size * 0.12, size * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y + size * 0.5, size * 0.34, 0, Math.PI * 2);
  ctx.fill();
}

function TwitterCircleRenderer({ data, ref }: {
  data: TwitterUsers;
  ref?: Ref<TwitterCircleRendererHandle>
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [previewUrl, setPreviewUrl] = useState<string>('about:blank');

  const generateRandomColor = () => {
    const h = Math.floor(Math.random() * 360);
    const s = 90;
    const l = 90;
    return `hsl(${h}, ${s}%, ${l}%)`;
  };

  const getCanvasBlob = (): Promise<Blob|null> => {
    return new Promise(resolve => {
      if (canvasRef.current === null) {
        resolve(null);
        return;
      }

      canvasRef.current.toBlob((blob) => {
        resolve(blob);
      });
    });
  }

  const getCanvasDataURL = (): string | null => {
    if (canvasRef.current === null) return null;
    return canvasRef.current.toDataURL('image/png');
  };

  useImperativeHandle(ref, () => ({
    getCanvasBlob: getCanvasBlob,
    getCanvasDataURL: getCanvasDataURL,
  }));

  useEffect(() => {
    if (canvasRef.current === null) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;

    const centerSize = 200;
    const ring1 = { count: 8, size: 100, radius: (centerSize / 2) + (100 / 2) + 20 };
    const ring2 = { count: 15, size: 90, radius: ring1.radius + (ring1.size / 2) + (90 / 2) + 20 };
    const ring3 = { count: 26, size: 80, radius: ring2.radius + (ring2.size / 2) + (80 / 2) + 20 };

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = generateRandomColor();
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const iconPromises = [];
    for (let i = 0; i < data.length; i++) {
      const twitterUser = data[i];

      let iconSize, iconX, iconY;
      if (i === 0) {
        iconSize = centerSize;
        iconX = 500;
        iconY = 500;
      } else if(1 <= i && i <= 8) {
        const i2 = i - 1;
        const angle = -Math.PI / 2 + (i2 * (Math.PI * 2)) / ring1.count;
        iconSize = ring1.size;
        iconX = 500 + ring1.radius * Math.cos(angle);
        iconY = 500 + ring1.radius * Math.sin(angle);
      } else if(9 <= i && i <= 23) {
        const i2 = i - 9;
        const angle = -Math.PI / 2 + (i2 * (Math.PI * 2)) / ring2.count;
        iconSize = ring2.size;
        iconX = 500 + ring2.radius * Math.cos(angle);
        iconY = 500 + ring2.radius * Math.sin(angle);
      } else if(24 <= i && i <= 49) {
        const i2 = i - 24;
        const angle = -Math.PI / 2 + (i2 * (Math.PI * 2)) / ring3.count;
        iconSize = ring3.size;
        iconX = 500 + ring3.radius * Math.cos(angle);
        iconY = 500 + ring3.radius * Math.sin(angle);
      } else {
        iconSize = 0;
        iconX = 0;
        iconY = 0;
      }

      const twitterUserIcon = new Image();
      const iconPromise = new Promise<void>(resolve => {
        const drawInCircle = (draw: () => void) => {
          ctx.save();
          ctx.beginPath();
          ctx.arc(iconX, iconY, iconSize / 2, 0, Math.PI * 2, true);
          ctx.closePath();
          ctx.clip();
          draw();
          ctx.restore();
          resolve();
        };

        twitterUserIcon.addEventListener('load', () => {
          drawInCircle(() => {
            ctx.drawImage(twitterUserIcon, iconX - iconSize / 2, iconY - iconSize / 2, iconSize, iconSize);
          });
        });
        // 404などで読み込めない場合は代替アイコンを描画する
        twitterUserIcon.addEventListener('error', () => {
          drawInCircle(() => drawFallbackIcon(ctx, iconX, iconY, iconSize));
        });
      });
      twitterUserIcon.crossOrigin = 'anonymous';

      iconPromises.push(iconPromise);
      twitterUserIcon.src = twitterUser.icon;
    }

    Promise.all(iconPromises).then(() => {
      const creditFontSize = 20;
      const creditPadding = 20;
      const creditText = 'TwitterCircle by fitudao';

      ctx.save();
      ctx.font = `${creditFontSize}px sans-serif`;
      ctx.textBaseline = 'middle';

      const textWidth = ctx.measureText(creditText).width;
      const rectHeight = creditFontSize + creditPadding;
      const rectX = 0;
      const rectY = canvas.height - rectHeight;

      ctx.fillStyle = '#000';
      ctx.fillRect(rectX, rectY, textWidth + creditPadding, rectHeight);

      ctx.fillStyle = '#fff';
      ctx.fillText(creditText, rectX + creditPadding / 2, rectY + rectHeight / 2);
      ctx.restore();

      // @ts-expect-error invalid preview state
      setPreviewUrl(getCanvasDataURL());
    });
  }, [data, canvasRef]);

  return (
    <>
      <canvas className="hidden" width={1000} height={1000} ref={canvasRef}></canvas>
      <img className="w-full aspect-square" src={previewUrl} alt="TwitterCircle Preview" />
    </>
  )
}

export default TwitterCircleRenderer;
