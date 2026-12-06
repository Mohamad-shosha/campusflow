import type { FC } from 'react';
import { Clock, MapPin, Star, Users, CheckCircle2 } from 'lucide-react';
import type { TutoringSession } from '../data/campusData';
import { categoryLabel } from '../utils/tutoringCategories';
import { durationLabel, seatsLeft, sessionTimeLabel } from '../utils/tutoringSchedule';
import { readableAvatarColor } from '../../../shared/utils/avatarColor';

export interface TutoringSessionCardProps {
  session: TutoringSession;
  isAr: boolean;
  isEnrolled: boolean;
  isOwn: boolean;
  onBook: (session: TutoringSession) => void;
  onRate: (session: TutoringSession) => void;
}

const initials = (name: string) =>
  name
    .replace(/^(د\.|Dr\.)\s*/, '')
    .split(/\s+/)
    .filter(w => w && !['بن', 'بنت', 'Al', 'bin', 'bint'].includes(w))
    .slice(0, 2)
    .map(w => w.replace(/^(ال|Al-)/, '').charAt(0))
    .join('');

/** One peer tutoring session: what, when, where, who, how full, and the action. */
export const TutoringSessionCard: FC<TutoringSessionCardProps> = ({
  session: s,
  isAr,
  isEnrolled,
  isOwn,
  onBook,
  onRate,
}) => {
  const tutorName = isAr ? s.tutorName : s.tutorNameEn || s.tutorName;
  const tutorRole = isAr ? s.tutorRole : s.tutorRoleEn || s.tutorRole;
  const enrolled = s.enrolledCount ?? s.enrolledStudents.length;
  const left = seatsLeft(s);
  const isFull = s.status === 'booked' || left === 0;
  const fillPercent = s.maxCapacity
    ? Math.min(100, Math.round((enrolled / s.maxCapacity) * 100))
    : 0;
  const hasRating = s.reviewsCount > 0 && s.rating !== null;
  const currency = isAr ? 'ر.س' : 'SAR';

  const seatsText = isFull
    ? isAr
      ? 'مكتملة'
      : 'Full'
    : left === null
      ? null
      : isAr
        ? left === 1
          ? 'مقعد واحد متبقٍ'
          : left === 2
            ? 'مقعدان متبقيان'
            : `${left} مقاعد متبقية`
        : `${left} seat${left === 1 ? '' : 's'} left`;

  const actionLabel = isEnrolled
    ? isAr
      ? 'أنت مسجل ✓'
      : 'Enrolled ✓'
    : isOwn
      ? isAr
        ? 'جلستك المنشورة'
        : 'Your session'
      : isFull
        ? isAr
          ? 'اكتمل العدد'
          : 'Session full'
        : isAr
          ? 'احجز مقعدك'
          : 'Book a seat';

  return (
    <article
      className={`tt-card ${isFull ? 'is-full' : ''} ${isEnrolled ? 'is-enrolled' : ''}`}
      data-testid={`tutoring-card-${s.id}`}
    >
      <header className="tt-card-head">
        <span className="tt-code" dir="ltr">
          {s.courseCode}
        </span>
        <span className={`tt-cat tt-cat--${s.category}`}>{categoryLabel(s.category, isAr)}</span>
        {hasRating && s.rating !== null && (
          <span className="tt-rating" data-testid={`tutoring-rating-${s.id}`}>
            <Star size={12} fill="currentColor" aria-hidden="true" />
            <span>
              {s.rating.toFixed(1)} ({s.reviewsCount})
            </span>
          </span>
        )}
      </header>

      <h4 className="tt-title">{isAr ? s.courseName : s.courseNameEn || s.courseName}</h4>
      <p className="tt-scope" title={s.coveredScope}>
        {s.coveredLectures}
      </p>

      <ul className="tt-facts">
        <li className="tt-fact">
          <Clock size={14} aria-hidden="true" />
          <span className="sr-only">{isAr ? 'الموعد:' : 'Time:'}</span>
          <span className="tt-fact-text">
            <strong>{sessionTimeLabel(s, isAr)}</strong>
            <span className="tt-dim"> · {durationLabel(s.durationHours, isAr)}</span>
          </span>
        </li>
        <li className="tt-fact">
          <MapPin size={14} aria-hidden="true" />
          <span className="sr-only">{isAr ? 'المكان:' : 'Location:'}</span>
          <span className="tt-fact-text tt-truncate" title={s.location}>
            {s.location}
          </span>
        </li>
      </ul>

      <div className="tt-tutor">
        <span
          className="tt-avatar"
          style={{ background: readableAvatarColor(s.tutorAvatarColor) }}
          aria-hidden="true"
        >
          {initials(tutorName)}
        </span>
        <div className="tt-tutor-meta">
          <span className="tt-tutor-name">{tutorName}</span>
          <span className="tt-tutor-role tt-truncate" title={tutorRole}>
            {tutorRole}
          </span>
        </div>
      </div>

      {s.maxCapacity ? (
        <div className="tt-capacity">
          <div className="tt-capacity-row">
            <span>
              <Users size={13} aria-hidden="true" />{' '}
              {isAr
                ? `${enrolled} من ${s.maxCapacity} مسجلين`
                : `${enrolled} of ${s.maxCapacity} enrolled`}
            </span>
            {seatsText && (
              <span
                className={`tt-seats ${isFull ? 'is-full' : left !== null && left <= 2 ? 'is-low' : ''}`}
              >
                {seatsText}
              </span>
            )}
          </div>
          <div
            className="tt-capacity-track"
            role="progressbar"
            aria-label={isAr ? 'نسبة الإشغال' : 'Seats taken'}
            aria-valuemin={0}
            aria-valuemax={s.maxCapacity}
            aria-valuenow={enrolled}
          >
            <span style={{ width: `${fillPercent}%` }} />
          </div>
        </div>
      ) : null}

      <footer className="tt-foot">
        <div className="tt-price">
          <strong>{s.totalPrice}</strong> <span>{currency}</span>
          <small>{isAr ? `${s.hourlyRate} ر.س / ساعة` : `${s.hourlyRate} SAR / hour`}</small>
        </div>
        <button
          type="button"
          className={`book-tutoring-btn ${isEnrolled ? 'btn-outline' : 'btn-gold'}`}
          data-testid={`book-tutoring-btn-${s.id}`}
          onClick={() => onBook(s)}
          disabled={isFull && !isEnrolled}
        >
          {isEnrolled && <CheckCircle2 size={15} aria-hidden="true" />}
          <span>{actionLabel}</span>
        </button>
      </footer>

      {isEnrolled && !isOwn && (
        <button
          type="button"
          className="tt-rate-btn"
          data-testid={`rate-tutoring-btn-${s.id}`}
          onClick={() => onRate(s)}
        >
          <Star size={14} aria-hidden="true" />
          <span>{isAr ? 'قيّم الجلسة' : 'Rate this session'}</span>
        </button>
      )}
    </article>
  );
};
