"use client";

import { QRCodeSVG } from "qrcode.react";

// qrcode.react uses React hooks, so it runs as a client component.
export function QrCode({ value, size = 320 }: { value: string; size?: number }) {
  return (
    <QRCodeSVG
      value={value}
      size={size}
      level="M"
      marginSize={2}
      title="Scan to vote"
      className="h-auto w-full max-w-[min(70vw,360px)]"
    />
  );
}
