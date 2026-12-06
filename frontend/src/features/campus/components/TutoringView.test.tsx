import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TutoringView } from './TutoringView';
import { INITIAL_TUTORING_SESSIONS } from '../data/campusData';
import { tutoringApi } from '../api/tutoringApi';

vi.mock('../api/tutoringApi', () => ({
  tutoringApi: {
    getSessions: vi.fn(),
    createSession: vi.fn(),
    bookSession: vi.fn(),
    getMyEnrollments: vi.fn(),
    submitReview: vi.fn(),
  },
}));

describe('TutoringView (P6-03)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders sessions and filters by category pills', () => {
    render(
      <TutoringView
        sessions={INITIAL_TUTORING_SESSIONS}
        isAr={true}
        isAuthenticated={true}
        currentUser={{
          id: 'STD-999',
          name: 'طالب تجريبي',
          role: 'طالب',
          walletBalance: 250,
        }}
        onOpenTuition={vi.fn()}
        onBookSuccess={vi.fn()}
        onAddSession={vi.fn()}
      />
    );

    expect(screen.getByTestId('tutoring-card-TUT-101')).toBeInTheDocument();
    expect(screen.getByTestId('tutoring-card-TUT-103')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /التصميم المنطقي/i }));

    expect(screen.queryByTestId('tutoring-card-TUT-101')).not.toBeInTheDocument();
    expect(screen.getByTestId('tutoring-card-TUT-103')).toBeInTheDocument();
  });

  it('executes live booking API call and invokes onBookSuccess with updated balance', async () => {
    const onBookSuccess = vi.fn();
    const targetSession = INITIAL_TUTORING_SESSIONS[2]!; // TUT-103 (70 SAR)

    vi.mocked(tutoringApi.bookSession).mockResolvedValue({
      enrollment: {
        enrollmentId: 'enr-1',
        sessionId: 'uuid-103',
        sessionCode: 'TUT-103',
        courseCode: 'CEN 220',
        courseNameAr: targetSession.courseName,
        courseNameEn: targetSession.courseNameEn,
        tutorUniversityNumber: 'STD-202410102',
        tutorNameAr: targetSession.tutorName,
        tutorNameEn: 'Fatima',
        studentUniversityNumber: 'STD-999',
        studentNameAr: 'طالب تجريبي',
        amountPaid: 70,
        currency: 'SAR',
        studentWalletBalance: 180,
        status: 'CONFIRMED',
        createdAt: new Date().toISOString(),
        session: {
          id: 'uuid-103',
          sessionCode: 'TUT-103',
          tutorUserId: 'u-1',
          tutorUniversityNumber: 'STD-202410102',
          tutorNameAr: targetSession.tutorName,
          tutorNameEn: 'Fatima',
          tutorRoleAr: targetSession.tutorRole,
          tutorRoleEn: 'Honor Student',
          tutorAvatarColor: '#ec4899',
          courseCode: 'CEN 220',
          courseNameAr: targetSession.courseName,
          courseNameEn: targetSession.courseNameEn,
          coveredLectures: targetSession.coveredLectures,
          coveredScope: targetSession.coveredScope,
          category: 'hardware',
          hourlyRate: 70,
          durationHours: 1,
          totalPrice: 70,
          currency: 'SAR',
          scheduleText: targetSession.dateTime,
          location: targetSession.location,
          maxCapacity: 10,
          enrolledCount: 1,
          rating: 4.98,
          reviewsCount: 15,
          status: 'OPEN',
          enrolledStudents: ['طالب تجريبي'],
          enrolledStudentNumbers: ['STD-999'],
          createdAt: new Date().toISOString(),
        },
      },
      updatedSession: {
        ...targetSession,
        enrolledStudents: ['طالب تجريبي'],
        enrolledStudentNumbers: ['STD-999'],
      },
    });

    render(
      <TutoringView
        sessions={[targetSession]}
        isAr={true}
        isAuthenticated={true}
        currentUser={{
          id: 'STD-999',
          name: 'طالب تجريبي',
          role: 'طالب',
          walletBalance: 250,
        }}
        onOpenTuition={vi.fn()}
        onBookSuccess={onBookSuccess}
        onAddSession={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /احجز مقعدك/i }));
    expect(screen.getByTestId('book-tutoring-modal')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('confirm-book-tutoring-btn'));

    await waitFor(
      () => {
        expect(tutoringApi.bookSession).toHaveBeenCalledTimes(1);
        expect(onBookSuccess).toHaveBeenCalledWith(expect.objectContaining({ id: 'TUT-103' }), 180);
      },
      { timeout: 2500 }
    );
  });

  it('publishes a new tutoring session via CreateTutoringModal', async () => {
    const onAddSession = vi.fn();
    const createdSession = {
      ...INITIAL_TUTORING_SESSIONS[1]!,
      id: 'TUT-NEW1',
      courseCode: 'CS 399',
    };
    vi.mocked(tutoringApi.createSession).mockResolvedValue(createdSession);

    render(
      <TutoringView
        sessions={INITIAL_TUTORING_SESSIONS}
        isAr={false}
        isAuthenticated={true}
        currentUser={{
          id: '20220088',
          name: 'Rakan Al-Mutairi',
          role: 'STUDENT',
          walletBalance: 400,
        }}
        onOpenTuition={vi.fn()}
        onBookSuccess={vi.fn()}
        onAddSession={onAddSession}
      />
    );

    fireEvent.click(screen.getByTestId('open-create-tutoring-btn'));
    expect(screen.getByTestId('create-tutoring-modal')).toBeInTheDocument();

    const fill = (id: string, value: string) =>
      fireEvent.change(document.getElementById(id)!, { target: { value } });
    fill('tutoring-new-course-code', 'CS 399');
    fill('tutoring-new-course-name', 'Compilers');
    fill('tutoring-new-covered-scope-lectures', 'Chapters 1-2');
    fill('tutoring-new-description-objectives', 'Lexing and parsing');
    fill('tutoring-new-location', 'Central Library - Room 3');
    fill('tutoring-new-date-time', '2099-01-04T16:30');
    fireEvent.click(screen.getByTestId('publish-tutoring-submit-btn'));

    await waitFor(() => {
      expect(tutoringApi.createSession).toHaveBeenCalledTimes(1);
      expect(onAddSession).toHaveBeenCalledWith(createdSession);
    });
    // The picked time is campus time (UTC+3), sent as an ISO instant.
    expect(vi.mocked(tutoringApi.createSession).mock.calls[0]![0]).toMatchObject({
      courseCode: 'CS 399',
      startsAt: '2099-01-04T13:30:00.000Z',
      maxCapacity: 10,
    });
  });

  it('allows enrolled students to submit a rating review and displays aggregated stars', async () => {
    const enrolledSession = {
      ...INITIAL_TUTORING_SESSIONS[0]!,
      id: 'TUT-101',
      backendId: 'uuid-101',
      rating: null,
      reviewsCount: 0,
      enrolledStudents: ['طالب مسجل'],
      enrolledStudentNumbers: ['STD-999'],
    };

    vi.mocked(tutoringApi.submitReview).mockResolvedValueOnce({
      ...enrolledSession,
      rating: 4.5,
      reviewsCount: 2,
    });

    render(
      <TutoringView
        sessions={[enrolledSession]}
        isAr={true}
        isAuthenticated={true}
        currentUser={{
          id: 'STD-999',
          name: 'طالب مسجل',
          role: 'STUDENT',
          walletBalance: 400,
        }}
        onOpenTuition={vi.fn()}
        onBookSuccess={vi.fn()}
        onAddSession={vi.fn()}
      />
    );

    // Unreviewed session does not show fabricated rating badge
    expect(screen.queryByTestId('tutoring-rating-TUT-101')).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('rate-tutoring-btn-TUT-101'));
    expect(screen.getByTestId('tutoring-review-modal')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('review-star-4'));
    fireEvent.change(screen.getByTestId('review-comment-input'), {
      target: { value: 'شرح ممتاز ومفيد جداً' },
    });
    fireEvent.click(screen.getByTestId('submit-tutoring-review-btn'));

    await waitFor(() => {
      expect(tutoringApi.submitReview).toHaveBeenCalledWith('uuid-101', {
        rating: 4,
        comment: 'شرح ممتاز ومفيد جداً',
      });
      expect(screen.getByTestId('tutoring-rating-TUT-101')).toHaveTextContent('4.5 (2)');
    });
  });

  it('groups dated sessions by day, soonest first, and reveals the rest with "Show more"', () => {
    const base = INITIAL_TUTORING_SESSIONS[0]!;
    const day = (n: number) => new Date(Date.now() + n * 24 * 3600 * 1000).toISOString();
    // 14 sessions: two in three days, then twelve in five days (given out of order).
    const sessions = Array.from({ length: 14 }, (_, i) => ({
      ...base,
      id: `TUT-G${i}`,
      courseCode: `GRP ${i}`,
      startsAt: i < 12 ? day(5) : day(3),
    }));

    render(
      <TutoringView
        sessions={sessions}
        isAr={false}
        currentUser={{ id: 'x', name: 'x', role: 'STUDENT', walletBalance: 0 }}
        onOpenTuition={vi.fn()}
        onBookSuccess={vi.fn()}
        onAddSession={vi.fn()}
      />
    );

    const headings = screen
      .getAllByRole('heading', { level: 4 })
      .filter(h => h.closest('.tt-day-head'));
    expect(headings).toHaveLength(2);
    // The two sessions three days out come first.
    const cards = screen.getAllByTestId(/^tutoring-card-/);
    expect(cards).toHaveLength(12);
    expect(cards[0]).toHaveAttribute('data-testid', 'tutoring-card-TUT-G12');
    expect(cards[1]).toHaveAttribute('data-testid', 'tutoring-card-TUT-G13');

    fireEvent.click(screen.getByRole('button', { name: /show more \(2 more\)/i }));
    expect(screen.getAllByTestId(/^tutoring-card-/)).toHaveLength(14);
    expect(screen.queryByRole('button', { name: /show more/i })).toBeNull();
  });
});
