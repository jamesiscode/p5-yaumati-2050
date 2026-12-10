import React from 'react';
import { createPortal } from 'react-dom';
import { Copy, QrCode, ShieldCheck, Tablet, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { SoundFX } from './soundFx';

export function buildStudentJoinUrl(roomId: string): string {
  if (typeof window === 'undefined') return `?mode=student&room=${roomId}`;
  return `${window.location.origin}${window.location.pathname}?mode=student&room=${encodeURIComponent(roomId)}`;
}

interface RoomQrModalProps {
  isOpen: boolean;
  roomId: string;
  schoolName: string;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

export const RoomQrModal: React.FC<RoomQrModalProps> = ({
  isOpen,
  roomId,
  schoolName,
  onClose,
  onNotify,
}) => {
  if (!isOpen || typeof document === 'undefined') return null;

  const joinUrl = buildStudentJoinUrl(roomId);
  const isLocalFile = typeof window !== 'undefined' && window.location.protocol === 'file:';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl);
      SoundFX.playSuccess();
      onNotify?.(`Copied student join link for Room ${roomId}!`);
    } catch {
      onNotify?.(`Room Code: ${roomId}`);
    }
  };

  return createPortal(
    <div
      className="no-print fixed inset-0 z-[120] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#0D1628] border-2 border-sky-400/50 shadow-2xl overflow-hidden anim-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#080E1A] border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/40 text-sky-300 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white leading-tight">
                Scan to Join Yaumati 2050
              </h2>
              <p className="text-xs text-slate-400">{schoolName} · Student Tablet Check-In</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR Modal"
            className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main Smartboard QR Stage */}
        <div className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
          <div className="sm:col-span-6 flex flex-col items-center">
            <div className="bg-white p-5 rounded-2xl shadow-xl border-4 border-sky-300">
              <QRCodeSVG
                value={joinUrl}
                size={240}
                level="M"
                bgColor="#FFFFFF"
                fgColor="#080E1A"
              />
            </div>
            <p className="text-[11px] font-mono text-slate-400 mt-3 text-center">
              Point iPad Camera at QR Code
            </p>
          </div>

          <div className="sm:col-span-6 space-y-5">
            <div className="rounded-xl bg-slate-900/90 border border-slate-700 p-4 text-center">
              <p className="text-xs font-semibold text-sky-400 uppercase tracking-wider">
                Room Code
              </p>
              <p className="font-mono text-5xl font-bold tracking-widest text-white mt-1">
                {roomId}
              </p>
            </div>

            <ol className="space-y-2.5 text-sm text-slate-200">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-sky-500 text-slate-950 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>Open your iPad Camera and tap the yellow Safari link.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-400 text-slate-950 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>Choose your class (5A–5E) and enter your first name or class number.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>Tap Join Classroom — no Google login needed!</span>
              </li>
            </ol>

            {isLocalFile && (
              <p className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-400/30 rounded-lg px-3 py-2">
                Note: You are viewing a local offline file (file://). Open the live hosted web URL
                for multi-iPad scanning.
              </p>
            )}
          </div>
        </div>

        {/* Footer URL & Copy Bar */}
        <div className="px-6 py-3.5 bg-[#080E1A] border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-400 min-w-0 flex-1">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate font-mono">{joinUrl}</span>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="px-3.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Join Link</span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

interface MiniQrPreviewButtonProps {
  roomId: string;
  onClick: () => void;
}

export const MiniQrPreviewButton: React.FC<MiniQrPreviewButtonProps> = ({ roomId, onClick }) => {
  const joinUrl = buildStudentJoinUrl(roomId);
  return (
    <button
      type="button"
      onClick={() => {
        SoundFX.playClick();
        onClick();
      }}
      title="Click to enlarge QR code for Smartboard"
      className="group flex flex-col items-center gap-1 p-2 rounded-xl bg-white hover:ring-2 hover:ring-sky-400 transition-all cursor-pointer shrink-0 shadow-md"
    >
      <QRCodeSVG value={joinUrl} size={68} level="M" bgColor="#FFFFFF" fgColor="#080E1A" />
      <span className="text-[10px] font-bold text-slate-800 group-hover:text-sky-700 flex items-center gap-1 leading-none">
        <Tablet className="w-2.5 h-2.5" />
        <span>Big QR</span>
      </span>
    </button>
  );
};
