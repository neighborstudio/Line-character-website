"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import SiteShell from "@/components/SiteShell";
import HandText from "@/components/HandText";
import "../fun/fun.css";

type Mode = "characters" | "upload" | "camera";
type PaperStyle = "names" | "characters" | "brand" | "plain";

type PrintedPhoto = {
  id: number;
  src: string;
  caption: string;
  captionFile?: string;
  paper: PaperStyle;
  fit: "contain" | "cover";
};

const CHARACTERS = [
  { src: "/drawings/char-square.png", caption: "Ruo", captionFile: "name-ruo" },
  { src: "/drawings/char-heart.png", caption: "Violet", captionFile: "name-violet" },
  { src: "/drawings/char-star.png", caption: "Jozian", captionFile: "name-jozian" },
  { src: "/drawings/char-round.png", caption: "Ivy", captionFile: "name-ivy" },
];

const PAPER_CHARACTERS = [
  "/drawings/char-square.png",
  "/drawings/char-round.png",
  "/drawings/char-star.png",
  "/drawings/char-heart.png",
];

const PAPERS: { key: PaperStyle; label: string }[] = [
  { key: "names", label: "Names" },
  { key: "characters", label: "Characters" },
  { key: "brand", label: "Neighbors" },
  { key: "plain", label: "Plain" },
];

