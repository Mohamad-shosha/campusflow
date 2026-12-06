package sa.edu.fbsu.campus.common.seed;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import sa.edu.fbsu.campus.domain.University;
import sa.edu.fbsu.campus.identity.domain.User;
import sa.edu.fbsu.campus.identity.infra.UserRepository;
import sa.edu.fbsu.campus.infra.UniversityRepository;
import sa.edu.fbsu.campus.officehours.domain.FacultyOfficeProfile;
import sa.edu.fbsu.campus.officehours.domain.OfficeHourSlot;
import sa.edu.fbsu.campus.officehours.infra.FacultyOfficeProfileRepository;
import sa.edu.fbsu.campus.officehours.infra.OfficeHourSlotRepository;

import java.time.DayOfWeek;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Component
@Profile("dev")
@ConditionalOnProperty(name = "fbsu.seed.demo-data", havingValue = "true")
@Order(3)
public class OfficeHoursDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(OfficeHoursDataSeeder.class);

    private final UniversityRepository universityRepository;
    private final UserRepository userRepository;
    private final FacultyOfficeProfileRepository profileRepository;
    private final OfficeHourSlotRepository slotRepository;

    public OfficeHoursDataSeeder(
            UniversityRepository universityRepository,
            UserRepository userRepository,
            FacultyOfficeProfileRepository profileRepository,
            OfficeHourSlotRepository slotRepository
    ) {
        this.universityRepository = universityRepository;
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.slotRepository = slotRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        University fbsu = universityRepository.findByCode("FBSU").orElse(null);
        if (fbsu == null) {
            return;
        }
        UUID uniId = fbsu.getId();
        LocalDate baseDay = LocalDate.now().plusDays(1);

        User drRaghad = userRepository.findByUniversityNumber("FAC-8821").orElse(null);
        User drMezher = userRepository.findByUniversityNumber("FAC-7700").orElse(null);
        User drGhamdi = userRepository.findByUniversityNumber("FAC-9912").orElse(null);

        if (drRaghad != null && !profileRepository.existsByProfileCode("drRaghad")) {
            FacultyOfficeProfile p1 = profileRepository.save(new FacultyOfficeProfile(
                    uniId,
                    "drRaghad",
                    drRaghad,
                    "رئيسة قسم كلية الحاسبات وتكنولوجيا المعلومات",
                    "Chairperson - Computer Science & Engineering Dept",
                    "كلية الحاسب الآلي",
                    "College of Computing",
                    "مكتب رئيسة القسم - مبنى الحاسب C-105",
                    "رئيسة القسم",
                    "Dept Chairperson",
                    "#116E63",
                    "الأحد والثلاثاء (10:00 ص - 12:30 م)",
                    "Sun & Tue (10:00 AM - 12:30 PM)",
                    "اليوم الأحد: 11:15 ص",
                    "Sunday: 11:15 AM",
                    List.of(
                            "التصميم المنطقي (Logic Design)",
                            "معمارية الحاسب (Computer Architecture)",
                            "الإشراف على مشاريع التخرج",
                            "الإرشاد الأكاديمي ومعادلة المقررات"
                    ),
                    1
            ));
            seedSlot(uniId, p1, baseDay, 11, 0, 15, "11:00 ص", "11:00 AM", true, null);
            seedSlot(uniId, p1, baseDay, 11, 15, 15, "11:15 ص", "11:15 AM", true, null);
            seedSlot(uniId, p1, baseDay, 11, 30, 30, "11:30 ص", "11:30 AM", false, "محجوز - مناقشة مشروع تخرج");
            seedSlot(uniId, p1, baseDay, 12, 0, 15, "12:00 م", "12:00 PM", true, null);
            seedSlot(uniId, p1, baseDay, 12, 15, 15, "12:15 م", "12:15 PM", true, null);
        }

        if (drMezher != null && !profileRepository.existsByProfileCode("drMezher")) {
            FacultyOfficeProfile p2 = profileRepository.save(new FacultyOfficeProfile(
                    uniId,
                    "drMezher",
                    drMezher,
                    "عميد كلية الحاسب الآلي وتقنية المعلومات",
                    "Dean - College of Computing & Information Technology",
                    "كلية الحاسب الآلي",
                    "College of Computing",
                    "جناح العميد - مبنى الإدارة الأكاديمية C-201",
                    "عميد الكلية",
                    "College Dean",
                    "#d7a237",
                    "الاثنين والأربعاء (11:00 ص - 02:00 م)",
                    "Mon & Wed (11:00 AM - 02:00 PM)",
                    "الاثنين القادم: 01:15 م",
                    "Monday: 01:15 PM",
                    List.of(
                            "مبادرات الذكاء الاصطناعي والحوسبة المتقدمة",
                            "مناقشة الأفكار البحثية ومشاريع التخرج الكبرى",
                            "الشؤون الأكاديمية والخطط الدراسية",
                            "اعتماد الشراكات والهاكاثونات الطلابية"
                    ),
                    2
            ));
            seedSlot(uniId, p2, baseDay.plusDays(1), 13, 0, 15, "01:00 م", "01:00 PM", true, null);
            seedSlot(uniId, p2, baseDay.plusDays(1), 13, 15, 30, "01:15 م", "01:15 PM", true, null);
            seedSlot(uniId, p2, baseDay.plusDays(1), 13, 45, 15, "01:45 م", "01:45 PM", false, "اجتماع مجلس الكلية");
            seedSlot(uniId, p2, baseDay.plusDays(1), 14, 0, 30, "02:00 م", "02:00 PM", true, null);
        }

        if (drGhamdi != null && !profileRepository.existsByProfileCode("doctor")) {
            FacultyOfficeProfile p3 = profileRepository.save(new FacultyOfficeProfile(
                    uniId,
                    "doctor",
                    drGhamdi,
                    "أستاذ مشارك - منسق مشاريع التخرج",
                    "Associate Professor - Capstone Coordinator",
                    "كلية الحاسب والهندسة",
                    "College of Computing & Engineering",
                    "مبنى الهندسة - مكتب A-114",
                    "أستاذ مشارك",
                    "Associate Professor",
                    "#8b5cf6",
                    "يومياً (01:00 م - 02:00 م)",
                    "Daily (01:00 PM - 02:00 PM)",
                    "اليوم: 01:30 م",
                    "Today: 01:30 PM",
                    List.of(
                            "هندسة البرمجيات وتطوير النظم",
                            "قواعد البيانات ونظم المعلومات",
                            "لجنة تحكيم مشاريع التخرج"
                    ),
                    3
            ));
            seedSlot(uniId, p3, baseDay, 13, 0, 15, "01:00 م", "01:00 PM", true, null);
            seedSlot(uniId, p3, baseDay, 13, 15, 15, "01:15 م", "01:15 PM", true, null);
            seedSlot(uniId, p3, baseDay, 13, 30, 15, "01:30 م", "01:30 PM", true, null);
            seedSlot(uniId, p3, baseDay, 13, 45, 15, "01:45 م", "01:45 PM", true, null);
        }

        applyEnglishToDemoProfiles();
        correctLegacyProfiles(uniId);
        seedCatalogProfiles(uniId);
        rollTimetablesForward(uniId, Instant.now());

        log.info("--- [OfficeHoursDataSeeder] Initialized faculty office-hour profiles and windows ---");
    }

    /** College names the first demo profiles were seeded with; none of them is one of the four colleges. */
    private static final java.util.Set<String> STALE_COLLEGES = java.util.Set.of(
            "كلية الحاسب الآلي", "كلية الحاسب والهندسة");

    /**
     * The first three demo profiles named colleges that do not exist ("College of Computing"), so the
     * college filter showed six colleges for four. Correct their copy once: a profile whose college is
     * already a real one is left alone.
     */
    private void correctLegacyProfiles(UUID uniId) {
        for (FacultyOfficeProfile p : profileRepository.findAllByUniversityIdWithFaculty(uniId)) {
            OfficeHoursCatalog.Description d = OfficeHoursCatalog.LEGACY_DESCRIPTIONS.get(p.getProfileCode());
            if (d == null || !STALE_COLLEGES.contains(p.getCollegeAr())) {
                continue;
            }
            p.describe(d.rankAr(), d.rankEn(), d.collegeAr(), d.collegeEn(),
                    d.officeAr(), d.officeEn(), d.topicsAr(), d.topicsEn());
            profileRepository.save(p);
        }
    }

    /** Faculty profiles added in P8-06 (insert-only: an existing profile is never touched). */
    private void seedCatalogProfiles(UUID uniId) {
        for (OfficeHoursCatalog.Profile c : OfficeHoursCatalog.PROFILES) {
            if (profileRepository.existsByProfileCode(c.code())) {
                continue;
            }
            User faculty = userRepository.findByUniversityNumber(c.universityNumber()).orElse(null);
            if (faculty == null || !uniId.equals(faculty.getUniversityId())) {
                continue;
            }
            FacultyOfficeProfile profile = new FacultyOfficeProfile(
                    uniId, c.code(), faculty, c.rankAr(), c.rankEn(), c.collegeAr(), c.collegeEn(),
                    c.officeAr(), c.badgeAr(), c.badgeEn(), c.avatarColor(), c.daysAr(), c.daysEn(),
                    "", "", c.topicsAr(), c.order());
            profile.setEnglish(c.officeEn(), c.topicsEn());
            profileRepository.save(profile);
        }
    }

    /** Working days (Sunday to Thursday) ahead that always carry published office-hour slots. */
    static final int HORIZON_WORKDAYS = 10;
    private static final ZoneId CAMPUS_ZONE = ZoneId.of("Asia/Riyadh");

    /**
     * Lays every profile's weekly timetable over the coming working days, so the schedule rolls
     * forward on each start like a real semester timetable. Insert-only: a slot is added only where
     * the faculty member has nothing overlapping, so bookings and faculty-made windows are kept.
     */
    void rollTimetablesForward(UUID uniId, Instant now) {
        Map<String, List<OfficeHoursCatalog.Window>> timetables = new HashMap<>(OfficeHoursCatalog.LEGACY_WINDOWS);
        OfficeHoursCatalog.PROFILES.forEach(c -> timetables.put(c.code(), c.windows()));

        for (FacultyOfficeProfile profile : profileRepository.findAllByUniversityIdWithFaculty(uniId)) {
            List<OfficeHoursCatalog.Window> windows = timetables.get(profile.getProfileCode());
            if (windows == null) {
                continue;
            }
            List<OfficeHourSlot> existing = slotRepository.findByProfileIdOrderByStartTimeAsc(profile.getId());
            int added = 0;
            for (PlannedSlot planned : plan(windows, now, HORIZON_WORKDAYS)) {
                boolean overlaps = existing.stream().anyMatch(s ->
                        s.getStartTime().isBefore(planned.end()) && planned.start().isBefore(s.getEndTime()));
                if (overlaps) {
                    continue;
                }
                boolean taken = isPreBooked(profile.getProfileCode(), planned.start());
                existing.add(slotRepository.save(new OfficeHourSlot(
                        uniId, profile, planned.start(), planned.end(),
                        timeLabel(planned.start(), true), timeLabel(planned.start(), false),
                        planned.minutes(), !taken, taken ? "محجوز" : null)));
                added++;
            }
            if (added > 0) {
                log.info("[OfficeHoursDataSeeder] Published {} office-hour slots for {}", added, profile.getProfileCode());
            }
        }
    }

    record PlannedSlot(Instant start, Instant end, int minutes) {
    }

    /** The slots of the weekly timetable over the next {@code workdays} working days, starting after {@code now}. */
    static List<PlannedSlot> plan(List<OfficeHoursCatalog.Window> windows, Instant now, int workdays) {
        List<PlannedSlot> slots = new ArrayList<>();
        LocalDate day = now.atZone(CAMPUS_ZONE).toLocalDate();
        int seen = 0;
        while (seen < workdays) {
            DayOfWeek dow = day.getDayOfWeek();
            if (dow != DayOfWeek.FRIDAY && dow != DayOfWeek.SATURDAY) {
                seen++;
                for (OfficeHoursCatalog.Window w : windows) {
                    if (w.day() != dow) {
                        continue;
                    }
                    for (LocalTime t = w.start(); !t.plusMinutes(w.slotMinutes()).isAfter(w.end());
                         t = t.plusMinutes(w.slotMinutes())) {
                        Instant start = day.atTime(t).atZone(CAMPUS_ZONE).toInstant();
                        if (start.isAfter(now)) {
                            slots.add(new PlannedSlot(start, start.plusSeconds(w.slotMinutes() * 60L), w.slotMinutes()));
                        }
                    }
                }
            }
            day = day.plusDays(1);
        }
        return slots;
    }

    /** About one slot in five is already taken by another student, as in a real week (stable per slot). */
    static boolean isPreBooked(String profileCode, Instant start) {
        long seed = profileCode.hashCode() * 1_000_003L + start.getEpochSecond();
        return new java.util.SplittableRandom(seed).nextInt(5) == 0;
    }

    /** "10:20 ص" / "10:20 AM" in campus time. */
    static String timeLabel(Instant start, boolean arabic) {
        LocalTime t = start.atZone(CAMPUS_ZONE).toLocalTime();
        int hour12 = t.getHour() % 12 == 0 ? 12 : t.getHour() % 12;
        boolean pm = t.getHour() >= 12;
        String hm = String.format("%02d:%02d", hour12, t.getMinute());
        return arabic ? hm + (pm ? " م" : " ص") : hm + (pm ? " PM" : " AM");
    }

    private void seedSlot(
            UUID uniId,
            FacultyOfficeProfile profile,
            LocalDate day,
            int hour,
            int minute,
            int durationMins,
            String labelAr,
            String labelEn,
            boolean available,
            String note
    ) {
        Instant start = day.atTime(LocalTime.of(hour, minute)).toInstant(ZoneOffset.ofHours(3));
        Instant end = start.plus(Duration.ofMinutes(durationMins));
        slotRepository.save(new OfficeHourSlot(
                uniId, profile, start, end, labelAr, labelEn, durationMins, available, note
        ));
    }

    /** English office location and courses for the demo profiles (also fills rows seeded before V21). */
    private static final java.util.Map<String, java.util.Map.Entry<String, List<String>>> DEMO_ENGLISH = java.util.Map.of(
            "drRaghad", java.util.Map.entry("Chairperson's office - Computing building C-105", List.of(
                    "Logic Design", "Computer Architecture", "Graduation project supervision",
                    "Academic advising and course equivalency")),
            "drMezher", java.util.Map.entry("Dean's suite - Academic Administration building C-201", List.of(
                    "AI and advanced computing initiatives", "Research ideas and major graduation projects",
                    "Academic affairs and study plans", "Student partnerships and hackathons")),
            "doctor", java.util.Map.entry("Engineering building - Office A-114", List.of(
                    "Software engineering and systems development", "Databases and information systems",
                    "Graduation project judging committee"))
    );

    private void applyEnglishToDemoProfiles() {
        DEMO_ENGLISH.forEach((code, english) -> profileRepository.findAll().stream()
                .filter(p -> code.equals(p.getProfileCode()) && !p.hasEnglish())
                .forEach(p -> {
                    p.setEnglish(english.getKey(), english.getValue());
                    profileRepository.save(p);
                }));
    }
}
