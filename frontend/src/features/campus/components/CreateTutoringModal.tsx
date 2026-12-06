import { useState, type FC, type SyntheticEvent } from 'react';
import { X, BookOpen, Plus, AlertCircle } from 'lucide-react';
import type { TutoringSession } from '../data/campusData';
import { tutoringApi } from '../api/tutoringApi';
import { soundFX } from '../../../shared/utils/sound';
import { TUTORING_CATEGORIES, categoryLabel } from '../utils/tutoringCategories';
import { useDialog } from '@/shared/hooks/useDialog';

export interface CreateTutoringModalProps {
  isOpen: boolean;
  isAr: boolean;
  currentUser: {
    id: string;
    name: string;
    role: string;
  };
  onClose: () => void;
  onSubmit: (newSession: TutoringSession) => void;
}

/** "YYYY-MM-DDTHH:mm" in campus time (Riyadh, UTC+3, no daylight saving). */
const toCampusLocal = (date: Date): string =>
  new Date(date.getTime() + 3 * 3600 * 1000).toISOString().slice(0, 16);

/** The value of a datetime-local field, read as campus time, as an ISO instant. */
export const campusLocalToIso = (local: string): string =>
  new Date(`${local}:00+03:00`).toISOString();

/** Next working day (Sunday to Thursday) at 16:00 campus time. */
const defaultStartLocal = (now: Date = new Date()): string => {
  const day = new Date(now.getTime() + 3 * 3600 * 1000);
  do {
    day.setUTCDate(day.getUTCDate() + 1);
  } while (day.getUTCDay() === 5 || day.getUTCDay() === 6);
  return `${day.toISOString().slice(0, 10)}T16:00`;
};

