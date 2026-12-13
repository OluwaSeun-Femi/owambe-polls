"use client";

import { QRCodeSVG } from "qrcode.react";

// qrcode.react uses React hooks, so it runs as a client component.
export function QrCode({ value, id, className = "" }: { value: string; id?: string; className?: string }) {
  return (
    <QRCodeSVG
      id={id}
      value={value}
      size={512}
      level="M"
      marginSize={1}
      fgColor="#14110e"
      bgColor="#ffffff"
      title="Scan to vote"
      className={`h-auto w-full ${className}`}
    />
  );
}
