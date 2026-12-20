import { useMemo, useState } from 'react'
import { ArrowDown, ArrowRight, Bell, Building2, Check, CheckCircle2, ChevronDown, ChevronUp, CircleHelp, Clock3, Download, FileText, Filter, LayoutDashboard, LogOut, Package, Search, ShieldCheck, Truck, WalletCards } from 'lucide-react'
import rawOrder from './data/order.json'
import type { DemoState, OrderData, OrderItem } from './types/order'

const baseOrder = rawOrder as OrderData
const money = (kopecks: number) => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 2 }).format(kopecks / 100)

const scenarios: { id: DemoState; label: string; caption: string }[] = [
  { id: 'current', label: 'Текущая заявка', caption: '9 из 10 позиций подобраны · ожидается подбор одной позиции' },
  { id: 'ready', label: 'Предложение готово', caption: 'Демонстрация: все позиции подобраны, ожидается решение покупателя' },
  { id: 'paid', label: 'Оплачено', caption: 'Демонстрация: предложение согласовано, оплата поступила' },
]

function makeScenario(state: DemoState): OrderData {
  if (state === 'current') return baseOrder
  const items: OrderItem[] = baseOrder.items.map(item => item.id === 10 ? {
    ...item,
    supplierName: 'Тройник ПВХ переходной для наружной канализации DN160/110, 45°',
    supplierSku: 'DEMO-010', unitPriceKopecks: 125000, lineTotalKopecks: 500000,
    shippingEta: '5–7 рабочих дней после оплаты', status: 'matched',
  } : item)
  return { ...baseOrder, items, processedCount: 10, totalKopecks: 13678600, paymentStatus: state === 'paid' ? 'paid' : 'unpaid', processingNote: 'Все позиции подобраны. Это демонстрационный сценарий, не исходные данные заявки.' }
}

