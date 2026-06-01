import { useEffect, useState } from 'react';
import { FileUp, Library, ShieldCheck } from 'lucide-react';
import { getDocuments, uploadDocument } from '../services/api';

export function Knowledge() {
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    getDocuments().then(setDocuments).catch(() => setDocuments([]));
  }, []);

  async function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage('');
    try {
      const doc = await uploadDocument(file);
      setDocuments((items) => [doc, ...items]);
      setMessage('Document uploaded and indexed for AI support search.');
    } catch {
      setMessage('Upload failed. Use PDF, TXT, MD, or CSV under 8 MB.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[.85fr_1.15fr]">
      <section className="glass rounded-lg p-5">
        <div className="mb-5 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-lg bg-lime/10 text-lime">
            <FileUp size={22} />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-lime/80">RAG Knowledge Base</p>
            <h2 className="text-xl font-semibold text-white">Upload Support Documents</h2>
          </div>
        </div>
        <label className="grid min-h-48 cursor-pointer place-items-center rounded-lg border border-dashed border-cyan/30 bg-cyan/5 p-6 text-center transition hover:bg-cyan/10">
          <input type="file" className="hidden" accept=".pdf,.txt,.md,.csv" onChange={handleFile} />
          <span>
            <Library className="mx-auto mb-3 text-cyan" size={34} />
            <span className="block font-semibold text-white">{uploading ? 'Indexing...' : 'Choose company FAQ, PDF, or policy file'}</span>
            <span className="mt-2 block text-sm text-white/50">Secure upload with extension and size validation</span>
          </span>
        </label>
        {message && <p className="mt-4 rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-white/70">{message}</p>}
      </section>

      <section className="glass rounded-lg p-5">
        <div className="mb-5 flex items-center gap-2">
          <ShieldCheck size={18} className="text-cyan" />
          <h3 className="font-semibold text-white">Indexed Documents</h3>
        </div>
        <div className="grid gap-3">
          {documents.map((doc) => (
            <article key={doc.id} className="rounded-lg border border-white/10 bg-white/5 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-medium text-white">{doc.filename}</h4>
                  <p className="mt-1 text-sm text-white/50">{doc.kind.toUpperCase()} · {Math.ceil(doc.size / 1024)} KB · {doc.chunks} chunks</p>
                </div>
                <span className="rounded-md bg-lime/10 px-2 py-1 text-xs uppercase tracking-[0.14em] text-lime">Ready</span>
              </div>
            </article>
          ))}
          {!documents.length && <p className="rounded-lg border border-white/10 bg-white/5 p-4 text-sm text-white/50">Upload documents to make the AI answer from company policy and FAQ context.</p>}
        </div>
      </section>
    </div>
  );
}
