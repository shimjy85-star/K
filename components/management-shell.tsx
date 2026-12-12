import type { ReactNode } from "react";

export function ManagementShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return <main className="mx-auto min-h-screen max-w-6xl px-5 py-10 sm:px-10">
    <nav aria-label="관리 메뉴" className="mb-12 flex flex-wrap gap-5 border-b border-slate-200 pb-5 text-sm text-slate-500">
      <a href="/">홈페이지</a><a href="/admin/dashboard/">전환 대시보드</a><a href="/obituary/create/">부고장 등록</a>
    </nav>
    <h1 className="font-serif text-3xl leading-relaxed">{title}</h1><p className="mb-10 mt-3 text-sm leading-7 text-slate-500">{subtitle}</p>{children}
  </main>;
}
