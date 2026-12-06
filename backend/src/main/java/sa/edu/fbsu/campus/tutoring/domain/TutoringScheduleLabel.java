package sa.edu.fbsu.campus.tutoring.domain;

import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

/**
 * The human label stored in schedule_text for a session with a real start time, e.g.
 * "الأحد 13 ديسمبر · 04:30 م". Clients format startsAt themselves in the reader's language; this
 * label is the fallback and what older clients show.
 */
public final class TutoringScheduleLabel {

    public static final ZoneId CAMPUS_ZONE = ZoneId.of("Asia/Riyadh");

    private static final String[] DAYS_AR = {"الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت", "الأحد"};
    private static final String[] MONTHS_AR = {"يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
            "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"};
    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("hh:mm", Locale.ROOT);

    private TutoringScheduleLabel() {
    }

    public static String of(Instant startsAt) {
        ZonedDateTime t = startsAt.atZone(CAMPUS_ZONE);
        String period = t.getHour() < 12 ? "ص" : "م";
        return DAYS_AR[t.getDayOfWeek().getValue() - 1] + " " + t.getDayOfMonth() + " "
                + MONTHS_AR[t.getMonthValue() - 1] + " · " + TIME.format(t) + " " + period;
    }
}
