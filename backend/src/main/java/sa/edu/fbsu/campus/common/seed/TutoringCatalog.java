package sa.edu.fbsu.campus.common.seed;

import java.math.BigDecimal;
import java.util.List;

/**
 * Peer tutoring sessions seeded for the dev/demo environment (P8-06). Courses follow the four
 * colleges' study plans; tutors are the fictional personas seeded by DevSeeder. Female tutors teach
 * in the female campus building, as sessions are run per section.
 *
 * Each session starts on the {@code workday}-th working day (Sunday to Thursday) from today, at
 * {@code time} campus time; {@code seededEnrolled} learners are pre-enrolled from the seeded students.
 */
final class TutoringCatalog {

    record Tutor(String universityNumber, String roleAr, String roleEn, String avatarColor) {
    }

    record Session(String code, Tutor tutor, String courseCode, String nameAr, String nameEn,
                   String lectures, String scope, String category, String durationHours,
                   int workday, String time, String location, int capacity, int seededEnrolled) {
        BigDecimal duration() {
            return new BigDecimal(durationHours);
        }
    }

    private TutoringCatalog() {
    }

    static final Tutor LAMA = new Tutor("STD-202310215",
            "طالبة متميزة · علوم الحاسب · المستوى السابع", "Honor Student · Computer Science · Level 7", "#7C3AED");
    static final Tutor YAZAN = new Tutor("STD-202310702",
            "طالب متميز · هندسة البرمجيات · المستوى الثامن", "Honor Student · Software Engineering · Level 8", "#1D4ED8");
    static final Tutor ABDULAZIZ = new Tutor("STD-202310118",
            "طالب متميز · الأمن السيبراني · المستوى السابع", "Honor Student · Cybersecurity · Level 7", "#0F766E");
    static final Tutor SHAHAD = new Tutor("STD-202210833",
            "طالبة متميزة · الرياضيات · المستوى الثامن", "Honor Student · Mathematics · Level 8", "#BE185D");
    static final Tutor MESHARI = new Tutor("STD-202310529",
            "طالب متميز · الهندسة المدنية · المستوى السابع", "Honor Student · Civil Engineering · Level 7", "#B45309");
    static final Tutor NAWAF = new Tutor("STD-202310211",
            "طالب متميز · الهندسة الكهربائية · المستوى الثامن", "Honor Student · Electrical Engineering · Level 8", "#0E7490");
    static final Tutor TURKI = new Tutor("STD-202210307",
            "طالب متميز · الهندسة الميكانيكية · المستوى التاسع", "Honor Student · Mechanical Engineering · Level 9", "#C2410C");
    static final Tutor REEM = new Tutor("STD-202210342",
            "طالبة متميزة · المحاسبة · المستوى الثامن", "Honor Student · Accounting · Level 8", "#047857");
    static final Tutor HAYA = new Tutor("STD-202210611",
            "طالبة متميزة · المالية · المستوى السابع", "Honor Student · Finance · Level 7", "#9333EA");
    static final Tutor JOUD = new Tutor("STD-202210455",
            "طالبة متميزة · اللغة الإنجليزية والترجمة · المستوى الثامن", "Honor Student · English & Translation · Level 8", "#116E63");

    private static final String CCIS_LAB = "مبنى كلية الحاسب - معمل 2-08";
    private static final String CCIS_HALL = "مبنى كلية الحاسب - قاعة 1-12";
    private static final String ENG_CIRCUITS = "مبنى الهندسة - معمل الدوائر E-118";
    private static final String LIBRARY_ROOM = "المكتبة المركزية - غرفة المذاكرة الجماعية 3";
    private static final String F_LAB = "مبنى الطالبات - معمل الحاسب F-104";
    private static final String F_HALL = "مبنى الطالبات - قاعة F-205";
    private static final String F_BUSINESS = "مبنى الطالبات - قاعة F-310";
    private static final String F_WRITING = "مبنى الطالبات - مركز الكتابة F-012";

