import { useMemo, useState, FC } from 'react';
import {
  UserCheck,
  Bell,
  MapPin,
  Calendar,
  Clock,
  RotateCw,
  Search,
  X,
  Sparkles,
  SearchX,
} from 'lucide-react';
import type { FacultyMember } from '../data/campusData';
import { BookOfficeHoursModal } from './BookOfficeHoursModal';
import { soundFX } from '../../../shared/utils/sound';
import type { ResourceStatus } from '../../../shared/types/resource';
import {
  dayShortLabel,
  facultyInitials,
  groupSlotsByDay,
  openSlotsWithin,
  slotKey,
  upcomingSlots,
} from '../utils/officeHourSlots';
import './office-hours.css';
import { readableAvatarColor } from '../../../shared/utils/avatarColor';

export interface OfficeHoursViewProps {
  facultyList: FacultyMember[];
  /** Load state of `facultyList` from the API (defaults to 'ready' for isolated usage) */
  status?: ResourceStatus | undefined;
  onRetry?: (() => void) | undefined;
  isAr: boolean;
  isAuthenticated?: boolean | undefined;
  currentUser: {
    id: string;
    name: string;
  };
  onOpenAuth?: (() => void) | undefined;
  onBookSuccess?: (
    facultyId: string,
    slotTime: string,
    notes: string,
    updatedFaculty?: FacultyMember
  ) => void;
}

/** Days shown on a card, and slots per day; the rest is one click away in the booking dialog. */
const CARD_DAYS = 2;
const CARD_SLOTS_PER_DAY = 6;

const collegeOf = (f: FacultyMember, isAr: boolean) =>
  isAr ? f.college : f.collegeEn || f.college;

