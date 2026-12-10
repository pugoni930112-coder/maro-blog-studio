import { useRef, useState } from 'react'
import type { ChangeEvent, DragEvent, ReactNode } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BookOpen, CalendarDays, Check, ChevronDown, ChevronRight, CircleHelp, Clock3, CloudUpload, Coffee, FileText, Image, LayoutDashboard, Leaf, Lightbulb, Menu, MoreHorizontal, Plus, Search, Settings, Sparkles, Upload, Users, X } from 'lucide-react'

type Photo = { id: string; name: string; url: string; source?: string }
type Page = 'dashboard' | 'create' | 'photos' | 'posts' | 'settings'
const seedPhotos: Photo[] = [
  { id: 'a', name: '오늘의 테이블', url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=700&q=80' },
  { id: 'b', name: '파스타 한 접시', url: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=700&q=80' },
  { id: 'c', name: '따뜻한 커피', url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=700&q=80' },
  { id: 'd', name: '레스토랑 공간', url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=700&q=80' },
]
const nav: { id: Page; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: '대시보드', icon: LayoutDashboard }, { id: 'create', label: '새 블로그 작성', icon: Plus },
  { id: 'photos', label: '사진 보관함', icon: Image }, { id: 'posts', label: '작성한 글', icon: FileText }, { id: 'settings', label: '설정', icon: Settings },
]

function App() {
  const [page, setPage] = useState<Page>('dashboard')
  const [photos, setPhotos] = useState<Photo[]>([])
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [draggingFiles, setDraggingFiles] = useState(false)
  const [restaurant, setRestaurant] = useState('')
  const [date, setDate] = useState('')
  const [guests, setGuests] = useState('')
  const [menus, setMenus] = useState('')
  const [memo, setMemo] = useState('')
  const [notice, setNotice] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  function addFiles(files: FileList | File[]) {
    const selected = Array.from(files).filter(file => file.type.startsWith('image/'))
    if (!selected.length) { setNotice('이미지 파일을 선택해 주세요.'); return }
    setPhotos(current => {
      const available = Math.max(0, 50 - current.length)
      if (selected.length > available) setNotice(`사진은 최대 50장까지 담을 수 있어요. ${available}장만 추가했습니다.`)
      const additions = selected.slice(0, available).map(file => ({ id: crypto.randomUUID(), name: file.name, url: URL.createObjectURL(file), source: 'local' }))
      return [...current, ...additions]
    })
    if (selected.length <= 50 - photos.length) setNotice(`${selected.length}장의 사진을 추가했어요.`)
  }
  function onFiles(e: ChangeEvent<HTMLInputElement>) { if (e.target.files) addFiles(e.target.files); e.target.value = '' }
  function onDrop(e: DragEvent<HTMLDivElement>) { e.preventDefault(); setDraggingFiles(false); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files) }
  function movePhoto(from: number, to: number) { setPhotos(current => { if (to < 0 || to >= current.length) return current; const copy = [...current]; const [item] = copy.splice(from, 1); copy.splice(to, 0, item); return copy }) }
  function removePhoto(id: string) { setPhotos(current => { const target = current.find(p => p.id === id); if (target?.source === 'local') URL.revokeObjectURL(target.url); return current.filter(p => p.id !== id) }) }

  const pageTitle = nav.find(item => item.id === page)?.label ?? '대시보드'
  return <div className="app-shell">
    <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
      <a className="brand" href="#home" onClick={e => { e.preventDefault(); setPage('dashboard') }}><span className="brand-mark"><Leaf size={20} /></span><span><strong>MARO</strong><small>BLOG STUDIO</small></span></a>
      <button className="workspace-switch"><span className="workspace-avatar">M</span><span className="workspace-name"><strong>마로의 작업실</strong><small>개인 워크스페이스</small></span><ChevronDown size={15} /></button>
      <p className="nav-caption">워크스페이스</p>
      <nav>{nav.map(({ id, label, icon: Icon }) => <button key={id} className={`nav-item ${page === id ? 'active' : ''}`} onClick={() => { setPage(id); setMobileMenu(false) }}><Icon size={18} strokeWidth={1.8} /><span>{label}</span>{id === 'posts' && <span className="nav-count">3</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="plan-card"><div className="plan-icon"><Sparkles size={16} /></div><strong>오늘도 기록을 시작해요</strong><p>사진 한 장이 좋은 글의 시작이 될 수 있어요.</p><button onClick={() => setPage('create')}>새 글 작성하기 <ArrowRight size={14} /></button></div><button className="help-link"><CircleHelp size={17} /> 도움말 및 가이드</button><div className="profile"><div className="profile-avatar">김</div><div><strong>마로</strong><small>내 계정</small></div><MoreHorizontal size={19} className="profile-more" /></div></div>
    </aside>
    {mobileMenu && <button aria-label="메뉴 닫기" className="scrim" onClick={() => setMobileMenu(false)} />}
    <main className="main-area"><header className="topbar"><button className="mobile-menu" aria-label="메뉴 열기" onClick={() => setMobileMenu(true)}><Menu size={21} /></button><div className="breadcrumb">MARO BLOG STUDIO <ChevronRight size={14} /> <strong>{pageTitle}</strong></div><div className="top-actions"><button className="icon-button" aria-label="검색"><Search size={18} /></button><span className="top-divider" /><button className="today-chip"><span className="online-dot" />작업 공간이 준비됐어요</button><div className="top-avatar">김</div></div></header>
      {page === 'dashboard' && <Dashboard goCreate={() => setPage('create')} photos={photos} go={setPage} />}
      {page === 'create' && <section className="content create-content"><div className="page-heading"><div><span className="eyebrow"><span className="eyebrow-dot" />새로운 기록</span><h1>새 블로그 작성</h1><p>사진과 방문 정보를 입력하면 글쓰기 준비가 끝나요.</p></div><button className="back-button" onClick={() => setPage('dashboard')}><ArrowLeft size={16} /> 대시보드</button></div>
        <div className="editor-layout"><div className="editor-main"><section className="panel photo-panel"><div className="section-heading"><span className="section-icon mint"><Image size={17} /></span><div><h2>방문 사진</h2><p>사진을 올리고, 블로그에 보여줄 순서를 정해보세요.</p></div><span className={`photo-counter ${photos.length >= 20 ? 'ready' : ''}`}><strong>{photos.length}</strong> / 50장</span></div>
          <div className={`upload-zone ${draggingFiles ? 'drag-active' : ''}`} onDragOver={e => { e.preventDefault(); setDraggingFiles(true) }} onDragLeave={() => setDraggingFiles(false)} onDrop={onDrop} onClick={() => inputRef.current?.click()} role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click() }}><input ref={inputRef} type="file" accept="image/*" multiple onChange={onFiles} hidden /><div className="upload-icon"><CloudUpload size={22} /></div><strong>사진을 여기로 끌어오거나 <span>파일 선택</span></strong><small>JPG, PNG, WEBP · 최대 50장까지 업로드할 수 있어요.</small><div className="upload-actions"><span><Check size={13} /> 원하는 순서로 정렬</span><span><Check size={13} /> 언제든 삭제 가능</span></div></div>
          {photos.length === 0 && <button className="sample-link" onClick={() => { setPhotos(seedPhotos); setNotice('샘플 사진 4장을 불러왔어요. 순서를 바꾸거나 삭제해보세요.') }}><Sparkles size={14} /> 샘플 사진으로 먼저 둘러보기</button>}
          {photos.length > 0 && <div className="photo-grid-wrap"><div className="photo-grid-head"><strong>업로드한 사진 <span>{photos.length}</span></strong><button onClick={() => inputRef.current?.click()}><Plus size={15} /> 사진 추가</button></div><div className="photo-grid">{photos.map((photo, index) => <div key={photo.id} className={`photo-item ${dragIndex === index ? 'is-dragging' : ''}`} draggable onDragStart={() => setDragIndex(index)} onDragOver={e => { if (dragIndex !== null) e.preventDefault() }} onDrop={e => { e.preventDefault(); if (dragIndex !== null) movePhoto(dragIndex, index); setDragIndex(null) }} onDragEnd={() => setDragIndex(null)}><img src={photo.url} alt={photo.name} /><span className="photo-number">{String(index + 1).padStart(2, '0')}</span><button className="delete-photo" aria-label={`${photo.name} 삭제`} onClick={() => removePhoto(photo.id)}><X size={13} /></button><span className="photo-name">{photo.name}</span><div className="photo-reorder"><button aria-label="위로 이동" disabled={index === 0} onClick={() => movePhoto(index, index - 1)}><ArrowUp size={13} /></button><button aria-label="아래로 이동" disabled={index === photos.length - 1} onClick={() => movePhoto(index, index + 1)}><ArrowDown size={13} /></button></div></div>)}</div></div>}
          <div className="photo-tip"><Lightbulb size={16} /><span><strong>좋은 글을 위한 팁</strong> 음식 사진과 공간 사진을 함께 올리면 방문 기록이 더 풍성해져요.</span></div>
        </section>
        <section className="panel info-panel"><div className="section-heading"><span className="section-icon lavender"><FileText size={17} /></span><div><h2>방문 정보</h2><p>기억하고 싶은 내용을 편하게 적어주세요.</p></div><span className="optional-tag">모두 선택 입력</span></div><div className="form-grid"><label className="field"><span>식당명 <i>선택</i></span><div className="input-wrap"><Coffee size={16} /><input value={restaurant} onChange={e => setRestaurant(e.target.value)} placeholder="예: 성수동 작은 식탁" /></div></label><label className="field"><span>방문 날짜 <i>선택</i></span><div className="input-wrap"><CalendarDays size={16} /><input type="date" value={date} onChange={e => setDate(e.target.value)} /></div></label><label className="field"><span>방문 인원 <i>선택</i></span><div className="input-wrap"><Users size={16} /><input value={guests} onChange={e => setGuests(e.target.value)} placeholder="예: 친구와 둘이" /></div></label><label className="field"><span>주문 메뉴 <i>선택</i></span><div className="input-wrap"><BookOpen size={16} /><input value={menus} onChange={e => setMenus(e.target.value)} placeholder="예: 파스타, 아메리카노" /></div></label><label className="field field-wide"><span>추가 메모 <i>선택</i></span><textarea value={memo} onChange={e => setMemo(e.target.value)} placeholder="맛, 분위기, 기억하고 싶은 순간을 적어주세요." rows={3} /></label></div></section></div>
          <aside className="editor-aside"><div className="side-note"><div className="note-icon"><Sparkles size={17} /></div><h3>이렇게 진행돼요</h3><div className="step"><span>1</span><div><strong>사진과 정보 입력</strong><small>오늘 방문한 곳을 기록해요.</small></div></div><div className="step"><span>2</span><div><strong>사진 확인 및 정리</strong><small>사진 순서를 원하는 대로 바꿔요.</small></div></div><div className="step"><span>3</span><div><strong>글쓰기 준비 완료</strong><small>다음 단계에서 글을 완성해요.</small></div></div><div className="side-note-separator"/><p className="privacy-note"><Check size={14} /> 입력한 내용은 이 화면에서만 사용돼요.</p></div><button className="draft-button" onClick={() => setNotice('작성 내용은 이 브라우저 화면에 표시되어 있어요. 저장 기능은 다음 개발 단계에서 추가할 예정이에요.')}><FileText size={16} /> 임시 저장</button><button className="generate-button" onClick={() => setNotice(photos.length ? '사진과 방문 정보를 확인했어요. AI 글쓰기 기능은 다음 개발 단계에서 연결할 예정이에요.' : '먼저 방문 사진을 한 장 이상 추가해 주세요.')}><Sparkles size={17} /> 블로그 글 작성 준비 <ArrowRight size={17} /></button><p className="ai-disclaimer">AI 글쓰기는 아직 연결되지 않았어요.</p></aside></div>
      </section>}
      {page !== 'dashboard' && page !== 'create' && <SimplePage page={page} photos={photos} goCreate={() => setPage('create')} />}
      {notice && <div className="toast" role="status"><Check size={16} />{notice}<button aria-label="알림 닫기" onClick={() => setNotice('')}><X size={15} /></button></div>}
    </main>
  </div>
}

function Dashboard({ goCreate, photos, go }: { goCreate: () => void; photos: Photo[]; go: (page: Page) => void }) {
  return <section className="content dashboard-content"><div className="welcome-banner"><div className="welcome-copy"><span className="eyebrow"><span className="eyebrow-dot" />당신의 기록을 위한 공간</span><h1>안녕하세요, 마로님 <span>반가워요!</span></h1><p>오늘의 작은 순간도 블로그의 좋은 이야기가 될 수 있어요.</p><button className="primary-button" onClick={goCreate}><Plus size={17} /> 새 블로그 작성하기 <ArrowRight size={16} /></button></div><div className="banner-art" aria-hidden="true"><div className="art-sun"/><div className="art-card art-card-back"><div/></div><div className="art-card art-card-front"><div className="art-photo"><span>m</span></div><div className="art-lines"><i/><i/><i/></div><Sparkles className="art-sparkle" size={17}/></div><div className="art-leaf"><Leaf size={27}/></div></div><span className="banner-stamp">YOUR<br/>STORY<br/><b>STARTS HERE</b></span></div>
    <div className="stats-grid"><Stat icon={<FileText size={17}/>} label="작성한 글" value="3" suffix="편" hint="지난달보다 1편 더 썼어요" color="peach"/><Stat icon={<Image size={17}/>} label="모아둔 사진" value={String(photos.length || 24)} suffix="장" hint="소중한 순간들이 모였어요" color="mint"/><Stat icon={<Clock3 size={17}/>} label="작성 중인 글" value="1" suffix="편" hint="언제든 이어서 작성할 수 있어요" color="lilac"/></div>
    <div className="dashboard-grid"><section className="panel recent-panel"><div className="panel-title"><div><span className="subtle-label">MY JOURNAL</span><h2>최근 작성한 글</h2></div><button className="text-link" onClick={() => go('posts')}>모두 보기 <ArrowRight size={15}/></button></div><div className="post-row"><div className="post-thumb thumb-food"/><div className="post-meta"><span className="post-category">맛집 · 일상</span><strong>햇살 좋던 날의 성수동 브런치</strong><small>2026년 12월 8일 · 사진 8장</small></div><span className="status-badge published">작성 완료</span><ChevronRight className="row-chevron" size={17}/></div><div className="post-row"><div className="post-thumb thumb-cafe"/><div className="post-meta"><span className="post-category">카페 · 기록</span><strong>골목 끝 작은 카페에서 보낸 오후</strong><small>2026년 12월 4일 · 사진 12장</small></div><span className="status-badge published">작성 완료</span><ChevronRight className="row-chevron" size={17}/></div><div className="post-row"><div className="post-thumb thumb-green"/><div className="post-meta"><span className="post-category">여행 · 기록</span><strong>초록이 가득했던 주말 산책</strong><small>2026년 11월 29일 · 사진 6장</small></div><span className="status-badge draft">작성 중</span><ChevronRight className="row-chevron" size={17}/></div></section>
    <section className="panel quick-panel"><div className="panel-title"><div><span className="subtle-label">QUICK START</span><h2>빠른 시작</h2></div><span className="quick-sparkle"><Sparkles size={16}/></span></div><p>어떤 기록을 남기고 싶으신가요?</p><button className="quick-action" onClick={goCreate}><span className="quick-action-icon mint"><Image size={18}/></span><span><strong>사진으로 글 시작하기</strong><small>방문 사진을 먼저 정리해요</small></span><ArrowRight size={16}/></button><button className="quick-action" onClick={goCreate}><span className="quick-action-icon lilac"><FileText size={18}/></span><span><strong>방문 정보 먼저 입력하기</strong><small>식당과 메뉴를 기록해요</small></span><ArrowRight size={16}/></button><div className="quote-card"><span>오늘의 한 문장</span><p>“기억하고 싶은 순간은<br/>기록할 때 더 오래 남아요.”</p><small>MARO JOURNAL · 01</small></div></section></div>
    <div className="dashboard-footer"><span>차분하게, 나다운 기록을 쌓아보세요.</span><span>MADE FOR YOUR EVERYDAY MOMENTS <Leaf size={13}/></span></div>
  </section>
}
function Stat({ icon, label, value, suffix, hint, color }: { icon: ReactNode; label: string; value: string; suffix: string; hint: string; color: string }) { return <div className="panel stat-card"><span className={`stat-icon ${color}`}>{icon}</span><span className="stat-label">{label}</span><strong className="stat-value">{value}<small>{suffix}</small></strong><span className="stat-hint"><span/> {hint}</span><MoreHorizontal size={18} className="stat-more"/></div> }
function SimplePage({ page, photos, goCreate }: { page: Page; photos: Photo[]; goCreate: () => void }) {
  const [query, setQuery] = useState('')
  const title = page === 'photos' ? '사진 보관함' : page === 'posts' ? '작성한 글' : '설정'
  return <section className="content simple-content"><div className="page-heading"><div><span className="eyebrow"><span className="eyebrow-dot"/>나의 기록</span><h1>{title}</h1><p>{page === 'photos' ? '블로그에 사용할 사진을 한곳에 모아보세요.' : page === 'posts' ? '작성한 글과 임시 기록을 살펴보세요.' : '나에게 맞는 블로그 작업 환경을 설정해요.'}</p></div>{page !== 'settings' && <button className="primary-button" onClick={goCreate}><Plus size={17}/> 새 블로그 작성</button>}</div>
    {page === 'photos' && <><div className="simple-tools"><div className="search-field"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="사진 이름으로 검색"/></div><span>사진 <strong>{photos.length}</strong>장</span></div>{photos.length ? <div className="library-grid">{photos.filter(photo => photo.name.toLowerCase().includes(query.toLowerCase())).map(photo => <div key={photo.id} className="library-photo"><img src={photo.url} alt={photo.name}/><span>{photo.name}</span></div>)}</div> : <Empty icon={<Image size={23}/>} title="아직 모아둔 사진이 없어요" copy="새 블로그 작성에서 방문 사진을 추가해보세요." action={goCreate}/>}</>}
    {page === 'posts' && <div className="panel empty-panel"><div className="post-list-row"><div className="post-thumb thumb-food"/><div className="post-meta"><span className="post-category">맛집 · 일상</span><strong>햇살 좋던 날의 성수동 브런치</strong><small>2026년 12월 8일 · 사진 8장</small></div><span className="status-badge published">작성 완료</span></div><div className="post-list-row"><div className="post-thumb thumb-cafe"/><div className="post-meta"><span className="post-category">카페 · 기록</span><strong>골목 끝 작은 카페에서 보낸 오후</strong><small>2026년 12월 4일 · 사진 12장</small></div><span className="status-badge published">작성 완료</span></div><div className="post-list-row"><div className="post-thumb thumb-green"/><div className="post-meta"><span className="post-category">여행 · 기록</span><strong>초록이 가득했던 주말 산책</strong><small>2026년 11월 29일 · 사진 6장</small></div><span className="status-badge draft">작성 중</span></div></div>}
    {page === 'settings' && <div className="panel settings-panel"><h2>기본 설정</h2><label className="field"><span>블로그 이름</span><div className="input-wrap"><BookOpen size={16}/><input defaultValue="마로의 작은 기록"/></div></label><div className="settings-row"><div><strong>글쓰기 스타일</strong><small>편안하고 자연스러운 말투로 작성합니다.</small></div><span className="settings-pill">친근한 구어체</span></div><div className="settings-row"><div><strong>사진 저장</strong><small>브라우저에서 선택한 사진은 현재 화면에서만 보관돼요.</small></div><span className="settings-pill muted">로컬 미리보기</span></div><p className="settings-footnote"><Lightbulb size={15}/> 계정 연결, 클라우드 저장 기능은 이후 단계에서 추가할 수 있어요.</p></div>}
  </section>
}
function Empty({ icon, title, copy, action }: { icon: ReactNode; title: string; copy: string; action: () => void }) { return <div className="empty-state"><span>{icon}</span><h2>{title}</h2><p>{copy}</p><button className="primary-button" onClick={action}><Upload size={16}/> 사진 추가하기</button></div> }

export default App
