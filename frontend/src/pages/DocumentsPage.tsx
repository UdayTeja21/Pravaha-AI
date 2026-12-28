import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowRight, FileText, Search, Trash2, Upload } from 'lucide-react';
import { api } from '@/services/api';

export function DocumentsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [query, setQuery] = useState('');

  const { data: documents = [] } = useQuery({ queryKey: ['documents'], queryFn: api.listDocuments });

  const uploadMutation = useMutation({
    mutationFn: api.uploadDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });

  const docs = documents.filter(
    (d) =>
      d.fileName.toLowerCase().includes(query.toLowerCase()) ||
      d.summary.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono-meta text-xs uppercase tracking-wider text-[#59684B]">Document Library</p>
          <h1 className="font-editorial text-3xl text-[#24251F] mt-1">Uploaded documents &amp; circulars</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#59684B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search documents..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FFFEFA] border border-[#E5E1D7] text-sm outline-none focus:border-[#59684B]"
            />
          </div>

          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#35422B] text-[#FFFEFA] text-xs font-semibold hover:bg-[#59684B] transition-colors cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Upload Document
            <input
              type="file"
              accept=".pdf,.txt,.md,image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadMutation.mutate(f);
              }}
            />
          </label>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {docs.map((doc) => (
          <motion.div
            key={doc.id}
            whileHover={{ y: -2 }}
            onClick={() => navigate(`/app/documents/${doc.id}`)}
            className="paper-card paper-card-hover rounded-2xl p-5 cursor-pointer flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E8ECF4] text-[#4C6085] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#24251F]">{doc.fileName}</h2>
                  <p className="text-xs font-mono-meta text-[#24251F]/55">
                    {doc.fileSizeLabel} • {doc.pageCount} page(s) • {doc.uploadedAt}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E9EFE6] text-[#59684B]">
                  {doc.status}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteMutation.mutate(doc.id);
                  }}
                  className="p-1.5 rounded-lg hover:bg-[#F9EAE3] text-[#24251F]/50 hover:text-[#C97854]"
                  aria-label="Delete document"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <p className="text-sm text-[#24251F]/75">{doc.summary}</p>

            <div className="flex items-center justify-between pt-2 border-t border-[#E5E1D7]/70 text-xs font-semibold text-[#35422B]">
              <span>Inspect page-level evidence</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