function App() {
  const [scenario, setScenario] = useState<DemoState>('current')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'matched' | 'pending'>('all')
  const [expanded, setExpanded] = useState<number | null>(null)
  const [showDemo, setShowDemo] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [highlighted, setHighlighted] = useState<string | null>(null)
  const [mobileSection, setMobileSection] = useState<'home' | 'documents' | 'payer'>('home')
  const order = useMemo(() => makeScenario(scenario), [scenario])
  const filteredItems = order.items.filter(item => {
    const matchesQuery = `${item.clientName} ${item.supplierName ?? ''} ${item.supplierSku ?? ''}`.toLowerCase().includes(query.toLowerCase())
    return matchesQuery && (filter === 'all' || item.status === filter)
  })
  const matchedCount = order.items.filter(item => item.status === 'matched').length
  const isCurrent = scenario === 'current'
  const isPaid = order.paymentStatus === 'paid'
  const progress = isPaid ? 100 : scenario === 'ready' ? 100 : 55
  const goToTop = () => {
    setMobileSection('home')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const jumpTo = (id: string) => {
    setMobileSection(id === 'documents' ? 'documents' : 'payer')
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setHighlighted(id)
    window.setTimeout(() => setHighlighted(current => current === id ? null : current), 1400)
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Package size={20}/></div><div><b>Снабжение<span>+</span></b><small>Кабинет покупателя</small></div></div>
      <div className="side-label">РАБОЧЕЕ ПРОСТРАНСТВО</div>
      <button className="nav-item active" onClick={goToTop}><LayoutDashboard size={18}/> Мои заявки <span className="nav-count">1</span></button>
      <button className="nav-item" onClick={() => jumpTo('documents')}><FileText size={18}/> Документы</button>
      <button className="nav-item" onClick={() => jumpTo('payer')}><Building2 size={18}/> Реквизиты</button>
      <div className="sidebar-bottom"><button className="mobile-help" aria-label="Помощь" onClick={() => setHelpOpen(true)}><CircleHelp size={19}/></button><div className="support-card"><div className="support-icon"><CircleHelp size={18}/></div><b>Нужна помощь?</b><p>Свяжитесь с менеджером, если у вас возникли вопросы по заявке.</p><a href="mailto:buyer@example.com">buyer@example.com <ArrowRight size={13}/></a></div><div className="profile"><div className="avatar">УП</div><div><b>Учебный покупатель</b><small>Профиль компании</small></div><LogOut size={16} className="muted-icon" role="button" aria-label="Выйти"/></div></div>
    </aside>

    <main className="main-area">
      <nav className="mobile-nav" aria-label="Быстрая навигация">
        <button
          className={`mobile-nav-item ${mobileSection === 'home' ? 'active' : ''}`}
          onClick={goToTop}
          aria-label="Мои заявки"
          title="Мои заявки"
          aria-current={mobileSection === 'home' ? 'page' : undefined}
        ><LayoutDashboard size={18}/></button>
        <button
          className={`mobile-nav-item ${mobileSection === 'documents' ? 'active' : ''}`}
          onClick={() => jumpTo('documents')}
          aria-label="Документы"
          title="Документы"
          aria-current={mobileSection === 'documents' ? 'location' : undefined}
        ><FileText size={18}/></button>
        <button
          className={`mobile-nav-item ${mobileSection === 'payer' ? 'active' : ''}`}
          onClick={() => jumpTo('payer')}
          aria-label="Реквизиты"
          title="Реквизиты"
          aria-current={mobileSection === 'payer' ? 'location' : undefined}
        ><Building2 size={18}/></button>
        <button
          className="mobile-nav-item mobile-nav-help"
          onClick={() => setHelpOpen(true)}
          aria-label="Помощь"
          title="Помощь"
          type="button"
        ><CircleHelp size={18}/></button>
        <span className="mobile-nav-avatar" aria-label="Учебный покупатель">УП</span>
      </nav>
      <header className="topbar"><nav className="breadcrumb" aria-label="Навигация"><a href="#items">Кабинет</a><span>/</span><a href="#items">Мои заявки</a><span>/</span><b>№ {order.number}</b></nav><div className="top-actions"><span className="demo-chip"><span/> демо</span><div className="top-user" aria-label="Профиль: Учебный покупатель"><span className="top-user-copy"><b>Учебный покупатель</b><small>Профиль компании</small></span><div className="top-avatar" aria-hidden="true">УП</div></div></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">ДЕТАЛИ ЗАЯВКИ</div><h1>Заявка № {order.number}</h1><p className="subtitle">Информация о подборе товаров, стоимости и документах</p></div><button className="outline-button" onClick={() => window.print()}><FileText size={16}/> Распечатать</button></div>

        <section className="notice-bar"><div className="notice-icon"><ShieldCheck size={18}/></div><div><b>Это демонстрационный кабинет</b><p>Все данные и документы учебные. Никакие реальные платежи не принимаются.</p></div><button className="notice-close" aria-label="Закрыть уведомление" onClick={e => e.currentTarget.parentElement?.remove()}>×</button></section>

        <section className="status-card card">
          <div className="status-top"><div><div className="section-kicker">ТЕКУЩИЙ СТАТУС</div><div className="status-title-row"><h2>{isPaid ? 'Оплата получена' : scenario === 'ready' ? 'Предложение готово' : 'Подбираем товары'}</h2><span className={`status-pill ${isPaid ? 'green' : scenario === 'ready' ? 'purple' : 'blue'}`}><span/> {isPaid ? 'Оплачено' : scenario === 'ready' ? 'Нужно ваше решение' : 'В работе'}</span></div><p>{isPaid ? 'Оплата подтверждена. Заказ передан в дальнейшую обработку.' : scenario === 'ready' ? 'Все позиции подобраны. Проверьте предложение и свяжитесь с менеджером для согласования.' : 'Мы получили вашу заявку и подбираем подходящие товары у поставщиков.'}</p></div><div className="status-number"><span>ОБРАБОТАНО ПОЗИЦИЙ</span><strong>{matchedCount}<small> / {order.totalCount}</small></strong></div></div>
          <div className="progress-wrap"><div className="progress-track"><div className="progress-value" style={{ width: `${progress}%` }}/></div><div className="progress-labels"><span>Заявка принята</span><span>{isPaid ? 'Оплачено' : scenario === 'ready' ? 'Предложение готово' : 'Подбор товаров'}</span><span>Отгрузка</span></div></div>
          <div className="timeline"><div className="timeline-step done"><div className="step-icon"><Check size={15}/></div><div><b>Заявка получена</b><small>Зарегистрирована в системе</small></div></div><div className={`timeline-step ${isCurrent ? 'active' : 'done'}`}><div className="step-icon">{isCurrent ? <Search size={15}/> : <Check size={15}/>}</div><div><b>Подбор товаров</b><small>{isCurrent ? 'Подобрано 9 из 10 позиций' : 'Все позиции подобраны'}</small></div></div><div className={`timeline-step ${scenario === 'ready' || isPaid ? 'active' : 'waiting'}`}><div className="step-icon"><FileText size={15}/></div><div><b>Согласование предложения</b><small>{scenario === 'ready' ? 'Ожидаем вашего решения' : isPaid ? 'Предложение согласовано' : 'Следующий этап'}</small></div></div><div className={`timeline-step ${isPaid ? 'active' : 'waiting'}`}><div className="step-icon"><Truck size={15}/></div><div><b>Подготовка к отгрузке</b><small>{isPaid ? 'Передано в работу' : 'После согласования'}</small></div></div></div>
          <div className={`next-action ${scenario === 'ready' ? 'action-purple' : isPaid ? 'action-green' : ''}`}><div className="next-icon">{isPaid ? <CheckCircle2 size={19}/> : scenario === 'ready' ? <Bell size={19}/> : <Clock3 size={19}/>}</div><div><b>{isPaid ? 'Следующий шаг — подготовка к отгрузке' : scenario === 'ready' ? 'Требуется ваше решение' : 'Сейчас от вас ничего не требуется'}</b><p>{isPaid ? 'Менеджер сообщит, когда заказ будет готов к отгрузке.' : scenario === 'ready' ? 'Свяжитесь с менеджером, чтобы подтвердить состав и условия предложения.' : 'Мы сообщим, когда подберём оставшуюся позицию и подготовим предложение.'}</p></div></div>
        </section>

        <div className="summary-grid"><section className="metric-card card"><div className="metric-head"><span>СТОИМОСТЬ ПОДОБРАННЫХ ТОВАРОВ</span><WalletCards size={18}/></div><div className="metric-value">{money(order.totalKopecks)}</div><div className="metric-foot"><span className="dot green-dot"/>{isCurrent ? '9 позиций включены в расчёт' : '10 позиций включены в расчёт'}</div><div className="metric-note">{isCurrent ? 'Предварительная сумма · может измениться' : 'Демонстрационная сумма по всем позициям'}</div></section>
          <section className="metric-card card"><div className="metric-head"><span>СТАТУС ОПЛАТЫ</span><WalletCards size={18}/></div><div className={`payment-value ${isPaid ? 'paid' : ''}`}>{isPaid ? 'Оплачено' : 'Не оплачено'}</div><div className="metric-foot"><span className={`dot ${isPaid ? 'green-dot' : 'amber-dot'}`}/>{isPaid ? 'Платёж подтверждён' : 'Ожидает оплаты'}</div><div className="metric-note">Статус оплаты не влияет на этап подбора</div></section></div>

        <section className="card items-card" id="items"><div className="section-header"><div><div className="section-kicker">СОСТАВ ЗАЯВКИ</div><h2>Товарные позиции <span className="count-badge">{order.totalCount}</span></h2><p>Сопоставление запрошенных товаров с предложениями поставщиков</p></div><div className="items-total"><span>ИТОГО ПО ПОДОБРАННЫМ</span><b>{money(order.totalKopecks)}</b></div></div>
          <div className="items-toolbar"><div className="search-box"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Найти товар или артикул..."/></div><div className="filter-tabs"><button className={filter === 'all' ? 'selected' : ''} onClick={() => setFilter('all')}>Все <span>10</span></button><button className={filter === 'matched' ? 'selected' : ''} onClick={() => setFilter('matched')}>Подобраны <span>{matchedCount}</span></button><button className={filter === 'pending' ? 'selected' : ''} onClick={() => setFilter('pending')}>Ожидают <span>{order.totalCount - matchedCount}</span></button></div></div>
          <div className="table-head"><span>ПОЗИЦИЯ / ПРЕДЛОЖЕНИЕ</span><span>КОЛ-ВО</span><span>ЦЕНА ЗА ЕД.</span><span>СУММА</span><span>СТАТУС</span></div>
          <div className="items-list">{filteredItems.map(item => <ItemRow key={item.id} item={item} expanded={expanded === item.id} onToggle={() => setExpanded(expanded === item.id ? null : item.id)}/>)}{filteredItems.length === 0 && <div className="empty-state">Ничего не найдено. Измените запрос или фильтр.</div>}</div>
          <div className="table-summary"><div><b>Итого по подобранным позициям</b><small>{matchedCount} из {order.totalCount} позиций · без учёта неподобранных товаров</small></div><strong>{money(order.totalKopecks)}</strong></div>
          {isCurrent && <div className="pending-explainer"><div className="pending-symbol"><Clock3 size={17}/></div><div><b>Одна позиция ещё в работе</b><p>Стоимость неподобранного товара не включена в итог. После подбора сумма заявки может измениться.</p></div></div>}
        </section>

        <div className="lower-grid"><section className={`card document-card ${highlighted === 'documents' ? 'section-highlight' : ''}`} id="documents"><div className="section-kicker">ДОКУМЕНТЫ</div><h2>Счёт на оплату</h2><p>Учебный документ по заявке № {order.number}</p><div className="file-tile"><div className="pdf-icon">PDF</div><div className="file-info"><b>{order.invoice.filename}</b><small>Счёт № {order.invoice.number}</small></div><a className="download-button" href={order.invoice.url} download={order.invoice.filename} aria-label="Скачать PDF"><Download size={17}/></a></div><a className="primary-button download-full" href={order.invoice.url} download={order.invoice.filename}><Download size={16}/> Скачать счёт PDF</a><div className="doc-disclaimer"><ShieldCheck size={15}/> Документ предназначен только для демонстрации и не подходит для оплаты.</div></section>
          <section className={`card payer-card ${highlighted === 'payer' ? 'section-highlight' : ''}`} id="payer"><div className="section-kicker">ПЛАТЕЛЬЩИК</div><h2>Реквизиты покупателя</h2><div className="payer-name"><div className="company-icon"><Building2 size={19}/></div><b>{order.payer.name}</b></div><div className="details-list"><Detail label="ИНН" value={order.payer.inn}/><Detail label="КПП" value={order.payer.kpp}/><Detail label="Адрес" value={order.payer.address}/><Detail label="Электронная почта" value={order.payer.email}/></div><div className="fictional-note"><ShieldCheck size={15}/>{order.payer.note}</div></section></div>

        <section className="demo-panel"><button className="demo-toggle" onClick={() => setShowDemo(!showDemo)}><div className="demo-toggle-left"><div className="demo-icon"><Filter size={17}/></div><div><b>Демонстрация состояний</b><small>Переключите сценарий, чтобы посмотреть разные этапы заявки</small></div></div>{showDemo ? <ChevronUp size={18}/> : <ChevronDown size={18}/>}</button>{showDemo && <div className="demo-options">{scenarios.map(item => <button key={item.id} onClick={() => { setScenario(item.id); setExpanded(null); setFilter('all'); setQuery('') }} className={`scenario-option ${scenario === item.id ? 'chosen' : ''}`}><div className="scenario-radio">{scenario === item.id && <i/>}</div><div><b>{item.label}</b><small>{item.caption}</small></div>{scenario === item.id && <CheckCircle2 size={17}/>}</button>)}<p className="demo-footnote">Сценарии «Предложение готово» и «Оплачено» используют условные демонстрационные данные. Исходный JSON не изменяется.</p></div>}</section>
        {helpOpen && <div className="help-backdrop" role="presentation" onClick={() => setHelpOpen(false)}><div className="help-popover" role="dialog" aria-modal="true" aria-label="Помощь" onClick={e => e.stopPropagation()}><button className="help-close" onClick={() => setHelpOpen(false)} aria-label="Закрыть">×</button><div className="support-icon"><CircleHelp size={18}/></div><b>Нужна помощь?</b><p>Свяжитесь с менеджером, если у вас возникли вопросы по заявке.</p><a href="mailto:buyer@example.com">buyer@example.com <ArrowRight size={13}/></a></div></div>}<footer className="footer"><span>© 2026 Снабжение+ · Демонстрационный прототип</span><span>Данные учебные <span className="footer-dot">·</span> Не для оплаты</span></footer>
      </div>
    </main>
  </div>
}

function Detail({ label, value }: { label: string; value: string }) { return <div className="detail-row"><span>{label}</span><b>{value}</b></div> }
function ItemRow({ item, expanded, onToggle }: { item: OrderItem; expanded: boolean; onToggle: () => void }) {
  const pending = item.status === 'pending'
  return <div className={`item-entry ${pending ? 'is-pending' : ''}`}><button className="item-main" onClick={onToggle} aria-expanded={expanded}><div className="product-cell"><div className={`product-number ${pending ? 'pending-number' : ''}`}>{String(item.id).padStart(2, '0')}</div><div className="product-copy"><b>{item.clientName}</b>{pending ? <div className="supplier-line pending-line"><Clock3 size={13}/> Предложение поставщика уточняется</div> : <div className="supplier-line"><ArrowDown size={13}/><span>{item.supplierName}</span></div>}</div></div><div className="quantity-cell">{item.quantity} <span>{item.unit}</span></div><div className="price-cell">{item.unitPriceKopecks !== null ? money(item.unitPriceKopecks) : <span className="muted-dash">—</span>}</div><div className="sum-cell">{item.lineTotalKopecks !== null ? money(item.lineTotalKopecks) : <span className="pending-price">Уточняется</span>}</div><div className="row-status">{pending ? <span className="status-pill amber"><span/> Ожидает</span> : <span className="status-pill green"><span/> Подобран</span>}<span className="expand-icon">{expanded ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}</span></div></button>{expanded && <div className="item-details"><div><span>Артикул поставщика</span><b>{item.supplierSku ?? 'Пока не присвоен'}</b></div><div><span>Срок отгрузки</span><b>{item.shippingEta ?? 'Будет известен после подбора'}</b></div></div>}</div>
}

export default App
