import { useMemo, useRef, useState } from 'react';
import {
  Upload,
  FileText,
  Image as ImageIcon,
  Film,
  Music,
  Download,
  Eye,
  Trash2,
  X,
  Paperclip,
  Search,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/providers/AuthProvider';
import { useSupabaseTable } from '@/hooks/use-supabase-table';
import { linkEntities, logGlobalActivity } from '@/engines/relationship-engine';

export interface M360Document {
  id: string;
  bucket_name: string;
  storage_path: string;
  file_name: string;
  mime_type: string | null;
  file_size_bytes: number;
  module_id: string;
  category: string | null;
  tags: string[];
  version: number;
  is_archived: boolean;
  notes: string | null;
  created_at: string;
}

interface UniversalFileManagerProps {
  moduleId?: string;
  entityType?: string;
  entityId?: string;
  compact?: boolean;
}

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([
  'pdf', 'doc', 'docx', 'xls', 'xlsx', 'csv', 'ppt', 'pptx', 'txt', 'md',
  'png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'mp3', 'wav', 'm4a', 'ogg',
  'mp4', 'webm', 'ts', 'tsx', 'js', 'py', 'java', 'json', 'zip',
]);

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function UniversalFileManager({
  moduleId = 'knowledge',
  entityType,
  entityId,
  compact = false,
}: UniversalFileManagerProps) {
  const { user } = useAuth();
  const docs = useSupabaseTable<M360Document>('m360_documents', {
    filters: compact && moduleId ? { module_id: moduleId } : undefined,
  });
  const links = useSupabaseTable<{
    id: string;
    source_type: string;
    source_id: string;
    target_type: string;
    target_id: string;
  }>('m360_entity_links');

  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [previewDoc, setPreviewDoc] = useState<{ doc: M360Document; url: string; textContent?: string } | null>(null);

  const visibleDocs = useMemo(() => {
    let list = docs.data.filter((d) => !d.is_archived);
    if (entityType && entityId) {
      const linkedDocIds = new Set(
        links.data
          .filter(
            (l) =>
              (l.source_type === entityType && l.source_id === entityId && l.target_type === 'document') ||
              (l.target_type === entityType && l.target_id === entityId && l.source_type === 'document'),
          )
          .map((l) => (l.target_type === 'document' ? l.target_id : l.source_id)),
      );
      list = list.filter((d) => linkedDocIds.has(d.id));
    }
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (d) =>
        d.file_name.toLowerCase().includes(q) ||
        d.module_id.toLowerCase().includes(q) ||
        (d.category ?? '').toLowerCase().includes(q),
    );
  }, [docs.data, links.data, entityType, entityId, search]);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || !supabase || !user?.id) return;
    setError(null);
    setUploading(true);

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
        if (!ALLOWED_EXTENSIONS.has(ext)) {
          throw new Error(`Unsupported file type: .${ext}`);
        }
        if (file.size > MAX_FILE_BYTES) {
          throw new Error(`${file.name} exceeds 25 MB limit.`);
        }

        setUploadProgress(`Uploading ${file.name} (${i + 1}/${files.length})...`);
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const storagePath = `${user.id}/${moduleId}/${Date.now()}-${safeName}`;
        const bucket = 'm360-private-docs';

        const { error: upErr } = await supabase.storage
          .from(bucket)
          .upload(storagePath, file, { contentType: file.type || 'application/octet-stream', upsert: false });

        if (upErr) {
          throw new Error(upErr.message);
        }

        const created = await docs.createRecord({
          bucket_name: bucket,
          storage_path: storagePath,
          file_name: file.name,
          mime_type: file.type || 'application/octet-stream',
          file_size_bytes: file.size,
          module_id: moduleId,
          category: ext,
          tags: [moduleId, ext],
          version: 1,
          is_archived: false,
        });

        if (entityType && entityId && created?.id) {
          await linkEntities({
            ownerId: user.id,
            sourceType: entityType,
            sourceId: entityId,
            targetType: 'document',
            targetId: created.id,
            relationshipType: 'attachment',
          });
          await links.refetch();
        }

        await logGlobalActivity({
          ownerId: user.id,
          moduleId,
          entityType: 'document',
          entityId: created?.id,
          action: 'upload',
          summary: `Uploaded ${file.name} (${formatBytes(file.size)})`,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'File upload failed');
    } finally {
      setUploading(false);
      setUploadProgress(null);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const openPreview = async (doc: M360Document) => {
    if (!supabase) return;
    setError(null);
    const { data, error: signErr } = await supabase.storage
      .from(doc.bucket_name)
      .createSignedUrl(doc.storage_path, 300);
    if (signErr || !data?.signedUrl) {
      setError(signErr?.message || 'Failed to generate signed URL');
      return;
    }
    let textContent: string | undefined;
    if (
      doc.mime_type?.startsWith('text/') ||
      /\.(md|txt|csv|json|ts|tsx|js|py|java)$/i.test(doc.file_name)
    ) {
      try {
        const resp = await fetch(data.signedUrl);
        textContent = await resp.text();
      } catch {
        textContent = undefined;
      }
    }
    setPreviewDoc({ doc, url: data.signedUrl, textContent });
  };

  const downloadFile = async (doc: M360Document) => {
    if (!supabase) return;
    const { data, error: signErr } = await supabase.storage
      .from(doc.bucket_name)
      .createSignedUrl(doc.storage_path, 120, { download: doc.file_name });
    if (signErr || !data?.signedUrl) {
      setError(signErr?.message || 'Download link failed');
      return;
    }
    window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
  };

  const deleteFile = async (doc: M360Document) => {
    if (!supabase) return;
    await supabase.storage.from(doc.bucket_name).remove([doc.storage_path]);
    await docs.deleteRecord(doc.id);
    if (previewDoc?.doc.id === doc.id) setPreviewDoc(null);
  };

  const getIcon = (mime: string | null, name: string) => {
    if (mime?.startsWith('image/')) return <ImageIcon className="w-4 h-4 shrink-0" />;
    if (mime?.startsWith('video/')) return <Film className="w-4 h-4 shrink-0" />;
    if (mime?.startsWith('audio/')) return <Music className="w-4 h-4 shrink-0" />;
    if (name.endsWith('.pdf')) return <FileText className="w-4 h-4 shrink-0" />;
    return <Paperclip className="w-4 h-4 shrink-0" />;
  };

  return (
    <div className="space-y-4">
      {!compact && (
        <div>
          <h2 className="font-headline text-xl font-semibold">Universal Document & Media Centre</h2>
          <p className="text-xs text-[var(--m360-text-muted)]">
            Private Supabase Storage with 5-minute signed URLs · Supports PDF, DOCX, XLSX, CSV, Images, Audio, Video & Code
          </p>
        </div>
      )}

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className="m360-card p-4 border-dashed border-2 border-[var(--m360-border)] flex flex-col sm:flex-row items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[var(--m360-surface-secondary)] flex items-center justify-center shrink-0">
            <Upload className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold truncate">
              {uploadProgress || 'Upload private documents, PDFs, photos, audio or code'}
            </div>
            <div className="text-[11px] text-[var(--m360-text-muted)]">
              Max 25 MB per file · Private bucket · Zero public URLs
            </div>
          </div>
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="w-full sm:w-auto px-4 py-2 rounded-lg bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium shrink-0 disabled:opacity-50"
        >
          {uploading ? 'Uploading...' : 'Select Files'}
        </button>
      </div>

      {error && <p className="text-xs text-[var(--m360-error)]">{error}</p>}

      {!compact && (
        <div className="flex items-center gap-2 max-w-sm px-3 py-2 rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface)]">
          <Search className="w-3.5 h-3.5 text-[var(--m360-text-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search uploaded files..."
            className="w-full bg-transparent text-xs outline-none"
          />
        </div>
      )}

      {/* Files List */}
      {visibleDocs.length === 0 ? (
        <div className="m360-card p-6 text-center text-xs text-[var(--m360-text-muted)]">
          No files attached yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {visibleDocs.map((doc) => (
            <div key={doc.id} className="m360-card p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {getIcon(doc.mime_type, doc.file_name)}
                <div className="min-w-0">
                  <div className="text-xs font-medium truncate">{doc.file_name}</div>
                  <div className="text-[10px] font-mono text-[var(--m360-text-muted)]">
                    {doc.module_id} · {formatBytes(doc.file_size_bytes)} · v{doc.version}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openPreview(doc)}
                  className="p-2 rounded border border-[var(--m360-border)] hover:bg-[var(--m360-surface-secondary)]"
                  title="Preview"
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => downloadFile(doc)}
                  className="p-2 rounded border border-[var(--m360-border)] hover:bg-[var(--m360-surface-secondary)]"
                  title="Download"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteFile(doc)}
                  className="p-2 rounded text-[var(--m360-text-muted)] hover:text-[var(--m360-error)]"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Document Preview Studio */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4">
          <div className="m360-card w-full max-w-4xl h-[100dvh] sm:h-[85dvh] rounded-none sm:rounded-2xl flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--m360-border)] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-semibold truncate">{previewDoc.doc.file_name}</div>
                <div className="text-[10px] font-mono text-[var(--m360-text-muted)]">
                  Signed URL (5 min) · {formatBytes(previewDoc.doc.file_size_bytes)}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadFile(previewDoc.doc)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[var(--m360-border)] text-xs"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 rounded hover:bg-[var(--m360-surface-secondary)]"
                  aria-label="Close document preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-4 bg-[var(--m360-bg)] flex items-center justify-center">
              {previewDoc.doc.mime_type?.startsWith('image/') ? (
                <img src={previewDoc.url} alt={previewDoc.doc.file_name} className="max-h-full max-w-full rounded object-contain" />
              ) : previewDoc.doc.file_name.toLowerCase().endsWith('.pdf') ? (
                <iframe src={previewDoc.url} title={previewDoc.doc.file_name} className="w-full h-full rounded border border-[var(--m360-border)] bg-white" />
              ) : previewDoc.doc.mime_type?.startsWith('audio/') ? (
                <audio controls src={previewDoc.url} className="w-full max-w-md" />
              ) : previewDoc.doc.mime_type?.startsWith('video/') ? (
                <video controls src={previewDoc.url} className="max-h-full max-w-full rounded" />
              ) : previewDoc.textContent !== undefined ? (
                <pre className="w-full h-full p-4 rounded border border-[var(--m360-border)] bg-[var(--m360-surface)] text-xs font-mono overflow-auto whitespace-pre-wrap">
                  {previewDoc.textContent}
                </pre>
              ) : (
                <div className="text-center space-y-3">
                  <p className="text-xs text-[var(--m360-text-muted)]">
                    Inline preview is not supported for this binary format. Use Download to open safely.
                  </p>
                  <button
                    type="button"
                    onClick={() => downloadFile(previewDoc.doc)}
                    className="px-4 py-2 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium"
                  >
                    Download {previewDoc.doc.file_name}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
