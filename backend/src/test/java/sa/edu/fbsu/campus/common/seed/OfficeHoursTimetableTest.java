package sa.edu.fbsu.campus.common.seed;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.ZoneId;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class OfficeHoursTimetableTest {

    private static final ZoneId RIYADH = ZoneId.of("Asia/Riyadh");

    @Test
    @DisplayName("a weekly window is split into slots on its weekday only, skipping the weekend")
    void plansWeeklyWindows() {
        // Thursday 10 Dec 2026, 08:00 Riyadh.
        Instant now = Instant.parse("2026-12-10T05:00:00Z");
        List<OfficeHoursCatalog.Window> windows = List.of(
                new OfficeHoursCatalog.Window(DayOfWeek.SUNDAY, "10:00", "11:00", 20));

        List<OfficeHoursDataSeeder.PlannedSlot> slots = OfficeHoursDataSeeder.plan(windows, now, 5);

        // Thu, Sun, Mon, Tue, Wed are the 5 working days: one Sunday, three 20-minute slots.
        assertThat(slots).hasSize(3);
        assertThat(slots).allSatisfy(s -> {
            assertThat(s.start().atZone(RIYADH).getDayOfWeek()).isEqualTo(DayOfWeek.SUNDAY);
            assertThat(s.minutes()).isEqualTo(20);
        });
        assertThat(slots.get(0).start()).isEqualTo(Instant.parse("2026-12-13T07:00:00Z"));
        assertThat(slots.get(2).end()).isEqualTo(Instant.parse("2026-12-13T08:00:00Z"));
    }

    @Test
    @DisplayName("slots that already started today are not published")
    void skipsPastSlotsToday() {
        // Sunday 13 Dec 2026, 10:30 Riyadh: the 10:00 and 10:20 slots have started.
        Instant now = Instant.parse("2026-12-13T07:30:00Z");
        List<OfficeHoursCatalog.Window> windows = List.of(
                new OfficeHoursCatalog.Window(DayOfWeek.SUNDAY, "10:00", "11:00", 20));

        assertThat(OfficeHoursDataSeeder.plan(windows, now, 1))
                .extracting(OfficeHoursDataSeeder.PlannedSlot::start)
                .containsExactly(Instant.parse("2026-12-13T07:40:00Z"));
    }

    @Test
    @DisplayName("time labels read in campus time, in both languages")
    void labelsInCampusTime() {
        Instant start = Instant.parse("2026-12-13T10:15:00Z"); // 13:15 Riyadh
        assertThat(OfficeHoursDataSeeder.timeLabel(start, true)).isEqualTo("01:15 م");
        assertThat(OfficeHoursDataSeeder.timeLabel(start, false)).isEqualTo("01:15 PM");
        assertThat(OfficeHoursDataSeeder.timeLabel(Instant.parse("2026-12-13T06:00:00Z"), false))
                .isEqualTo("09:00 AM");
    }

    @Test
    @DisplayName("every catalog timetable fits whole slots and runs on working days")
    void catalogIsWellFormed() {
        OfficeHoursCatalog.PROFILES.forEach(p -> p.windows().forEach(w -> {
            assertThat(w.day()).isNotIn(DayOfWeek.FRIDAY, DayOfWeek.SATURDAY);
            long minutes = java.time.Duration.between(w.start(), w.end()).toMinutes();
            assertThat(minutes % w.slotMinutes()).as(p.code()).isZero();
            assertThat(p.topicsAr()).hasSameSizeAs(p.topicsEn());
        }));
    }

    @Test
    @DisplayName("roughly one slot in five is pre-booked for every profile, not all on one")
    void preBookedSpreadEvenly() {
        Instant now = Instant.parse("2026-12-06T05:00:00Z");
        OfficeHoursCatalog.PROFILES.forEach(p -> {
            List<OfficeHoursDataSeeder.PlannedSlot> slots = OfficeHoursDataSeeder.plan(p.windows(), now, 30);
            long taken = slots.stream().filter(s -> OfficeHoursDataSeeder.isPreBooked(p.code(), s.start())).count();
            double share = (double) taken / slots.size();
            assertThat(share).as(p.code()).isBetween(0.08, 0.35);
        });
    }
}
