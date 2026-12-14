import { useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { toast } from 'sonner';
import { uploadImage, deleteImage } from '../../services/uploadService';
import { errorMessage } from '../../services/api';
import { Spinner } from './Feedback';
import Img from './Img';

// value: [{ url, publicId }]. Files are uploaded to Cloudinary via the API as soon as they are chosen.
export default function ImageUploader({ value = [], onChange, folder = 'general', max = 1 }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [fresh, setFresh] = useState(() => new Set()); // uploaded in this session but not saved yet

  const pick = async (e) => {
    const files = [...e.target.files].slice(0, max - value.length);
    e.target.value = '';
    if (!files.length) return;
    setBusy(true);
    try {
      const uploaded = [];
      for (const f of files) uploaded.push(await uploadImage(f, folder));
      setFresh((s) => new Set([...s, ...uploaded.map((u) => u.publicId)]));
      onChange([...value, ...uploaded]);
    } catch (err) {
      toast.error(errorMessage(err, 'Upload failed'));
    } finally { setBusy(false); }
  };

  const remove = (img) => {
    onChange(value.filter((v) => v.url !== img.url));
    // Only assets uploaded in this session are deleted right away; saved ones are cleaned up by the API on save.
    if (img.publicId && fresh.has(img.publicId)) deleteImage(img.publicId).catch(() => {});
  };

  return (
    <div className="flex flex-wrap gap-3">
      {value.map((img) => (
        <div key={img.url} className="relative h-24 w-32 overflow-hidden rounded-lg border border-slate-200">
          <Img src={img.url} className="h-full w-full object-cover" />
          <button type="button" onClick={() => remove(img)} aria-label="Remove image" className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-red-700 shadow"><X className="h-3.5 w-3.5" /></button>
        </div>
      ))}
      {value.length < max && (
        <button type="button" onClick={() => input.current.click()} disabled={busy} className="flex h-24 w-32 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-pine-200 text-sm text-pine-700 hover:bg-pine-50 disabled:opacity-60">
          {busy ? <Spinner /> : <ImagePlus className="h-5 w-5" />} {busy ? 'Uploading' : 'Add image'}
        </button>
      )}
      <input ref={input} type="file" accept="image/*" multiple={max > 1} hidden onChange={pick} />
    </div>
  );
}