function playShutter() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const length = Math.floor(ctx.sampleRate * 0.08);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1400;
    const gain = ctx.createGain();
    gain.gain.value = 0.16;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    source.onended = () => ctx.close();
  } catch {
    // 浏览器不支持音频时静默跳过
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function PaperPreview({ style }: { style: PaperStyle }) {
  return (
    <div className="paper-preview" aria-hidden="true">
      <div className="paper-preview-window" />
      <div className="paper-preview-foot">
        {style === "names" && (
          <HandText file="name-ruo" height={10} alt="" />
        )}
        {style === "characters" && (
          <div className="paper-preview-chars">
            {PAPER_CHARACTERS.map((src) => (
              <img key={src} src={src} alt="" />
            ))}
          </div>
        )}
        {style === "brand" && (
          <div className="paper-preview-brand">
            <img src="/drawings/logo-house.png" alt="" />
            <HandText file="logo-neighbors" height={10} alt="" />
          </div>
        )}
      </div>
    </div>
  );
}

export default function PolaroidPage() {
  const [mode, setMode] = useState<Mode>("characters");
  const [paper, setPaper] = useState<PaperStyle>("names");
  const [photos, setPhotos] = useState<PrintedPhoto[]>([]);
  const [uploaded, setUploaded] = useState<string | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [flash, setFlash] = useState(false);
  const [shooting, setShooting] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const nextId = useRef(1);
  const charIndex = useRef(-1);

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOn(false);
  }

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  async function startCamera() {
    setCameraError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOn(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setCameraError("Couldn't open the camera. Please check browser permissions and try again.");
      stopCamera();
    }
  }

  function switchMode(next: Mode) {
    if (next !== "camera") stopCamera();
    if (next !== "upload") setCameraError("");
    setMode(next);
    if (next === "characters" && (paper === "brand" || paper === "plain")) {
      setPaper("names");
    } else if (next !== "characters" && (paper === "names" || paper === "characters")) {
      setPaper("brand");
    }
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setUploaded(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  async function shutter() {
    if (shooting) return;
    setShooting(true);
    playShutter();
    setFlash(true);
    setTimeout(() => setFlash(false), 220);

    let photo: Omit<PrintedPhoto, "id"> | null = null;

    if (mode === "characters") {
      charIndex.current = (charIndex.current + 1) % CHARACTERS.length;
      const c = CHARACTERS[charIndex.current];
      photo = { src: c.src, caption: c.caption, captionFile: c.captionFile, paper, fit: "contain" };
    } else if (mode === "upload") {
      if (uploaded) {
        photo = { src: uploaded, caption: "Neighbors", paper, fit: "cover" };
      }
    } else if (mode === "camera" && cameraOn && videoRef.current) {
      const video = videoRef.current;
      const size = Math.min(video.videoWidth || 640, video.videoHeight || 640);
      if (size > 0) {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const offsetX = (video.videoWidth - size) / 2;
          const offsetY = (video.videoHeight - size) / 2;
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(video, offsetX, offsetY, size, size, 0, 0, size, size);
          photo = { src: canvas.toDataURL("image/jpeg", 0.9), caption: "Neighbors", paper, fit: "cover" };
        }
      }
    }

    if (photo) {
      setPhotos((prev) => [{ ...photo!, id: nextId.current++ }, ...prev]);
    }

    setTimeout(() => setShooting(false), 900);
  }

  async function downloadPhoto(photo: PrintedPhoto) {
    try {
      const img = await loadImage(photo.src);
      const canvas = document.createElement("canvas");
      canvas.width = 480;
      canvas.height = 600;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#fffdf8";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#f7f3ea";
      ctx.fillRect(24, 24, 432, 432);
      const scale = Math.min(432 / img.width, 432 / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      if (photo.fit === "contain") {
        ctx.drawImage(img, 24 + (432 - w) / 2, 24 + (432 - h) / 2, w, h);
      } else {
        const cover = Math.max(432 / img.width, 432 / img.height);
        const cw = img.width * cover;
        const ch = img.height * cover;
        ctx.drawImage(img, 24 + (432 - cw) / 2, 24 + (432 - ch) / 2, cw, ch);
      }

      if (photo.paper === "names") {
        const nameImg = await loadImage(`/drawings/${photo.captionFile || "logo-neighbors"}.png`);
        const nh = 32;
        const nw = nameImg.width * (nh / nameImg.height);
        ctx.drawImage(nameImg, (canvas.width - nw) / 2, 522 - nh, nw, nh);
      } else if (photo.paper === "characters") {
        const imgs = await Promise.all(PAPER_CHARACTERS.map((src) => loadImage(src)));
        const ch = 44;
        const cw = 44;
        const gap = 10;
        const total = imgs.length * cw + (imgs.length - 1) * gap;
        const x0 = (canvas.width - total) / 2;
        imgs.forEach((c, i) => {
          ctx.drawImage(c, x0 + i * (cw + gap), 522 - ch, cw, ch);
        });
      } else if (photo.paper === "brand") {
        const [house, word] = await Promise.all([
          loadImage("/drawings/logo-house.png"),
          loadImage("/drawings/logo-neighbors.png"),
        ]);
        const houseH = 30;
        const wordH = 36;
        const houseW = house.width * (houseH / house.height);
        const wordW = word.width * (wordH / word.height);
        const gap = 6;
        const x0 = (canvas.width - houseW - gap - wordW) / 2;
        ctx.drawImage(house, x0, 522 - houseH, houseW, houseH);
        ctx.drawImage(word, x0 + houseW + gap, 522 - wordH, wordW, wordH);
      }

      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `neighbors-polaroid-${photo.id}.png`;
      a.click();
    } catch {
      // 图片加载失败时静默跳过
    }
  }

  const previewSrc =
    mode === "camera"
      ? null
      : mode === "upload"
        ? uploaded
        : CHARACTERS[(charIndex.current + 1) % CHARACTERS.length].src;

  return (
    <SiteShell>
      <div className="container polaroid-page">
        <Link href="/fun" className="fun-back" style={{ marginBottom: 14 }}>
          ← Fun corner
        </Link>
        <div className="polaroid-head">
          <h1 className="polaroid-title">
            <HandText file="title-polaroid" height={68} alt="Polaroid" />
          </h1>
        </div>

        <div className="polaroid-modes" role="tablist" aria-label="拍摄模式">
          <button
            type="button"
            className={`polaroid-mode ${mode === "characters" ? "is-on" : ""}`}
            onClick={() => switchMode("characters")}
          >
            Neighbors
          </button>
          <button
            type="button"
            className={`polaroid-mode ${mode === "upload" ? "is-on" : ""}`}
            onClick={() => switchMode("upload")}
          >
            Upload
          </button>
          <button
            type="button"
            className={`polaroid-mode ${mode === "camera" ? "is-on" : ""}`}
            onClick={() => switchMode("camera")}
          >
            Camera
          </button>
        </div>

        <div className="polaroid-studio">
          <div className="polaroid-camera-wrap">
          <div className="polaroid-camera">
            <div className="camera-top">
              <span className="camera-viewfinder">
                {mode === "camera" ? (
                  <video
                    ref={videoRef}
                    className={`camera-video ${cameraOn ? "" : "is-off"}`}
                    playsInline
                    muted
                  />
                ) : previewSrc ? (
                  <img
                    src={previewSrc}
                    alt="取景预览"
                    className={`camera-preview ${mode === "upload" ? "is-cover" : ""}`}
                  />
                ) : (
                  <span className="camera-placeholder">ready</span>
                )}
                {flash && <span className="camera-flash" />}
              </span>
              <span className="camera-dot" aria-hidden="true" />
            </div>

            <div className="camera-lens" aria-hidden="true">
              <span className="camera-lens-inner" />
              <span className="camera-lens-glint" />
            </div>

            <div className="camera-controls">
              <button
                type="button"
                className="camera-shutter"
                onClick={shutter}
                aria-label="拍一张拍立得"
                disabled={shooting || (mode === "upload" && !uploaded)}
              >
                <span />
              </button>

              <div className="camera-side">
                {mode === "upload" && (
                  <button
                    type="button"
                    className="camera-small-btn"
                    onClick={() => fileRef.current?.click()}
                  >
                    Choose Photo
                  </button>
                )}
                {mode === "camera" && !cameraOn && (
                  <button type="button" className="camera-small-btn" onClick={startCamera}>
                    Open Camera
                  </button>
                )}
                {mode === "camera" && cameraOn && (
                  <button type="button" className="camera-small-btn" onClick={stopCamera}>
                    Close
                  </button>
                )}
              </div>

              <div className="camera-side camera-side-right">
                <span className="camera-count">{photos.length}</span>
              </div>
            </div>

            <div className="camera-slot" aria-hidden="true" />
          </div>

          {cameraError && <p className="camera-error">{cameraError}</p>}
          {mode === "upload" && !uploaded && (
            <p className="camera-hint">Choose a photo, then press the shutter.</p>
          )}
          {mode === "camera" && !cameraOn && !cameraError && (
            <p className="camera-hint">Allow camera access, then press the shutter.</p>
          )}
          </div>

          <aside className="paper-picker" aria-label="选择相纸">
            <p className="paper-label">PAPER</p>
            <div className="paper-options">
              {PAPERS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`paper-option ${paper === item.key ? "is-on" : ""}`}
                  onClick={() => setPaper(item.key)}
                  aria-pressed={paper === item.key}
                >
                  <PaperPreview style={item.key} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </aside>
        </div>

        <div className="polaroid-tray">
          {photos.length > 0 && (
            <div className="tray-bar">
              <span>拍好的照片 · {photos.length}</span>
              <button type="button" className="tray-clear" onClick={() => setPhotos([])}>
                清空桌面
              </button>
            </div>
          )}
          <div className="polaroid-photos">
            {photos.map((photo, index) => (
              <div
                key={photo.id}
                className={`polaroid-print ${index === 0 ? "is-ejecting" : ""}`}
              >
                <div className="polaroid-image">
                  <img
                    src={photo.src}
                    alt={photo.caption}
                    className={photo.fit === "cover" ? "is-cover" : ""}
                  />
                </div>
                <div className="polaroid-caption">
                  {photo.paper === "names" ? (
                    photo.captionFile ? (
                      <HandText file={photo.captionFile} height={20} alt={photo.caption} />
                    ) : (
                      <HandText file="logo-neighbors" height={20} alt="Neighbors" />
                    )
                  ) : photo.paper === "characters" ? (
                    <div className="polaroid-caption-chars">
                      {PAPER_CHARACTERS.map((src) => (
                        <img key={src} src={src} alt="" draggable={false} />
                      ))}
                    </div>
                  ) : photo.paper === "brand" ? (
                    <div className="polaroid-brand">
                      <img
                        src="/drawings/logo-house.png"
                        alt=""
                        className="polaroid-brand-house"
                        draggable={false}
                      />
                      <HandText file="logo-neighbors" height={21} alt="Neighbors" />
                    </div>
                  ) : null}
                </div>
                <button
                  type="button"
                  className="polaroid-remove"
                  onClick={() => setPhotos((prev) => prev.filter((p) => p.id !== photo.id))}
                  aria-label="删除这张照片"
                >
                  删除
                </button>
                <button
                  type="button"
                  className="polaroid-save"
                  onClick={() => downloadPhoto(photo)}
                >
                  保存
                </button>
              </div>
            ))}
          </div>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="visually-hidden"
          onChange={handleFile}
        />
      </div>
    </SiteShell>
  );
}
