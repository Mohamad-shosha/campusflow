package sa.edu.fbsu.campus.common.seed;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

import static java.time.DayOfWeek.MONDAY;
import static java.time.DayOfWeek.SUNDAY;
import static java.time.DayOfWeek.THURSDAY;
import static java.time.DayOfWeek.TUESDAY;
import static java.time.DayOfWeek.WEDNESDAY;

/**
 * Faculty office hours for the dev/demo environment (P8-06). Every profile keeps a fixed weekly
 * timetable, as office hours are published per semester; the seeder lays it out over the coming
 * working weeks on each start, so there is always something to book. Faculty are the fictional
 * personas seeded by DevSeeder.
 */
final class OfficeHoursCatalog {

    /** A weekly office-hours window, split into equal slots. */
    record Window(DayOfWeek day, String from, String to, int slotMinutes) {
        LocalTime start() {
            return LocalTime.parse(from);
        }

        LocalTime end() {
            return LocalTime.parse(to);
        }
    }

    record Profile(String code, String universityNumber, int order,
                   String rankAr, String rankEn, String badgeAr, String badgeEn,
                   String collegeAr, String collegeEn, String officeAr, String officeEn,
                   String avatarColor, String daysAr, String daysEn,
                   List<String> topicsAr, List<String> topicsEn, List<Window> windows) {
    }

    private OfficeHoursCatalog() {
    }

    private static final String CCIS_AR = "كلية الحاسب ونظم المعلومات";
    private static final String CCIS_EN = "College of Computing & Information Systems";
    private static final String ENG_AR = "كلية الهندسة";
    private static final String ENG_EN = "College of Engineering";
    private static final String CBA_AR = "كلية إدارة الأعمال";
    private static final String CBA_EN = "College of Business Administration";
    private static final String CSH_AR = "كلية العلوم والدراسات الإنسانية";
    private static final String CSH_EN = "College of Sciences & Humanities";

    /** Weekly timetables for the three profiles seeded before P8-06 (their other fields stay as seeded). */
    static final Map<String, List<Window>> LEGACY_WINDOWS = Map.of(
            "drRaghad", List.of(
                    new Window(SUNDAY, "10:00", "12:30", 15),
                    new Window(TUESDAY, "10:00", "12:30", 15)),
            "drMezher", List.of(
                    new Window(MONDAY, "11:00", "14:00", 30),
                    new Window(WEDNESDAY, "11:00", "14:00", 30)),
            "doctor", List.of(
                    new Window(SUNDAY, "13:00", "14:00", 15),
                    new Window(MONDAY, "13:00", "14:00", 15),
                    new Window(TUESDAY, "13:00", "14:00", 15),
                    new Window(WEDNESDAY, "13:00", "14:00", 15),
                    new Window(THURSDAY, "13:00", "14:00", 15))
    );

    /** Corrected copy for the three earlier demo profiles, aligned with the four colleges DevSeeder creates. */
    record Description(String rankAr, String rankEn, String collegeAr, String collegeEn,
                       String officeAr, String officeEn, List<String> topicsAr, List<String> topicsEn) {
    }

    static final Map<String, Description> LEGACY_DESCRIPTIONS = Map.of(
            "drRaghad", new Description(
                    "أستاذ مشارك - رئيسة قسم هندسة البرمجيات", "Associate Professor - Chair, Software Engineering",
                    CCIS_AR, CCIS_EN,
                    "مبنى كلية الحاسب - مكتب C-105", "Computing building - Office C-105",
                    List.of("التصميم المنطقي (CS 221)", "معمارية الحاسب (COE 301)",
                            "الإشراف على مشاريع التخرج", "الإرشاد الأكاديمي ومعادلة المقررات"),
                    List.of("Logic Design (CS 221)", "Computer Architecture (COE 301)",
                            "Graduation project supervision", "Academic advising and course equivalency")),
            "drMezher", new Description(
                    "أستاذ - عميد كلية الحاسب ونظم المعلومات", "Professor - Dean, College of Computing & Information Systems",
                    CCIS_AR, CCIS_EN,
                    "جناح العميد - مبنى الإدارة الأكاديمية C-201", "Dean's suite - Academic Administration building C-201",
                    List.of("الحوسبة السحابية والنظم الموزعة", "الأفكار البحثية ومشاريع التخرج الكبرى",
                            "الخطط الدراسية والشؤون الأكاديمية", "الشراكات والهاكاثونات الطلابية"),
                    List.of("Cloud computing and distributed systems", "Research ideas and major graduation projects",
                            "Study plans and academic affairs", "Student partnerships and hackathons")),
            "doctor", new Description(
                    "أستاذ مشارك - منسق مشاريع التخرج", "Associate Professor - Capstone Coordinator",
                    CCIS_AR, CCIS_EN,
                    "مبنى كلية الحاسب - مكتب A-114", "Computing building - Office A-114",
                    List.of("شبكات الحاسب (CS 330)", "أمن المعلومات (CYS 201)",
                            "لجنة تحكيم مشاريع التخرج"),
                    List.of("Computer Networks (CS 330)", "Information Security (CYS 201)",
                            "Graduation project judging committee"))
    );