export const CreateTutoringModal: FC<CreateTutoringModalProps> = ({
  isOpen,
  isAr,
  onClose,
  onSubmit,
}) => {
  const [courseCode, setCourseCode] = useState<string>('');
  const [courseName, setCourseName] = useState<string>('');
  const [coveredLectures, setCoveredLectures] = useState<string>('');
  const [coveredScope, setCoveredScope] = useState<string>('');
  const [hourlyRate] = useState<number>(70);
  const [durationHours, setDurationHours] = useState<number>(1);
  const [startsAtLocal, setStartsAtLocal] = useState<string>(() => defaultStartLocal());
  const [location, setLocation] = useState<string>('');
  const [category, setCategory] = useState<string>('programming');
  const [maxCapacity, setMaxCapacity] = useState<number>(10);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const dialog = useDialog(
    isAr ? 'طرح جلسة شرح أكاديمي جديدة' : 'Post New Peer Tutoring Session',
    onClose,
    isOpen
  );
  if (!isOpen) return null;

  const totalPrice = hourlyRate * durationHours;

  const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const created = await tutoringApi.createSession({
        courseCode,
        courseNameAr: courseName,
        courseNameEn: courseName,
        coveredLectures,
        coveredScope,
        category,
        durationHours,
        startsAt: campusLocalToIso(startsAtLocal),
        location,
        maxCapacity,
      });
      soundFX.playSuccess();
      onSubmit(created);
      setIsSubmitting(false);
      onClose();
    } catch (err: unknown) {
      const detail =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        (isAr
          ? 'تعذر نشر الجلسة. يُسمح فقط للطلاب المؤهلين بنشر جلسات الشرح.'
          : 'Unable to publish session. Only eligible student accounts may post tutoring sessions.');
      setErrorMsg(detail);
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="modal-overlay open"
      id="create-tutoring-backdrop"
      onClick={e => {
        if ((e.target as HTMLElement).id === 'create-tutoring-backdrop') {
          setErrorMsg(null);
          onClose();
        }
      }}
      data-testid="create-tutoring-modal"
      {...dialog}
    >
      <div className="modal-content-box" style={{ maxWidth: '540px' }}>
        <button
          className="modal-close-btn"
          onClick={() => {
            setErrorMsg(null);
            onClose();
          }}
          type="button"
          aria-label="Close"
        >
          <X size={16} />
        </button>

        <div
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--fbsu-primary-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <BookOpen size={24} color="var(--fbsu-primary)" />
          </div>
          <div>
            <h3
              style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}
            >
              {isAr ? 'طرح جلسة شرح أكاديمي جديدة' : 'Post New Peer Tutoring Session'}
            </h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {isAr
                ? 'الرصيد المكتسب يُضاف تلقائياً لمحفظتك الجامعية'
                : 'Earnings credited to tuition balance'}
            </span>
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            style={{
              padding: '0.8rem 1rem',
              marginBottom: '1rem',
              background: 'rgba(239,68,68,0.12)',
              border: '1px solid rgba(239,68,68,0.4)',
              borderRadius: 'var(--radius-md)',
              color: '#fca5a5',
              fontSize: '0.84rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
            data-testid="create-tutoring-error"
          >
            <AlertCircle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="tutoring-new-course-code" className="form-label">
              {isAr ? 'رمز المقرر:' : 'Course Code:'}
            </label>
            <input
              id="tutoring-new-course-code"
              type="text"
              className="form-control"
              value={courseCode}
              placeholder={isAr ? 'مثال: CS 212' : 'e.g. CS 212'}
              onChange={e => setCourseCode(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="tutoring-new-course-name" className="form-label">
              {isAr ? 'اسم المقرر الأكاديمي:' : 'Course Name:'}
            </label>
            <input
              id="tutoring-new-course-name"
              type="text"
              className="form-control"
              value={courseName}
              placeholder={isAr ? 'مثال: تراكيب البيانات' : 'e.g. Data Structures'}
              onChange={e => setCourseName(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label htmlFor="tutoring-new-category" className="form-label">
                {isAr ? 'التصنيف:' : 'Category:'}
              </label>
              <select
                id="tutoring-new-category"
                className="form-control"
                value={category}
                onChange={e => setCategory(e.target.value)}
              >
                {TUTORING_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>
                    {categoryLabel(cat, isAr)}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="tutoring-new-duration" className="form-label">
                {isAr ? 'المدة:' : 'Duration:'}
              </label>
              <select
                id="tutoring-new-duration"
                className="form-control"
                value={durationHours}
                onChange={e => setDurationHours(Number(e.target.value))}
              >
                <option value={1}>{isAr ? '1 ساعة' : '1.0 Hour'}</option>
                <option value={1.5}>{isAr ? '1.5 ساعة' : '1.5 Hours'}</option>
                <option value={2}>{isAr ? '2 ساعتان' : '2.0 Hours'}</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="tutoring-new-total-fee" className="form-label">
                {isAr ? 'إجمالي الجلسة:' : 'Total Fee:'}
              </label>
              <input
                id="tutoring-new-total-fee"
                type="text"
                className="form-control"
                value={`${totalPrice} SAR`}
                disabled
                style={{ opacity: 0.85 }}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="tutoring-new-covered-scope-lectures" className="form-label">
              {isAr ? 'المحاضرات والشباتر المشمولة:' : 'Covered Scope / Lectures:'}
            </label>
            <input
              id="tutoring-new-covered-scope-lectures"
              type="text"
              className="form-control"
              value={coveredLectures}
              placeholder={isAr ? 'مثال: الفصول 3 إلى 5' : 'e.g. Chapters 3 to 5'}
              onChange={e => setCoveredLectures(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="tutoring-new-description-objectives" className="form-label">
              {isAr ? 'تفاصيل ونقاط الشرح:' : 'Description & Objectives:'}
            </label>
            <textarea
              id="tutoring-new-description-objectives"
              className="form-control"
              rows={2}
              value={coveredScope}
              placeholder={
                isAr
                  ? 'ماذا سيتعلم الحاضرون؟ مثال: حل أسئلة الاختبارات السابقة'
                  : 'What will attendees learn? e.g. past exam questions'
              }
              onChange={e => setCoveredScope(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label htmlFor="tutoring-new-date-time" className="form-label">
                {isAr ? 'موعد البدء (بتوقيت الجامعة):' : 'Starts at (campus time):'}
              </label>
              <input
                id="tutoring-new-date-time"
                type="datetime-local"
                className="form-control"
                value={startsAtLocal}
                min={toCampusLocal(new Date())}
                onChange={e => setStartsAtLocal(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="tutoring-new-location" className="form-label">
                {isAr ? 'المكان / القاعة:' : 'Location:'}
              </label>
              <input
                id="tutoring-new-location"
                type="text"
                className="form-control"
                value={location}
                placeholder={
                  isAr ? 'مثال: المكتبة المركزية - غرفة 3' : 'e.g. Central Library - Room 3'
                }
                onChange={e => setLocation(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="tutoring-new-capacity" className="form-label">
                {isAr ? 'عدد المقاعد:' : 'Seats:'}
              </label>
              <input
                id="tutoring-new-capacity"
                type="number"
                className="form-control"
                min={1}
                max={50}
                value={maxCapacity}
                onChange={e =>
                  setMaxCapacity(Math.min(50, Math.max(1, Number(e.target.value) || 1)))
                }
                required
              />
            </div>
          </div>

          <button
            className="btn-primary"
            disabled={isSubmitting}
            style={{
              width: '100%',
              justifyContent: 'center',
              marginTop: '1rem',
              padding: '0.95rem',
            }}
            type="submit"
            data-testid="publish-tutoring-submit-btn"
          >
            <Plus size={16} color="#ffffff" />
            <span>
              {isSubmitting
                ? isAr
                  ? 'جارٍ النشر...'
                  : 'Publishing...'
                : isAr
                  ? 'نشر الجلسة وإتاحتها للطلاب'
                  : 'Publish Tutoring Session'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
