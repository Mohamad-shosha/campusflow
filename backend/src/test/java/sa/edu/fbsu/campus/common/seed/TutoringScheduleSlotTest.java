package sa.edu.fbsu.campus.common.seed;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.time.ZonedDateTime;

import static org.assertj.core.api.Assertions.assertThat;

/** Seeded tutoring sessions land on campus working days (Sunday to Thursday), in campus time. */
class TutoringScheduleSlotTest {

    private static Instant riyadh(String localDateTime) {
        return ZonedDateTime.parse(localDateTime + "+03:00[Asia/Riyadh]").toInstant();
    }

    @Test
    @DisplayName("day 0 is today while the slot is more than an hour away")
    void todayWhenStillAhead() {
        Instant thursdayMorning = riyadh("2026-12-10T10:00");
        assertThat(TutoringDataSeeder.startFor(0, "16:00", thursdayMorning)).isEqualTo(riyadh("2026-12-10T16:00"));
    }

    @Test
    @DisplayName("a slot already passed today, or within the hour, moves to the next working day")
    void nextWorkingDayWhenTodayIsTooLate() {
        assertThat(TutoringDataSeeder.startFor(0, "16:00", riyadh("2026-12-10T15:30")))
                .isEqualTo(riyadh("2026-12-13T16:00"));
    }

    @Test
    @DisplayName("Friday and Saturday are skipped")
    void weekendIsSkipped() {
        Instant friday = riyadh("2026-12-11T09:00");
        assertThat(TutoringDataSeeder.startFor(0, "18:00", friday)).isEqualTo(riyadh("2026-12-13T18:00"));
        assertThat(TutoringDataSeeder.startFor(4, "18:00", friday)).isEqualTo(riyadh("2026-12-17T18:00"));
        assertThat(TutoringDataSeeder.startFor(5, "18:00", friday)).isEqualTo(riyadh("2026-12-20T18:00"));
    }
}
