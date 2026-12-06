import { useMemo, useState, FC } from 'react';
import {
  BookOpen,
  GraduationCap,
  Wallet,
  Plus,
  Search,
  RotateCw,
  Star,
  X,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import type { TutoringSession } from '../data/campusData';
import { tutoringApi } from '../api/tutoringApi';
import { BookTutoringModal } from './BookTutoringModal';
import { CreateTutoringModal } from './CreateTutoringModal';
import { TutoringSessionCard } from './TutoringSessionCard';
import { soundFX } from '../../../shared/utils/sound';
import type { ResourceStatus } from '../../../shared/types/resource';
import { useDialog } from '@/shared/hooks/useDialog';
import { TUTORING_CATEGORIES, categoryLabel } from '../utils/tutoringCategories';
import { dayHeading, seatsLeft, sessionDayKey, startMillis } from '../utils/tutoringSchedule';
import './tutoring.css';

/** Cards shown before "Show more" (and added per click). */
const PAGE_SIZE = 12;

type SortKey = 'soonest' | 'seats' | 'popular';

export interface TutoringViewProps {
  sessions: TutoringSession[];
  /** Load state of `sessions` from the API (defaults to 'ready' for isolated usage) */
  status?: ResourceStatus | undefined;
  onRetry?: (() => void) | undefined;
  isAr: boolean;
  isAuthenticated?: boolean | undefined;
  currentUser: {
    id: string;
    /** Arabic full name as stored by the backend (used to match enrollments) */
    name: string;
    /** Name in the current UI language */
    displayName?: string | undefined;
    role: string;
    walletBalance: number;
  };
  onOpenAuth?: (() => void) | undefined;
  onOpenTuition: () => void;
  onBookSuccess: (session: TutoringSession, updatedBalance?: number) => void;
  onAddSession: (session: TutoringSession) => void;
  onSessionUpdated?: ((session: TutoringSession) => void) | undefined;
}

export const TutoringView: FC<TutoringViewProps> = ({
  sessions,
  status = 'ready',
  onRetry,
  isAr,
  isAuthenticated = false,
  currentUser,
  onOpenAuth = () => {},
  onOpenTuition,
  onBookSuccess,
  onAddSession,
  onSessionUpdated,
}) => {
  const [filter, setFilter] = useState<string>('all');
  const [selectedSession, setSelectedSession] = useState<TutoringSession | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyOpen, setOnlyOpen] = useState<boolean>(false);
  const [sortKey, setSortKey] = useState<SortKey>('soonest');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [sessionOverrides, setSessionOverrides] = useState<Record<string, TutoringSession>>({});
  const [reviewModalSession, setReviewModalSession] = useState<TutoringSession | null>(null);
  const reviewDialog = useDialog(
    isAr ? 'تقييم جلسة الشرح' : 'Rate tutoring session',
    () => setReviewModalSession(null),
    !!reviewModalSession
  );
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const allSessions = useMemo(
    () => sessions.map(s => sessionOverrides[s.id] ?? s),
    [sessions, sessionOverrides]
  );

  const isEnrolledIn = (s: TutoringSession) =>
    isAuthenticated &&
    ((s.enrolledStudentNumbers?.includes(currentUser.id) ?? false) ||
      s.enrolledStudents.includes(currentUser.name));
  const isOwnSession = (s: TutoringSession) => isAuthenticated && s.tutorId === currentUser.id;
  const isBookable = (s: TutoringSession) => s.status !== 'booked' && seatsLeft(s) !== 0;

  // Category chips: the known categories present in the data, in a fixed order, with counts.
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    allSessions.forEach(s => (counts[s.category] = (counts[s.category] ?? 0) + 1));
    return counts;
  }, [allSessions]);
  const categories = [
    ...TUTORING_CATEGORIES.filter(c => categoryCounts[c]),
    ...Object.keys(categoryCounts).filter(
      c => !(TUTORING_CATEGORIES as readonly string[]).includes(c)
    ),
  ];

  const stats = useMemo(() => {
    const open = allSessions.filter(isBookable);
    return {
      sessions: allSessions.length,
      seats: open.reduce((sum, s) => sum + (seatsLeft(s) ?? 0), 0),
      tutors: new Set(allSessions.map(s => s.tutorNameEn || s.tutorName)).size,
      courses: new Set(allSessions.map(s => s.courseCode)).size,
    };
  }, [allSessions]);

  const query = searchQuery.toLowerCase().trim();
  const filteredSessions = allSessions
    .filter(s => {
      if (filter !== 'all' && s.category !== filter) return false;
      if (onlyOpen && !isBookable(s)) return false;
      if (!query) return true;
      return [s.courseName, s.courseNameEn, s.courseCode, s.tutorName, s.tutorNameEn, s.location]
        .filter(Boolean)
        .some(v => v!.toLowerCase().includes(query));
    })
    .sort((a, b) => {
      if (sortKey === 'seats') return (seatsLeft(b) ?? 0) - (seatsLeft(a) ?? 0);
      if (sortKey === 'popular') {
        return (
          (b.enrolledCount ?? b.enrolledStudents.length) -
          (a.enrolledCount ?? a.enrolledStudents.length)
        );
      }
      return startMillis(a) - startMillis(b);
    });

  const visibleSessions = filteredSessions.slice(0, visibleCount);
  const hiddenCount = filteredSessions.length - visibleSessions.length;

  // By day when sorted by time; one flat grid for the other orders.
  const groups: { key: string; items: TutoringSession[] }[] = [];
  if (sortKey === 'soonest') {
    visibleSessions.forEach(s => {
      const key = sessionDayKey(s);
      const last = groups[groups.length - 1];
      if (last && last.key === key) last.items.push(s);
      else groups.push({ key, items: [s] });
    });
  } else if (visibleSessions.length) {
    groups.push({ key: 'all', items: visibleSessions });
  }

  const resetPaging = () => setVisibleCount(PAGE_SIZE);
  const countLabel = (n: number) =>
    isAr
      ? n === 1
        ? 'جلسة واحدة'
        : n === 2
          ? 'جلستان'
          : `${n} جلسات`
      : `${n} session${n === 1 ? '' : 's'}`;

  const renderCard = (s: TutoringSession) => (
    <TutoringSessionCard
      key={s.id}
      session={s}
      isAr={isAr}
      isEnrolled={isEnrolledIn(s)}
      isOwn={isOwnSession(s)}
      onBook={session => {
        soundFX.playClick();
        setSelectedSession(session);
      }}
      onRate={session => {
        soundFX.playClick();
        setReviewModalSession(session);
        setReviewRating(5);
        setReviewComment('');
        setReviewError(null);
      }}
    />
  );

  return (
    <div data-testid="tutoring-view" className="tt-view">
      <div className="section-head">
        <span className="section-eyebrow">
          <BookOpen size={16} color="var(--fbsu-gold)" />
          <span>{isAr ? 'شروحات الأقران' : 'Peer Tutoring'}</span>
        </span>
        <h3 className="section-title">
          {isAr ? 'جلسات الشرح الطلابية' : 'Peer tutoring sessions'}
        </h3>
        <p className="section-subtitle">
          {isAr
            ? 'طلاب متفوقون يشرحون المقررات لزملائهم بسعر موحد 70 ر.س للساعة. يذهب المبلغ إلى المحفظة الجامعية للمعلم، ويستخدمه في سداد رسومه الدراسية أو المواقف.'
            : 'High-achieving students teach their peers at a flat 70 SAR per hour. Fees go to the tutor’s university wallet, for tuition or parking.'}
        </p>
      </div>

      <div className="tt-economy">
        <div className="tt-economy-text">
          <span className="tt-economy-icon" aria-hidden="true">
            <GraduationCap size={22} />
          </span>
          <div>
            <strong>
              {isAr
                ? 'علّم زملاءك واكسب رصيداً جامعياً'
                : 'Teach your peers, earn university credit'}
            </strong>
            <span>
              {isAr
                ? '70 ر.س عن كل ساعة تُضاف إلى محفظتك الجامعية مباشرة.'
                : '70 SAR per hour, credited straight to your university wallet.'}
            </span>
          </div>
        </div>
        <div className="tt-economy-actions">
          <button
            className="btn-outline"
            onClick={() => {
              soundFX.playClick();
              onOpenTuition();
            }}
            type="button"
          >
            <Wallet size={16} />
            <span>{isAr ? 'سداد الرسوم من رصيدي' : 'Pay tuition from balance'}</span>
          </button>
          <button
            className="btn-primary"
            onClick={() => {
              soundFX.playClick();
              if (!isAuthenticated) {
                onOpenAuth();
                return;
              }
              setIsCreateOpen(true);
            }}
            type="button"
            data-testid="open-create-tutoring-btn"
          >
            <Plus size={16} />
            <span>{isAr ? 'انشر جلسة شرح' : 'Publish a session'}</span>
          </button>
        </div>
      </div>

      {status === 'ready' && allSessions.length > 0 && (
        <div className="rooms-kpis">
          <div className="rooms-kpi">
            <span className="rooms-kpi-value">{stats.sessions}</span>
            <span className="rooms-kpi-label">{isAr ? 'جلسة قادمة' : 'Upcoming sessions'}</span>
          </div>
          <div className="rooms-kpi rooms-kpi--ok">
            <span className="rooms-kpi-value">{stats.seats}</span>
            <span className="rooms-kpi-label">{isAr ? 'مقعد متاح للحجز' : 'Seats available'}</span>
          </div>
          <div className="rooms-kpi">
            <span className="rooms-kpi-value">{stats.tutors}</span>
            <span className="rooms-kpi-label">{isAr ? 'معلم أقران' : 'Peer tutors'}</span>
          </div>
          <div className="rooms-kpi">
            <span className="rooms-kpi-value">{stats.courses}</span>
            <span className="rooms-kpi-label">{isAr ? 'مقرر دراسي' : 'Courses covered'}</span>
          </div>
        </div>
      )}

      <div className="rooms-toolbar">
        <div className="rooms-toolbar-row">
          <div className="rooms-search">
            <Search size={16} className="rooms-search-icon" />
            <input
              type="search"
              value={searchQuery}
              data-testid="tutoring-search"
              onChange={e => {
                setSearchQuery(e.target.value);
                resetPaging();
              }}
              aria-label={isAr ? 'بحث في الجلسات' : 'Search sessions'}
              placeholder={
                isAr
                  ? 'ابحث بالمقرر أو رمزه أو المعلم أو المكان...'
                  : 'Search by course, code, tutor or place...'
              }
            />
            {searchQuery && (
              <button
                type="button"
                className="rooms-search-clear"
                aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                onClick={() => {
                  setSearchQuery('');
                  resetPaging();
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <label className="rooms-toggle">
            <input
              type="checkbox"
              checked={onlyOpen}
              onChange={e => {
                setOnlyOpen(e.target.checked);
                resetPaging();
              }}
            />
            <span>{isAr ? 'المتاح للحجز فقط' : 'Open seats only'}</span>
          </label>

          <label className="tt-sort">
            <span>{isAr ? 'الترتيب' : 'Sort'}</span>
            <select
              value={sortKey}
              onChange={e => {
                setSortKey(e.target.value as SortKey);
                resetPaging();
              }}
            >
              <option value="soonest">{isAr ? 'الأقرب موعداً' : 'Soonest first'}</option>
              <option value="seats">{isAr ? 'الأكثر مقاعد متاحة' : 'Most seats left'}</option>
              <option value="popular">{isAr ? 'الأكثر إقبالاً' : 'Most popular'}</option>
            </select>
          </label>

          <div className="rooms-toolbar-meta">
            <span>
              {isAr
                ? `${filteredSessions.length} من ${allSessions.length}`
                : `${filteredSessions.length} of ${allSessions.length}`}
            </span>
          </div>
        </div>

        {categories.length > 0 && (
          <div
            className="rooms-filter-group"
            role="group"
            aria-label={isAr ? 'المجال' : 'Subject area'}
          >
            <button
              type="button"
              className={`rooms-chip ${filter === 'all' ? 'active' : ''}`}
              aria-pressed={filter === 'all'}
              onClick={() => {
                soundFX.playClick();
                setFilter('all');
                resetPaging();
              }}
            >
              <Sparkles size={13} />
              <span>{isAr ? 'كل المجالات' : 'All subjects'}</span>
              <span className="rooms-chip-count">{allSessions.length}</span>
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                type="button"
                className={`rooms-chip ${filter === cat ? 'active' : ''}`}
                aria-pressed={filter === cat}
                onClick={() => {
                  soundFX.playClick();
                  setFilter(cat);
                  resetPaging();
                }}
              >
                <span className={`tt-dot tt-cat--${cat}`} aria-hidden="true" />
                <span>{categoryLabel(cat, isAr)}</span>
                <span className="rooms-chip-count">{categoryCounts[cat]}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Data states (no mock fallback) */}
      {status === 'loading' && sessions.length === 0 && (
        <div className="tt-grid" aria-busy="true" data-testid="tutoring-loading">
          <span className="sr-only" role="status">
            {isAr ? 'جاري تحميل جلسات الشرح...' : 'Loading tutoring sessions...'}
          </span>
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="tt-card tt-card--skeleton" aria-hidden="true" />
          ))}
        </div>
      )}
      {status === 'error' && sessions.length === 0 && (
        <div className="campus-data-state is-error" role="alert" data-testid="tutoring-load-error">
          <span>
            {isAr ? 'تعذر تحميل جلسات الشرح من الخادم.' : 'Could not load tutoring sessions.'}
          </span>
          {onRetry && (
            <button type="button" className="btn-outline" onClick={onRetry}>
              <RotateCw size={14} />
              <span>{isAr ? 'إعادة المحاولة' : 'Retry'}</span>
            </button>
          )}
        </div>
      )}
      {status === 'ready' && filteredSessions.length === 0 && (
        <div className="campus-data-state" data-testid="tutoring-empty">
          {sessions.length === 0
            ? isAr
              ? 'لا توجد جلسات شرح قادمة حالياً. كن أول من ينشر جلسة!'
              : 'No upcoming tutoring sessions yet. Be the first to publish one!'
            : isAr
              ? 'لا توجد جلسات مطابقة للتصفية أو البحث.'
              : 'No sessions match your filter or search.'}
        </div>
      )}

      {groups.map(group => (
        <section
          key={group.key}
          className="tt-day"
          aria-label={group.key === 'all' ? undefined : dayHeading(group.key, isAr)}
        >
          {group.key !== 'all' && (
            <header className="tt-day-head">
              <h4>{dayHeading(group.key, isAr)}</h4>
              <span>{countLabel(group.items.length)}</span>
            </header>
          )}
          <div className="tt-grid">{group.items.map(renderCard)}</div>
        </section>
      ))}

      {hiddenCount > 0 && (
        <div className="tt-more">
          <button
            type="button"
            className="btn-outline"
            onClick={() => setVisibleCount(c => c + PAGE_SIZE)}
          >
            <ChevronDown size={16} />
            <span>
              {isAr
                ? `عرض المزيد (${hiddenCount} ${hiddenCount > 10 ? 'جلسة' : 'جلسات'} أخرى)`
                : `Show more (${hiddenCount} more)`}
            </span>
          </button>
        </div>
      )}

      {reviewModalSession && (
        <div
          className="modal-overlay open"
          data-testid="tutoring-review-modal"
          {...reviewDialog}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1200,
            background: 'rgba(3, 12, 10, 0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
        >
          <div
            className="glass-panel"
            style={{ width: '100%', maxWidth: 440, padding: '1.35rem', borderRadius: 14 }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.85rem',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
                {isAr
                  ? `تقييم جلسة ${reviewModalSession.courseCode}`
                  : `Rate ${reviewModalSession.courseCode}`}
              </h3>
              <button
                type="button"
                className="btn-outline"
                onClick={() => setReviewModalSession(null)}
              >
                <X size={16} />
              </button>
            </div>

            <form
              onSubmit={async e => {
                e.preventDefault();
                setIsSubmittingReview(true);
                setReviewError(null);
                try {
                  const trimmedComment = reviewComment.trim();
                  const updated = await tutoringApi.submitReview(
                    reviewModalSession.backendId || reviewModalSession.id,
                    {
                      rating: reviewRating,
                      ...(trimmedComment ? { comment: trimmedComment } : {}),
                    }
                  );
                  setSessionOverrides(prev => ({ ...prev, [reviewModalSession.id]: updated }));
                  if (onSessionUpdated) onSessionUpdated(updated);
                  setReviewModalSession(null);
                } catch {
                  setReviewError(
                    isAr
                      ? 'تعذر إرسال التقييم (قد تكون قيّمت الجلسة مسبقاً).'
                      : 'Could not submit review (you may have already reviewed this session).'
                  );
                } finally {
                  setIsSubmittingReview(false);
                }
              }}
              style={{ display: 'grid', gap: '0.8rem' }}
            >
              <div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                  {isAr ? 'التقييم بالنجوم (1 إلى 5)' : 'Star Rating (1 to 5)'}
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      data-testid={`review-star-${star}`}
                      className={`btn btn-sm ${reviewRating >= star ? 'btn-primary' : 'btn-ghost'}`}
                      onClick={() => setReviewRating(star)}
                    >
                      <Star size={15} fill={reviewRating >= star ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="tutoring-review-feedback-comment-optional"
                  style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}
                >
                  {isAr ? 'ملاحظاتك (اختياري)' : 'Feedback comment (optional)'}
                </label>
                <textarea
                  id="tutoring-review-feedback-comment-optional"
                  rows={3}
                  maxLength={500}
                  className="form-control"
                  data-testid="review-comment-input"
                  value={reviewComment}
                  onChange={e => setReviewComment(e.target.value)}
                  placeholder={isAr ? 'اكتب تجربتك مع المعلم الأقران...' : 'Share your feedback...'}
                />
              </div>

              {reviewError && (
                <div style={{ fontSize: '0.82rem', color: '#fca5a5' }}>{reviewError}</div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setReviewModalSession(null)}
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmittingReview}
                  data-testid="submit-tutoring-review-btn"
                >
                  {isSubmittingReview
                    ? isAr
                      ? 'جاري الحفظ...'
                      : 'Saving...'
                    : isAr
                      ? 'إرسال التقييم'
                      : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <BookTutoringModal
        isOpen={selectedSession !== null}
        session={selectedSession}
        isAr={isAr}
        isAuthenticated={isAuthenticated}
        currentUser={currentUser}
        onClose={() => setSelectedSession(null)}
        onOpenAuth={onOpenAuth}
        onConfirmBooking={onBookSuccess}
      />

      <CreateTutoringModal
        isOpen={isCreateOpen}
        isAr={isAr}
        currentUser={currentUser}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={onAddSession}
      />
    </div>
  );
};
