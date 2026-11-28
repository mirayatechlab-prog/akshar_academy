import type {ReactNode} from 'react';
import { ResilientImage } from './ResilientImage';

interface PhotoFieldProps {
  value: string;
  preview?: ReactNode;
  disabled: boolean;
  uploading: boolean;
  onChange: (value: string) => void;
  onUpload: (file: File) => Promise<void>;
}

export function PhotoField({value, preview, disabled, uploading, onChange, onUpload}: PhotoFieldProps) {
  return (
    <div className="mt-5 rounded-xl border border-brand-border p-4 space-y-4">
      <h4 className="text-sm font-semibold">Photo</h4>
      {(value || preview) && (
        <div className="flex items-center gap-4">
          {preview || <ResilientImage src={value} alt="Selected photo preview" className="w-24 h-24 rounded-xl object-cover object-top" />}
          <button type="button" disabled={disabled} onClick={() => onChange('')} className="text-sm text-red-700 underline disabled:opacity-50">
            Remove photo
          </button>
        </div>
      )}
      <label className="block text-sm font-medium">
        {value || preview ? 'Replace photo' : 'Upload photo'}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={disabled}
          aria-describedby="photo-help"
          className="mt-2 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-brand-indigo-soft file:px-4 file:py-2 file:text-brand-indigo disabled:opacity-50"
          onChange={event => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void onUpload(file);
          }}
        />
      </label>
      <p id="photo-help" className="text-xs text-slate-500">JPEG, PNG, or WebP, up to 5 MB. Save and publish to show your photo on the website.</p>
      {uploading && <p role="status" className="text-sm text-brand-indigo">Uploading photo…</p>}
      <label className="block text-sm font-medium">
        Or use an image URL
        <input
          type="text"
          value={value}
          disabled={disabled}
          maxLength={2000}
          placeholder="https://… or /assets/…"
          onChange={event => onChange(event.target.value)}
          className="mt-2 w-full rounded-lg border border-brand-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-indigo disabled:opacity-50"
        />
      </label>
    </div>
  );
}
