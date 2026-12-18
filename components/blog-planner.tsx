"use client";
import {useEffect,useState} from "react";
import {api,adminHeaders} from "../lib/api-client";

const destinations = {"/crematoria/":"포항 화장장","/funeral-homes/board/":"빈소 현황","/funeral-homes/semyung/":"세명기독병원","/":"홈","/cost/":"가격 비교","/cost/#facility-cost":"시설료 계산","/cost/family/":"가족장","/cost/no-room/":"무빈소","/funeral-guide/":"준비 목록","/funeral-homes/":"장례식장","/funeral-homes/stmary/":"포항성모병원"};
const empty={title:"",keyword:"",planned:"",destination:"/cost/",draft:"",published_url:""};
type Post=typeof empty & {id?:number;revision?:number};
const state=(p:Post)=>p.published_url?"발행 기록":p.draft?"초안":"기획";

export function BlogPlanner({token}:{token:string}){
  const [posts,setPosts]=useState<Post[]>([]);
  const [p,set]=useState<Post>(empty);
  const [msg,say]=useState("");
  const [busy,wait]=useState(true);
  useEffect(()=>{
    let active=true;
    api<{posts:Post[]}>("/api/blog",{headers:adminHeaders(token)})
      .then(({posts})=>{if(active){setPosts(posts);set(posts[0]??empty)}})
      .catch(e=>{if(active)say(e.message)}).finally(()=>{if(active)wait(false)});
    return ()=>{active=false};
  },[token]);
  const change=(key:keyof typeof empty,value:string)=>{set({...p,[key]:value});say("")};
  const original=posts.find(row=>row.id===p.id)??empty;
  const dirty=Object.keys(empty).some(k=>original[k as keyof typeof empty]!==p[k as keyof typeof empty]);
  const select=(row:Post)=>{
    if(dirty&&!confirm("저장하지 않은 변경 사항을 버리고 이동할까요?"))return;
    set(row);say("");
  };
  async function save(){
    wait(true);say("");
    try {
      const {post}=await api<{post:Post}>("/api/blog",{method:"POST",headers:{...adminHeaders(token),"Content-Type":"application/json"},body:JSON.stringify(p)});
      setPosts(rows=>[...rows.filter(r=>r.id!==post.id),post].sort((a,b)=>a.planned.localeCompare(b.planned)));
      set(post);say("관리자 원고에 저장했습니다. 네이버에는 발행되지 않습니다.");
    }catch(e){say(e instanceof Error?e.message:"저장 오류")}finally{wait(false)}
  }
  const target=new URL(p.destination,"https://pojmo.pohang-yewon.workers.dev");
  const destination=target.pathname+target.hash;
  if(!target.search) target.search="?utm_source=naver_blog&utm_medium=referral&utm_campaign=post_"+p.id;
  const link=p.id?target.href:"";
  return <section className="my-8 border bg-white p-5 md:p-8">
    <div className="flex items-center justify-between gap-2"><h2 className="text-xl font-semibold">블로그 발행 계획 · {posts.length}건</h2>
      <button className="action" disabled={busy} onClick={()=>select(empty)}>새 글</button></div>
    <p className="my-4 text-sm text-slate-600">예정일은 편집 일정입니다. 네이버에서 직접 발행한 뒤 글 주소를 기록하세요. 현재 방문·전환 집계는 꺼져 있습니다.</p>
    <div className="grid gap-6 lg:grid-cols-[2fr_3fr]">
      <div className="max-h-72 overflow-auto lg:max-h-[640px]">{posts.map(row=>
        <button key={row.id} disabled={busy} onClick={()=>select(row)} aria-pressed={row.id===p.id} className="block w-full border-b p-4 text-left aria-pressed:bg-[#14243a] aria-pressed:text-white">
          <small>{row.planned} · {state(row)}</small><span className="mt-1 block">{row.title}</span></button>)}</div>
      <form onSubmit={e=>{e.preventDefault();void save()}}>
        <fieldset disabled={busy} className="grid min-w-0 gap-3 text-sm">
          <label>제목<input className="field" required maxLength={100} value={p.title} onChange={e=>change("title",e.target.value)}/></label>
          <div className="grid gap-3 sm:grid-cols-2"><label>목표 검색어<input className="field" required maxLength={60} value={p.keyword} onChange={e=>change("keyword",e.target.value)}/></label>
          <label>예정일<input className="field" required type="date" value={p.planned} onChange={e=>change("planned",e.target.value)}/></label></div>
          <label>홈페이지 연결<select className="field" value={destination} onChange={e=>{
            const next=new URL(e.target.value,target);
            next.search=target.search;
            change("destination",next.pathname+next.search+next.hash);
          }}>{Object.entries(destinations).map(([url,label])=><option key={url} value={url}>{label}</option>)}</select></label>
          <div className="flex flex-wrap gap-4 underline">
            {original.published_url&&<a href={original.published_url} target="_blank" rel="noreferrer">발행 글 보기 ↗</a>}
            {p.keyword&&<a href={"https://search.naver.com/search.naver?query="+encodeURIComponent(p.keyword)} target="_blank" rel="noreferrer">네이버 검색 확인 ↗</a>}
            {link&&<a href={link} target="_blank" rel="noreferrer">연결 페이지 열기 ↗</a>}
          </div>
          {link&&<input className="field" readOnly aria-label="글별 연결 주소" value={link} onFocus={e=>e.target.select()}/>}
          <label>원고 · {p.draft.length} / 4500<textarea rows={12} maxLength={4500} className="field leading-6" value={p.draft} onChange={e=>change("draft",e.target.value)}/></label>
          {p.draft.trim() && posts.some(r=>r.id!==p.id&&r.draft.replace(/\s/g,"")===p.draft.replace(/\s/g,""))&&<p>동일한 원고가 이미 있습니다.</p>}
          <label>발행한 네이버 글 주소 (선택)<input className="field" type="url" value={p.published_url} onChange={e=>change("published_url",e.target.value)}/></label>
          <div className="flex flex-wrap gap-3"><button className="action">원고 저장</button>
          <button type="button" disabled={!p.draft} onClick={()=>navigator.clipboard.writeText(p.draft).then(()=>say("원고를 복사했습니다.")).catch(()=>say("원고를 직접 선택해 복사하세요."))}>원고 복사</button>
          <a className="self-center underline" target="_blank" rel="noreferrer" href="https://blog.naver.com/GoBlogWrite.naver">네이버 글쓰기 ↗</a></div>
        </fieldset>
        <p role="status" className="mt-2 text-sm">{busy?"처리 중…":msg|| (dirty?"저장 전 변경 사항이 있습니다.":"")}</p>
      </form>
    </div>
  </section>
}