export const OfficeHoursView: FC<OfficeHoursViewProps> = ({
  facultyList,
  status = 'ready',
  onRetry,
  isAr,
  isAuthenticated = false,
  currentUser,
  onOpenAuth = () => {},
  onBookSuccess,
}) => {
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyMember | null>(null);
  const [preselectedSlotTime, setPreselectedSlotTime] = useState<string | undefined>(undefined);
  const [query, setQuery] = useState('');
  const [college, setCollege] = useState<string>('all');
  const [onlyOpen, setOnlyOpen] = useState(false);

  const handleOpenModal = (f: FacultyMember, slotTime?: string) => {
    soundFX.playClick();
    setPreselectedSlotTime(slotTime);
    setSelectedFaculty(f);
  };

  // Colleges present in the data, with counts (keyed by the Arabic name, labelled per language).
  const colleges = useMemo(() => {
    const map = new Map<string, { label: string; count: number }>();
    for (const f of facultyList) {
      const entry = map.get(f.college);
      if (entry) entry.count += 1;
      else map.set(f.college, { label: collegeOf(f, isAr), count: 1 });
    }
    return [...map.entries()].map(([key, v]) => ({ key, ...v }));
  }, [facultyList, isAr]);

  const stats = useMemo(() => {
    const openWeek = facultyList.reduce((n, f) => n + openSlotsWithin(f.timeSlots, 7), 0);
    const next = facultyList
      .flatMap(f => upcomingSlots(f.timeSlots).filter(s => s.available && s.startTime))
      .sort((a, b) => new Date(a.startTime!).getTime() - new Date(b.startTime!).getTime())[0];
    return { faculty: facultyList.length, openWeek, colleges: colleges.length, next };
  }, [facultyList, colleges.length]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return facultyList.filter(f => {
      if (college !== 'all' && f.college !== college) return false;
      if (onlyOpen && !upcomingSlots(f.timeSlots).some(s => s.available)) return false;
      if (!q) return true;
      const haystack = [
        f.name,
        f.nameEn,
        f.rank,
        f.rankEn,
        f.badge,
        f.badgeEn,
        f.college,
        f.collegeEn,
        f.office,
        f.officeEn,
        ...f.coursesSupervised,
        ...(f.coursesSupervisedEn ?? []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [facultyList, query, college, onlyOpen]);

  const nextLabel = stats.next
    ? `${dayShortLabel(groupSlotsByDay([stats.next])[0]!.key, isAr)} · ${
        isAr ? stats.next.time : stats.next.timeEn || stats.next.time
      }`
    : '—';

  return (
    <div data-testid="office-hours-view" className="oh-view">
      <div className="section-head">
        <span className="section-eyebrow">
          <UserCheck size={16} color="var(--fbsu-gold)" />
          <span>{isAr ? 'الساعات المكتبية' : 'Faculty Office Hours'}</span>
        </span>
        <h3 className="section-title">
          {isAr ? 'احجز موعداً مع عضو هيئة التدريس' : 'Book time with your faculty'}
        </h3>
        <p className="section-subtitle">
          {isAr
            ? 'مواعيد الساعات المكتبية المعتمدة لهذا الفصل، تتجدد أسبوعياً. اختر الموعد واكتب موضوعك، ويصل إشعار فوري لعضو هيئة التدريس.'
            : 'This semester’s published office hours, renewed every week. Pick a slot, add your topic, and the faculty member is notified instantly.'}
        </p>
      </div>

      <div className="direct-alert-banner">
        <Bell size={18} color="var(--fbsu-gold)" />
        <div>
          <strong>{isAr ? 'إشعار فوري:' : 'Instant notification:'}</strong>
          {isAr
            ? ' فور تأكيد حجزك يصل لعضو هيئة التدريس تنبيه بموضوعك وموعدك.'
            : ' as soon as you book, the faculty member gets your topic and time.'}
        </div>
      </div>

      {status === 'loading' && facultyList.length === 0 && (
        <div className="oh-grid" role="status" data-testid="office-hours-loading">
          <span className="sr-only">
            {isAr ? 'جاري تحميل الساعات المكتبية...' : 'Loading office hours...'}
          </span>
          {[0, 1, 2].map(i => (
            <div key={i} className="oh-card oh-card--skeleton" aria-hidden="true" />
          ))}
        </div>
      )}
      {status === 'error' && facultyList.length === 0 && (
        <div
          className="campus-data-state is-error"
          role="alert"
          data-testid="office-hours-load-error"
        >
          <span>
            {isAr ? 'تعذر تحميل الساعات المكتبية من الخادم.' : 'Could not load office hours.'}
          </span>
          {onRetry && (
            <button type="button" className="btn-outline" onClick={onRetry}>
              <RotateCw size={14} />
              <span>{isAr ? 'إعادة المحاولة' : 'Retry'}</span>
            </button>
          )}
        </div>
      )}
      {status === 'ready' && facultyList.length === 0 && (
        <div className="campus-data-state" data-testid="office-hours-empty">
          {isAr
            ? 'لا توجد ساعات مكتبية منشورة حالياً.'
            : 'No office hours have been published yet.'}
        </div>
      )}

      {facultyList.length > 0 && (
        <>
          <div className="rooms-kpis">
            <div className="rooms-kpi">
              <span className="rooms-kpi-value">{stats.faculty}</span>
              <span className="rooms-kpi-label">{isAr ? 'عضو هيئة تدريس' : 'Faculty members'}</span>
            </div>
            <div className="rooms-kpi rooms-kpi--ok">
              <span className="rooms-kpi-value">{stats.openWeek}</span>
              <span className="rooms-kpi-label">
                {isAr ? 'موعد متاح خلال 7 أيام' : 'Open slots in 7 days'}
              </span>
            </div>
            <div className="rooms-kpi">
              <span className="rooms-kpi-value">{stats.colleges}</span>
              <span className="rooms-kpi-label">{isAr ? 'كلية' : 'Colleges'}</span>
            </div>
            <div className="rooms-kpi">
              <span className="rooms-kpi-value oh-kpi-text">{nextLabel}</span>
              <span className="rooms-kpi-label">{isAr ? 'أقرب موعد متاح' : 'Next opening'}</span>
            </div>
          </div>

          <div className="rooms-toolbar">
            <div className="rooms-toolbar-row">
              <div className="rooms-search">
                <Search size={16} className="rooms-search-icon" />
                <input
                  type="search"
                  value={query}
                  data-testid="office-hours-search"
                  onChange={e => setQuery(e.target.value)}
                  aria-label={isAr ? 'بحث في أعضاء هيئة التدريس' : 'Search faculty'}
                  placeholder={
                    isAr
                      ? 'ابحث بالاسم أو المقرر أو الكلية أو المكتب...'
                      : 'Search by name, course, college or office...'
                  }
                />
                {query && (
                  <button
                    type="button"
                    className="rooms-search-clear"
                    aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                    onClick={() => setQuery('')}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <label className="rooms-toggle">
                <input
                  type="checkbox"
                  checked={onlyOpen}
                  onChange={e => setOnlyOpen(e.target.checked)}
                />
                <span>{isAr ? 'لديه مواعيد متاحة' : 'Has open slots'}</span>
              </label>
              <div className="rooms-toolbar-meta">
                <span>
                  {isAr
                    ? `${filtered.length} من ${facultyList.length}`
                    : `${filtered.length} of ${facultyList.length}`}
                </span>
              </div>
            </div>

            {colleges.length > 1 && (
              <div
                className="rooms-filter-group"
                role="group"
                aria-label={isAr ? 'الكلية' : 'College'}
              >
                <button
                  type="button"
                  className={`rooms-chip ${college === 'all' ? 'active' : ''}`}
                  aria-pressed={college === 'all'}
                  onClick={() => {
                    soundFX.playClick();
                    setCollege('all');
                  }}
                >
                  <Sparkles size={13} />
                  <span>{isAr ? 'كل الكليات' : 'All colleges'}</span>
                  <span className="rooms-chip-count">{facultyList.length}</span>
                </button>
                {colleges.map(c => (
                  <button
                    key={c.key}
                    type="button"
                    className={`rooms-chip ${college === c.key ? 'active' : ''}`}
                    aria-pressed={college === c.key}
                    onClick={() => {
                      soundFX.playClick();
                      setCollege(c.key);
                    }}
                  >
                    <span>{c.label}</span>
                    <span className="rooms-chip-count">{c.count}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {facultyList.length > 0 && filtered.length === 0 && (
        <div className="campus-data-state" data-testid="office-hours-no-match">
          <SearchX size={18} />
          <span>{isAr ? 'لا يوجد أعضاء يطابقون البحث.' : 'No faculty match your search.'}</span>
        </div>
      )}

      <div className="oh-grid">
        {filtered.map(f => {
          const displayName = isAr ? f.name : f.nameEn || f.name;
          const displayBadge = isAr ? f.badge : f.badgeEn || f.badge;
          const displayRank = isAr ? f.rank : f.rankEn || f.rank;
          const displayDays = isAr ? f.daysText : f.daysTextEn || f.daysText;
          const topics = isAr ? f.coursesSupervised : f.coursesSupervisedEn || f.coursesSupervised;
          const upcoming = upcomingSlots(f.timeSlots);
          const openCount = upcoming.filter(s => s.available).length;
          // Days that still have an open slot first come first; fully booked days are skipped.
          const days = groupSlotsByDay(upcoming)
            .filter(d => d.slots.some(s => s.available))
            .slice(0, CARD_DAYS);

          return (
            <article key={f.id} className="oh-card" data-testid={`faculty-card-${f.id}`}>
              <header className="oh-head">
                <span
                  className="oh-avatar"
                  style={{ background: readableAvatarColor(f.avatarColor) }}
                  aria-hidden="true"
                >
                  {facultyInitials(displayName)}
                </span>
                <div className="oh-id">
                  <span className="oh-badge">{displayBadge}</span>
                  <h4 className="oh-name">{displayName}</h4>
                  <span className="oh-rank">{displayRank}</span>
                </div>
              </header>

              <ul className="oh-facts">
                <li className="oh-fact">
                  <MapPin size={14} aria-hidden="true" />
                  <span className="sr-only">{isAr ? 'المكتب:' : 'Office:'}</span>
                  <span>{isAr ? f.office : f.officeEn || f.office}</span>
                </li>
                <li className="oh-fact">
                  <Clock size={14} aria-hidden="true" />
                  <span className="sr-only">{isAr ? 'الساعات المكتبية:' : 'Office hours:'}</span>
                  <span>{displayDays}</span>
                </li>
              </ul>

              <ul className="oh-topics" aria-label={isAr ? 'مجالات النقاش' : 'Topics'}>
                {topics.slice(0, 3).map(t => (
                  <li key={t}>{t}</li>
                ))}
                {topics.length > 3 && (
                  <li className="oh-topics-more" title={topics.slice(3).join('، ')}>
                    +{topics.length - 3}
                  </li>
                )}
              </ul>

              <div className="oh-slots">
                {days.length === 0 ? (
                  <p className="oh-slots-empty">
                    {isAr
                      ? 'كل المواعيد القادمة محجوزة. تابع الأسبوع القادم.'
                      : 'All upcoming slots are booked. Check back next week.'}
                  </p>
                ) : (
                  days.map(day => (
                    <div key={day.key} className="oh-day">
                      <span className="oh-day-label">{dayShortLabel(day.key, isAr)}</span>
                      <div className="oh-day-slots">
                        {day.slots.slice(0, CARD_SLOTS_PER_DAY).map((slot, sIdx) => (
                          <button
                            key={slot.id || `${slot.time}-${sIdx}`}
                            className={`time-slot-btn oh-slot ${slot.available ? '' : 'disabled'}`}
                            disabled={!slot.available}
                            title={
                              slot.available
                                ? isAr
                                  ? slot.duration
                                  : slot.durationEn || slot.duration
                                : isAr
                                  ? 'محجوز'
                                  : 'Booked'
                            }
                            onClick={() => handleOpenModal(f, slotKey(slot))}
                            type="button"
                          >
                            {isAr ? slot.time : slot.timeEn || slot.time}
                          </button>
                        ))}
                        {day.slots.length > CARD_SLOTS_PER_DAY && (
                          <button
                            type="button"
                            className="oh-slot-more"
                            onClick={() => handleOpenModal(f)}
                          >
                            +{day.slots.length - CARD_SLOTS_PER_DAY}
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <footer className="oh-foot">
                <span className={`oh-open ${openCount === 0 ? 'is-none' : ''}`}>
                  {openCount === 0
                    ? isAr
                      ? 'لا مواعيد متاحة'
                      : 'No open slots'
                    : isAr
                      ? `${openCount} موعد متاح`
                      : `${openCount} open slot${openCount === 1 ? '' : 's'}`}
                </span>
                <button
                  className="btn-primary open-faculty-booking-btn"
                  data-testid={`open-book-faculty-${f.id}`}
                  onClick={() => handleOpenModal(f)}
                  type="button"
                >
                  <Calendar size={15} color="#ffffff" />
                  <span>{isAr ? 'احجز موعداً' : 'Book a slot'}</span>
                </button>
              </footer>
            </article>
          );
        })}
      </div>

      <BookOfficeHoursModal
        isOpen={selectedFaculty !== null}
        faculty={selectedFaculty}
        initialSlotTime={preselectedSlotTime}
        isAr={isAr}
        isAuthenticated={isAuthenticated}
        currentUser={currentUser}
        onClose={() => {
          setSelectedFaculty(null);
          setPreselectedSlotTime(undefined);
        }}
        onOpenAuth={onOpenAuth}
        onConfirm={(facId, slot, notes, updatedFac) =>
          onBookSuccess?.(facId, slot, notes, updatedFac)
        }
      />
    </div>
  );
};
