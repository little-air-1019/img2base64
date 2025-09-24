import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-img-to-base64-component',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './img-to-base64-component.html',
  styleUrl: './img-to-base64-component.css'
})
export class ImgToBase64Component {
  fmt: 'source' | 'image/png' | 'image/jpeg' | 'image/webp' = 'source';
  maxSide = 0;
  quality = 0.92;
  stripPrefix = false;

  results: Array<{
    name: string; type: string; sizeKB: string;
    preview: string; dataURL: string; base64Only: string;
  }> = [];

  stop(e: Event) { e.preventDefault(); e.stopPropagation(); }
  onDrop(e: DragEvent) { this.stop(e); if (e.dataTransfer?.files) this.handle(e.dataTransfer.files); }
  onFiles(e: Event) { const files = (e.target as HTMLInputElement).files; if (files) this.handle(files); }

  async handle(files: FileList) {
    this.results = [];
    for (const f of Array.from(files)) {
      if (!f.type.startsWith('image/')) continue;
      const src = await this.readAsDataURL(f);
      const targetMime = this.fmt === 'source' ? f.type : this.fmt;
      const dataURL = (this.maxSide <= 0 && this.fmt === 'source')
        ? src
        : await this.resizeAndConvert(src, targetMime, this.maxSide, this.quality);
      this.results.push({
        name: f.name,
        type: f.type,
        sizeKB: (f.size / 1024).toFixed(1),
        preview: dataURL,
        dataURL,
        base64Only: dataURL.split(',')[1]
      });
    }
  }

  readAsDataURL(file: File): Promise<string> {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result));
      r.onerror = rej;
      r.readAsDataURL(file);
    });
  }

  resizeAndConvert(dataURL: string, mime: string, maxSide: number, quality: number): Promise<string> {
    return new Promise((res) => {
      const img = new Image();
      img.onload = () => {
        let w = img.width, h = img.height;
        if (maxSide > 0 && (w > maxSide || h > maxSide)) {
          if (w >= h) { h = Math.round(h * (maxSide / w)); w = maxSide; }
          else { w = Math.round(w * (maxSide / h)); h = maxSide; }
        }
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const ctx = c.getContext('2d')!;
        ctx.drawImage(img, 0, 0, w, h);
        res(c.toDataURL(mime, quality));
      };
      img.src = dataURL;
    });
  }

  async copy(it: any) {
    await navigator.clipboard.writeText(this.stripPrefix ? it.base64Only : it.dataURL);
    alert('已複製');
  }
  download(it: any) {
    const text = this.stripPrefix ? it.base64Only : it.dataURL;
    const blob = new Blob([text], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = it.name.replace(/\.[^.]+$/, '') + '.base64.txt';
    a.click();
    URL.revokeObjectURL(a.href);
  }
}