    static final List<Profile> PROFILES = List.of(
            new Profile("drNoura", "FAC-4102", 4,
                    "أستاذ مساعد - قسم الأمن السيبراني", "Assistant Professor - Cybersecurity Department",
                    "أستاذ مساعد", "Assistant Professor",
                    CCIS_AR, CCIS_EN,
                    "مبنى الطالبات - مكتب F-221", "Female campus building - Office F-221",
                    "#7C3AED",
                    "الأحد والثلاثاء (09:00 ص - 11:00 ص)", "Sun & Tue (09:00 AM - 11:00 AM)",
                    List.of("أمن الشبكات (CYS 301)", "التشفير التطبيقي (CYS 342)",
                            "مسابقات الأمن السيبراني (CTF)", "الإرشاد الأكاديمي"),
                    List.of("Network Security (CYS 301)", "Applied Cryptography (CYS 342)",
                            "Cybersecurity competitions (CTF)", "Academic advising"),
                    List.of(new Window(SUNDAY, "09:00", "11:00", 20),
                            new Window(TUESDAY, "09:00", "11:00", 20))),
            new Profile("drKhalid", "FAC-4101", 5,
                    "أستاذ مشارك - رئيس قسم الهندسة الكهربائية", "Associate Professor - Chair, Electrical Engineering",
                    "رئيس القسم", "Dept Chair",
                    ENG_AR, ENG_EN,
                    "مبنى الهندسة - مكتب E-210", "Engineering building - Office E-210",
                    "#0E7490",
                    "الاثنين والأربعاء (10:00 ص - 12:00 م)", "Mon & Wed (10:00 AM - 12:00 PM)",
                    List.of("أنظمة القوى الكهربائية (EE 361)", "الدوائر الكهربائية (EE 201)",
                            "التدريب التعاوني", "مشاريع التخرج - المسار الكهربائي"),
                    List.of("Power Systems (EE 361)", "Electric Circuits (EE 201)",
                            "Co-op training", "Capstone projects - Electrical track"),
                    List.of(new Window(MONDAY, "10:00", "12:00", 20),
                            new Window(WEDNESDAY, "10:00", "12:00", 20))),
            new Profile("drYasser", "FAC-4103", 6,
                    "أستاذ مساعد - قسم المحاسبة", "Assistant Professor - Accounting Department",
                    "أستاذ مساعد", "Assistant Professor",
                    CBA_AR, CBA_EN,
                    "مبنى إدارة الأعمال - مكتب B-114", "Business building - Office B-114",
                    "#047857",
                    "الأحد والأربعاء (12:00 م - 01:30 م)", "Sun & Wed (12:00 PM - 01:30 PM)",
                    List.of("مبادئ المحاسبة المالية (ACCT 201)", "المراجعة (ACCT 410)",
                            "الاستعداد لاختبار SOCPA", "الإرشاد الأكاديمي"),
                    List.of("Principles of Financial Accounting (ACCT 201)", "Auditing (ACCT 410)",
                            "SOCPA exam preparation", "Academic advising"),
                    List.of(new Window(SUNDAY, "12:00", "13:30", 15),
                            new Window(WEDNESDAY, "12:00", "13:30", 15))),
            new Profile("drHind", "FAC-4104", 7,
                    "أستاذ مشارك - قسم الرياضيات", "Associate Professor - Mathematics Department",
                    "أستاذ مشارك", "Associate Professor",
                    CSH_AR, CSH_EN,
                    "مبنى الطالبات - مكتب F-118", "Female campus building - Office F-118",
                    "#BE185D",
                    "الاثنين والخميس (11:00 ص - 12:30 م)", "Mon & Thu (11:00 AM - 12:30 PM)",
                    List.of("التفاضل والتكامل (MATH 101)", "المعادلات التفاضلية (MATH 203)",
                            "الجبر الخطي (MATH 207)", "مراجعة الاختبارات الفصلية"),
                    List.of("Calculus (MATH 101)", "Differential Equations (MATH 203)",
                            "Linear Algebra (MATH 207)", "Midterm exam reviews"),
                    List.of(new Window(MONDAY, "11:00", "12:30", 15),
                            new Window(THURSDAY, "11:00", "12:30", 15))),
            new Profile("drMajed", "FAC-4105", 8,
                    "أستاذ مساعد - قسم الهندسة الميكانيكية", "Assistant Professor - Mechanical Engineering Department",
                    "أستاذ مساعد", "Assistant Professor",
                    ENG_AR, ENG_EN,
                    "مبنى الهندسة - مكتب M-305", "Engineering building - Office M-305",
                    "#C2410C",
                    "الثلاثاء والخميس (01:00 م - 02:30 م)", "Tue & Thu (01:00 PM - 02:30 PM)",
                    List.of("الديناميكا الحرارية (ME 203)", "ميكانيكا الموائع (ME 311)",
                            "معامل الطاقة", "التدريب الصيفي"),
                    List.of("Thermodynamics (ME 203)", "Fluid Mechanics (ME 311)",
                            "Energy labs", "Summer training"),
                    List.of(new Window(TUESDAY, "13:00", "14:30", 30),
                            new Window(THURSDAY, "13:00", "14:30", 30))),
            new Profile("drAmal", "FAC-4106", 9,
                    "أستاذ مساعد - منسقة برنامج اللغة الإنجليزية", "Assistant Professor - English Program Coordinator",
                    "منسقة البرنامج", "Program Coordinator",
                    CSH_AR, CSH_EN,
                    "مبنى الطالبات - مركز الكتابة F-012", "Female campus building - Writing Center F-012",
                    "#116E63",
                    "الأحد والثلاثاء والخميس (10:00 ص - 11:00 ص)", "Sun, Tue & Thu (10:00 AM - 11:00 AM)",
                    List.of("الكتابة الأكاديمية (ENGL 110)", "مهارات العرض والإلقاء",
                            "الاستعداد لاختبار IELTS", "معادلة مقررات اللغة"),
                    List.of("Academic Writing (ENGL 110)", "Presentation skills",
                            "IELTS preparation", "Language course equivalency"),
                    List.of(new Window(SUNDAY, "10:00", "11:00", 15),
                            new Window(TUESDAY, "10:00", "11:00", 15),
                            new Window(THURSDAY, "10:00", "11:00", 15)))
    );
}
