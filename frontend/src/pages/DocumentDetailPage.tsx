import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react';
import { api } from '@/services/api';

export function DocumentDetailPage() {
  const { id } = useParams();
  const [activePage, setActivePage] = useState(1);

  const { data: doc, isLoading } = useQuery({
    queryKey: ['document', id],
    queryFn: () => api.getDocument(id!),
    enabled: Boolean(id),
  });

  const { data: actions = [] } = useQuery({ queryKey: ['actions'], queryFn: api.listActions });

  if (isLoading || !doc) {
    return <div className="h-64 rounded-2xl bg-[#FFFEFA] border border-[#E5E1D7] animate-pulse" />;
  }

  const pageData = doc.pages.find((p) => p.pageNumber === activePage) ?? doc.pages[0];
  const linkedActions = actions.filter((a) =>
    a.evidence.some((e) => e.sourceId === doc.id && e.pageNumber === activePage)
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Link
          to="/app/documents"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#59684B] hover:text-[#24251F]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Documents
        </Link>
        <span className="font-mono-meta text-xs text-[#24251F]/60">
          {doc.fileName} • {doc.fileSizeLabel}
        </span>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 paper-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#59684B]" />
              <h2 className="text-base font-semibold">Document Page Preview</h2>
            </div>
            <div className="flex items-center gap-1.5">
              {doc.pages.map((p) => (
                <button
                  key={p.pageNumber}
                  type="button"
                  onClick={() => setActivePage(p.pageNumber)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono-meta cursor-pointer ${
                    activePage === p.pageNumber
                      ? 'bg-[#35422B] text-[#FFFEFA]'
                      : 'bg-[#F7F5EF] border border-[#E5E1D7] text-[#24251F]'
                  }`}
                >
                  Page {p.pageNumber}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#F7F5EF] border border-[#E5E1D7] p-6 min-h-[300px] whitespace-pre-line text-sm leading-relaxed text-[#24251F]/90 font-sans">
            {pageData?.content}
          </div>
        </div>

        <div className="lg:col-span-5 paper-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#C97854]" />
            <h2 className="text-base font-semibold">Extracted Actions (Page {activePage})</h2>
          </div>

          {linkedActions.length === 0 ? (
            <p className="text-sm text-[#24251F]/65">No actions linked to this page.</p>
          ) : (
            <div className="space-y-3">
              {linkedActions.map((act) => (
                <div key={act.id} className="rounded-xl bg-[#F7F5EF] border border-[#E5E1D7] p-4 space-y-2">
                  <p className="text-sm font-semibold text-[#24251F]">{act.title}</p>
                  <p className="text-xs text-[#59684B]">{act.englishSubtitle}</p>
                  <blockquote className="text-xs italic text-[#24251F]/80 border-l-2 border-[#C97854] pl-2.5">
                    “{act.evidence.find((e) => e.pageNumber === activePage)?.quotedText}”
                  </blockquote>
                  <p className="text-[11px] font-mono-meta text-[#C97854]">Deadline: {act.deadlineLabel}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