    static final List<Session> SESSIONS = List.of(
            new Session("TUT-201", LAMA, "CS 111", "مقدمة في البرمجة بلغة Python", "Introduction to Programming (Python)",
                    "الوحدات 1-4: المتغيرات، الشروط، الحلقات، الدوال",
                    "حل تمارين المعمل الأسبوعية خطوة بخطوة، والتجهيز للاختبار القصير الثاني.",
                    "programming", "1.50", 1, "18:00", F_LAB, 8, 5),
            new Session("TUT-202", YAZAN, "CS 212", "تراكيب البيانات", "Data Structures",
                    "القوائم المترابطة، المكدسات، الطوابير، والأشجار الثنائية",
                    "تتبع الخوارزميات على السبورة وكتابتها بلغة Java مع تحليل التعقيد الزمني.",
                    "programming", "2.00", 1, "20:00", CCIS_LAB, 10, 10),
            new Session("TUT-203", ABDULAZIZ, "CYS 201", "أساسيات الأمن السيبراني", "Cybersecurity Fundamentals",
                    "التشفير المتماثل وغير المتماثل، دوال الهاش، والتوقيع الرقمي",
                    "أمثلة عملية بأداة OpenSSL، ومراجعة أسئلة الاختبارات الفصلية السابقة.",
                    "programming", "1.00", 2, "13:00", CCIS_HALL, 12, 4),
            new Session("TUT-204", SHAHAD, "MATH 101", "حساب التفاضل والتكامل 1", "Calculus I",
                    "النهايات والاتصال وقواعد الاشتقاق",
                    "شرح مبسط للمفاهيم، مع حل نماذج اختبارات الفصل الماضي وتمارين الكتاب المقرر.",
                    "math", "1.50", 0, "16:00", F_HALL, 12, 9),
            new Session("TUT-205", SHAHAD, "MATH 203", "الجبر الخطي", "Linear Algebra",
                    "المصفوفات، المحددات، وحل أنظمة المعادلات الخطية",
                    "طرق الحذف والمعكوس خطوة بخطوة، وتطبيقات على الفضاءات المتجهة.",
                    "math", "1.50", 3, "16:00", F_HALL, 10, 3),
            new Session("TUT-206", MESHARI, "CE 201", "الاستاتيكا الهندسية", "Engineering Statics",
                    "محصلة القوى والعزوم، واتزان الأجسام الجاسئة",
                    "رسم مخططات الجسم الحر وحل مسائل الجمالونات والإطارات من الاختبارات السابقة.",
                    "science", "1.50", 2, "17:00", "مبنى الهندسة - قاعة E-210", 10, 6),
            new Session("TUT-207", NAWAF, "EE 201", "الدوائر الكهربائية 1", "Electric Circuits I",
                    "قانونا كيرشوف، تحليل العقد والحلقات، ومكافئ ثيفينن ونورتن",
                    "حل مسائل الواجبات وتجهيز تقارير المعمل، مع أمثلة محاكاة على Multisim.",
                    "hardware", "2.00", 1, "15:00", ENG_CIRCUITS, 8, 8),
            new Session("TUT-208", NAWAF, "COE 202", "التصميم المنطقي الرقمي", "Digital Logic Design",
                    "خرائط كارنوف، الدوائر التوافقية، والقلابات والعدادات",
                    "تبسيط الدوال المنطقية وتصميم الدوائر وتجربتها على لوحات المعمل.",
                    "hardware", "1.50", 4, "14:00", ENG_CIRCUITS, 8, 2),
            new Session("TUT-209", TURKI, "ME 203", "الديناميكا الحرارية 1", "Thermodynamics I",
                    "القانون الأول، خواص المواد النقية، وجداول البخار",
                    "قراءة جداول البخار بثقة، وحل مسائل الأنظمة المغلقة والمفتوحة.",
                    "science", "1.50", 3, "19:00", "مبنى الهندسة - قاعة E-305", 10, 5),
            new Session("TUT-210", TURKI, "PHYS 101", "الفيزياء العامة 1", "General Physics I",
                    "الحركة في بعدين، قوانين نيوتن، الشغل والطاقة",
                    "مراجعة مركزة قبل الاختبار الفصلي الأول مع حل مسائل الكتاب المختارة.",
                    "science", "1.00", 2, "19:30", LIBRARY_ROOM, 12, 7),
            new Session("TUT-211", REEM, "ACCT 201", "مبادئ المحاسبة المالية", "Principles of Financial Accounting",
                    "المعادلة المحاسبية، قيود اليومية، وإعداد القوائم المالية",
                    "تطبيق الدورة المحاسبية كاملة على حالة عملية من البداية إلى ميزان المراجعة.",
                    "general", "1.50", 1, "12:30", F_BUSINESS, 12, 6),
            new Session("TUT-212", HAYA, "FIN 301", "الإدارة المالية", "Financial Management",
                    "القيمة الزمنية للنقود، تقييم السندات والأسهم، وتكلفة رأس المال",
                    "حل المسائل بالآلة المالية وبرنامج Excel، مع ملخص للقوانين الأساسية.",
                    "general", "1.50", 2, "18:30", F_BUSINESS, 10, 4),
            new Session("TUT-213", JOUD, "ENGL 101", "اللغة الإنجليزية الأكاديمية 1", "Academic English I",
                    "كتابة الفقرة والمقال القصير، ومهارات القراءة السريعة",
                    "تصحيح كتابات المشاركين وتقديم ملاحظات فردية على الأسلوب والقواعد.",
                    "general", "1.00", 1, "11:00", F_WRITING, 8, 3),
            new Session("TUT-214", JOUD, "ENGL 110", "التحضير لاختبار IELTS", "IELTS Preparation (Writing & Speaking)",
                    "مهام الكتابة 1 و2، وأجزاء المحادثة الثلاثة",
                    "تدريب على نماذج حقيقية مع معايير التصحيح الرسمية وجلسة محادثة تجريبية.",
                    "general", "2.00", 4, "17:00", F_WRITING, 8, 6),
            new Session("TUT-215", LAMA, "CS 330", "نظم قواعد البيانات", "Database Systems",
                    "نمذجة الكيانات والعلاقات، التطبيع، واستعلامات SQL المتقدمة",
                    "تصميم قاعدة بيانات لمشروع المقرر وكتابة الاستعلامات المركبة والمشاهدات.",
                    "programming", "1.50", 3, "20:00", F_LAB, 10, 2),
            new Session("TUT-216", YAZAN, "SE 322", "هندسة البرمجيات", "Software Engineering",
                    "مخططات UML، توثيق المتطلبات، وأنماط التصميم",
                    "مراجعة وثيقة متطلبات مشروع المقرر وتحويلها إلى مخططات حالات الاستخدام والفئات.",
                    "programming", "1.00", 5, "13:00", CCIS_HALL, 12, 1),
            new Session("TUT-217", MESHARI, "MATH 207", "المعادلات التفاضلية", "Differential Equations",
                    "المعادلات من الرتبتين الأولى والثانية وتحويلات لابلاس",
                    "تصنيف المعادلة واختيار طريقة الحل المناسبة، مع تمارين متدرجة الصعوبة.",
                    "math", "1.50", 4, "20:00", LIBRARY_ROOM, 10, 4),
            new Session("TUT-218", ABDULAZIZ, "CS 211", "البرمجة الكائنية بلغة Java", "Object-Oriented Programming (Java)",
                    "الوراثة، تعدد الأشكال، الواجهات، ومعالجة الاستثناءات",
                    "بناء مشروع صغير متكامل خلال الجلسة لتثبيت المفاهيم وأسئلة المعمل.",
                    "programming", "1.50", 5, "18:00", CCIS_LAB, 10, 0),
            new Session("TUT-219", HAYA, "STAT 201", "الإحصاء والاحتمالات", "Probability & Statistics",
                    "التوزيعات الاحتمالية، فترات الثقة، واختبار الفرضيات",
                    "اختيار الاختبار الإحصائي المناسب وتفسير النتائج، مع أمثلة على Excel.",
                    "math", "1.50", 6, "17:00", F_HALL, 12, 2),
            new Session("TUT-220", NAWAF, "PHYS 102", "الفيزياء العامة 2", "General Physics II",
                    "المجال الكهربائي، قانون جاوس، الجهد، والدوائر المستمرة",
                    "شرح المفاهيم بالرسم وحل مسائل الاختبارات السابقة خطوة بخطوة.",
                    "science", "1.50", 6, "19:00", LIBRARY_ROOM, 12, 3)
    );

    /** Real start times for the four original sessions (V22 gave them none). */
    record Reschedule(String code, int workday, String time) {
    }

    static final List<Reschedule> ORIGINAL_SESSIONS = List.of(
            new Reschedule("TUT-101", 0, "16:30"),
            new Reschedule("TUT-102", 1, "14:00"),
            new Reschedule("TUT-103", 2, "13:15"),
            new Reschedule("TUT-104", 3, "17:00")
    );

    /** Seeded students that pre-enrolled learners are drawn from (never the session's own tutor). */
    static final List<String> LEARNER_POOL = List.of(
            "20210045", "20220088", "STD-202410101", "STD-202410102", "STD-202410103",
            "STD-202310211", "STD-202310215", "STD-202210307", "STD-202210342", "STD-202310118",
            "STD-202210455", "STD-202310529", "STD-202210611", "STD-202310702", "STD-202210833");
}
