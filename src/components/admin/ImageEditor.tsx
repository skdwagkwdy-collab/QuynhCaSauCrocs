"use client";

import { useState } from "react";
import { LIMITS } from "@/lib/admin/types";
import { Notice } from "./Notice";
import { inputClass } from "./styles";
import { Thumb } from "./Thumb";

/** file có giá trị nghĩa là ảnh mới chọn, chưa tải lên; src khi đó là địa chỉ blob: để xem trước. */
export type EditorImage = { key: string; src: string; alt: string; file?: File };

type Props = { images: EditorImage[]; onChange: (images: EditorImage[]) => void; disabled: boolean };

const link = "min-h-11 px-2 text-sm font-medium hover:underline";

export function ImageEditor({ images, onChange, disabled }: Props) {
  const [error, setError] = useState<string>();

  const add = (files: File[]) => {
    const room = LIMITS.images - images.length;
    setError(files.length > room ? `Mỗi sản phẩm tối đa ${LIMITS.images} ảnh, nên chỉ thêm được ${room} ảnh.` : undefined);
    onChange([
      ...images,
      ...files.slice(0, room).map((file) => {
        const src = URL.createObjectURL(file);
        return { key: src, src, alt: "", file };
      }),
    ]);
  };

  return (
    <fieldset disabled={disabled} className="grid gap-3">
      <legend className="sr-only">Hình ảnh sản phẩm</legend>
      {images.map((image, i) => (
        <div key={image.key} className="flex gap-3">
          <Thumb src={image.src} className="size-24" />
          <div className="min-w-0 flex-1">
            <input
              aria-label={`Chú thích ảnh ${i + 1}`}
              placeholder="Chú thích ảnh (không bắt buộc)"
              maxLength={LIMITS.alt}
              value={image.alt}
              onChange={(e) => onChange(images.map((x) => (x === image ? { ...x, alt: e.target.value } : x)))}
              className={inputClass}
            />
            <div className="flex items-center justify-between">
              {i === 0 ? (
                <span className="px-2 text-sm text-muted">Ảnh đại diện</span>
              ) : (
                <button type="button" className={`${link} text-moss`} onClick={() => onChange([image, ...images.filter((x) => x !== image)])}>
                  Đặt làm đại diện
                </button>
              )}
              <button type="button" aria-label={`Bỏ ảnh ${i + 1}`} className={`${link} text-red-700`} onClick={() => { if (image.file) URL.revokeObjectURL(image.src); onChange(images.filter((x) => x !== image)); }}>
                Bỏ ảnh
              </button>
            </div>
          </div>
        </div>
      ))}
      <Notice error={error} />
      {images.length < LIMITS.images && (
        <label className="btn cursor-pointer border-2 border-dashed border-line bg-mist hover:border-moss has-focus-visible:outline-2 has-focus-visible:outline-moss">
          Chọn ảnh
          {/* Ghi rõ jpeg/png/webp để iPhone tự đổi ảnh HEIC sang JPEG */}
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => {
              add([...(e.target.files ?? [])]);
              e.target.value = "";
            }}
          />
        </label>
      )}
    </fieldset>
  );
}
