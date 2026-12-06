package sa.edu.fbsu.campus.common.seed;

import java.util.List;
import java.util.Map;

/**
 * Study rooms, labs and pods for the dev/demo environment (P8-06), across the campus buildings.
 * Building names share one spelling per building ("<building> - <floor>"), so the rooms page can
 * group and filter by building.
 */
final class RoomsCatalog {

    record Room(String code, String nameAr, String nameEn, String buildingAr, String buildingEn,
                int capacity, String typeAr, String typeEn, List<String> specsAr, List<String> specsEn,
                String requirementAr, String requirementEn, int order) {

        String capacityAr() {
            return capacity == 1 ? "طالب واحد" : capacity == 2 ? "طالبان" : capacity + " طلاب";
        }

        String capacityEn() {
            return capacity == 1 ? "1 student" : capacity + " students";
        }
    }

    /** Corrected copy for the ten rooms seeded before P8-06. */
    record Fix(String nameAr, String buildingAr, String buildingEn, String typeAr) {
    }

    private RoomsCatalog() {
    }

    static final String CCIS_AR = "مبنى كلية الحاسب";
    static final String CCIS_EN = "Computing building";
    static final String ENG_AR = "مبنى كلية الهندسة";
    static final String ENG_EN = "Engineering building";
    static final String CBA_AR = "مبنى كلية إدارة الأعمال";
    static final String CBA_EN = "Business building";
    static final String CSH_AR = "مبنى العلوم والدراسات الإنسانية";
    static final String CSH_EN = "Sciences & Humanities building";
    static final String LIB_AR = "المكتبة المركزية";
    static final String LIB_EN = "Central Library";
    static final String FEM_AR = "مبنى الطالبات";
    static final String FEM_EN = "Female campus building";

    private static String at(String building, String floor) {
        return building + " - " + floor;
    }

    static final Map<String, Fix> LEGACY_FIXES = Map.of(
            "LAB-102", new Fix("معمل الحاسب وتطوير البرمجيات 102",
                    at(CCIS_AR, "الدور الأرضي"), at(CCIS_EN, "Ground floor"), "معمل حاسب"),
            "ROOM-A04", new Fix("قاعة المذاكرة الجماعية A-04",
                    at(ENG_AR, "الدور الأول"), at(ENG_EN, "1st floor"), "قاعة مذاكرة"),
            "LAB-205", new Fix("معمل التصميم المنطقي والدوائر الرقمية 205",
                    at(ENG_AR, "الدور الثاني"), at(ENG_EN, "2nd floor"), "معمل عتاد ودوائر"),
            "ROOM-C12", new Fix("حاضنة مشاريع التخرج C-12",
                    at(CCIS_AR, "الدور الثاني"), at(CCIS_EN, "2nd floor"), "حاضنة مشاريع"),
            "LAB-101", new Fix("معمل الذكاء الاصطناعي وتعلم الآلة 101",
                    at(CCIS_AR, "الدور الأرضي"), at(CCIS_EN, "Ground floor"), "معمل ذكاء اصطناعي"),
            "LAB-103", new Fix("معمل الأمن السيبراني وعمليات الشبكات 103",
                    at(CCIS_AR, "الدور الأول"), at(CCIS_EN, "1st floor"), "معمل أمن سيبراني"),
            "LAB-104", new Fix("معمل النظم المدمجة والروبوتات 104",
                    at(ENG_AR, "الدور الأرضي"), at(ENG_EN, "Ground floor"), "معمل روبوتات وعتاد"),
            "ROOM-B08", new Fix("قاعة السيمنار والنقاش الأكاديمي B-08",
                    at(CBA_AR, "الدور الثاني"), at(CBA_EN, "2nd floor"), "قاعة سيمنار"),
            "POD-D01", new Fix("كابينة التركيز الفردي D-01",
                    at(LIB_AR, "الدور الأول"), at(LIB_EN, "1st floor"), "كابينة تركيز"),
            "POD-D02", new Fix("كابينة المقابلات الافتراضية D-02",
                    at(LIB_AR, "الدور الأول"), at(LIB_EN, "1st floor"), "كابينة مقابلات")
    );

    static final List<Room> ROOMS = List.of(
            new Room("ROOM-C21", "قاعة المذاكرة الجماعية C-21", "Group Study Room C-21",
                    at(CCIS_AR, "الدور الثاني"), at(CCIS_EN, "2nd floor"), 8, "قاعة مذاكرة", "Study Room",
                    List.of("طاولة اجتماعات لثمانية مقاعد مع منافذ كهرباء وUSB-C", "شاشة 65 بوصة بعرض لاسلكي",
                            "سبورة زجاجية بعرض الجدار"),
                    List.of("Eight-seat table with power and USB-C outlets", "65-inch display with wireless casting",
                            "Wall-wide glass whiteboard"),
                    null, null, 11),
            new Room("LAB-106", "معمل قواعد البيانات والحوسبة السحابية 106", "Databases & Cloud Computing Lab 106",
                    at(CCIS_AR, "الدور الأول"), at(CCIS_EN, "1st floor"), 30, "معمل حاسب", "Computer Lab",
                    List.of("30 جهازاً مع Oracle وPostgreSQL وDocker", "حسابات تعليمية على AWS وAzure",
                            "شاشة عرض للمدرّب مع نظام مشاركة الشاشات"),
                    List.of("30 workstations with Oracle, PostgreSQL and Docker", "Education accounts on AWS and Azure",
                            "Instructor display with screen sharing"),
                    null, null, 12),
            new Room("LAB-E118", "معمل الدوائر الكهربائية E-118", "Electric Circuits Lab E-118",
                    at(ENG_AR, "الدور الأول"), at(ENG_EN, "1st floor"), 20, "معمل عتاد ودوائر", "Hardware Lab",
                    List.of("10 محطات قياس مع راسم إشارة ومولّد ترددات", "مزودات قدرة قابلة للبرمجة",
                            "لوحات تجارب ومكونات إلكترونية متكاملة"),
                    List.of("10 benches with oscilloscopes and function generators", "Programmable power supplies",
                            "Breadboards and full component kits"),
                    "يتطلب بطاقة المعمل الهندسي والالتزام بإجراءات السلامة الكهربائية",
                    "Requires an Engineering Lab ID badge and electrical safety compliance", 13),
            new Room("ROOM-E14", "قاعة مراجعة المشاريع E-14", "Project Review Room E-14",
                    at(ENG_AR, "الدور الأرضي"), at(ENG_EN, "Ground floor"), 10, "قاعة نقاش", "Discussion Room",
                    List.of("شاشة 75 بوصة لعرض المخططات الهندسية", "طابعة مخططات A1",
                            "طاولة نقاش لعشرة مقاعد"),
                    List.of("75-inch display for engineering drawings", "A1 plotter",
                            "Ten-seat discussion table"),
                    null, null, 14),
            new Room("LAB-M210", "معمل الديناميكا الحرارية وميكانيكا الموائع M-210", "Thermo-Fluids Lab M-210",
                    at(ENG_AR, "الدور الثاني"), at(ENG_EN, "2nd floor"), 16, "معمل هندسي", "Engineering Lab",
                    List.of("وحدة تبريد وتكييف تعليمية", "قناة جريان مفتوحة لقياس التدفق",
                            "حساسات حرارة وضغط متصلة بنظام تسجيل بيانات"),
                    List.of("Teaching refrigeration and HVAC rig", "Open-channel flow flume",
                            "Temperature and pressure sensors with data logging"),
                    "يتطلب إشراف فني المعمل عند تشغيل الأجهزة",
                    "Lab technician supervision required when running the rigs", 15),
            new Room("LAB-B105", "معمل التداول والأسواق المالية B-105", "Financial Markets Lab B-105",
                    at(CBA_AR, "الدور الأول"), at(CBA_EN, "1st floor"), 20, "معمل مالي", "Finance Lab",
                    List.of("20 محطة بشاشتين مع منصة بيانات الأسواق", "شريط أسعار مباشر لتداول",
                            "برامج النمذجة المالية وExcel المتقدم"),
                    List.of("20 dual-screen stations with a market data terminal", "Live Tadawul price ticker",
                            "Financial modelling software and advanced Excel"),
                    null, null, 16),
            new Room("ROOM-B12", "قاعة دراسة الحالات B-12", "Case Study Room B-12",
                    at(CBA_AR, "الدور الأول"), at(CBA_EN, "1st floor"), 12, "قاعة نقاش", "Discussion Room",
                    List.of("طاولة على شكل حرف U لاثني عشر مقعداً", "نظام مؤتمرات فيديو",
                            "شاشة عرض لاسلكية"),
                    List.of("U-shaped table for twelve", "Video conferencing system",
                            "Wireless presentation display"),
                    null, null, 17),
            new Room("ROOM-L03", "غرفة المذاكرة الجماعية 3", "Group Study Room 3",
                    at(LIB_AR, "الدور الثاني"), at(LIB_EN, "2nd floor"), 6, "قاعة مذاكرة", "Study Room",
                    List.of("طاولة لستة مقاعد مع منافذ كهرباء", "سبورة بيضاء", "شاشة 55 بوصة"),
                    List.of("Six-seat table with power outlets", "Whiteboard", "55-inch display"),
                    "الحديث بصوت منخفض، فالغرفة داخل المكتبة",
                    "Keep voices low: the room is inside the library", 18),
            new Room("ROOM-L04", "غرفة المذاكرة الجماعية 4", "Group Study Room 4",
                    at(LIB_AR, "الدور الثاني"), at(LIB_EN, "2nd floor"), 6, "قاعة مذاكرة", "Study Room",
                    List.of("طاولة لستة مقاعد مع منافذ كهرباء", "سبورة بيضاء", "شاشة 55 بوصة"),
                    List.of("Six-seat table with power outlets", "Whiteboard", "55-inch display"),
                    "الحديث بصوت منخفض، فالغرفة داخل المكتبة",
                    "Keep voices low: the room is inside the library", 19),
            new Room("POD-L11", "كابينة التركيز الفردي L-11", "Solo Focus Pod L-11",
                    at(LIB_AR, "الدور الثالث"), at(LIB_EN, "3rd floor"), 1, "كابينة تركيز", "Quiet Pod",
                    List.of("عزل صوتي", "مكتب قابل لتعديل الارتفاع", "إضاءة مكتبية قابلة للتعتيم"),
                    List.of("Acoustic isolation", "Height-adjustable desk", "Dimmable desk lamp"),
                    null, null, 20),
            new Room("POD-L12", "كابينة التركيز الفردي L-12", "Solo Focus Pod L-12",
                    at(LIB_AR, "الدور الثالث"), at(LIB_EN, "3rd floor"), 1, "كابينة تركيز", "Quiet Pod",
                    List.of("عزل صوتي", "مكتب قابل لتعديل الارتفاع", "إضاءة مكتبية قابلة للتعتيم"),
                    List.of("Acoustic isolation", "Height-adjustable desk", "Dimmable desk lamp"),
                    null, null, 21),
            new Room("LAB-F104", "معمل الحاسب F-104", "Computer Lab F-104",
                    at(FEM_AR, "الدور الأول"), at(FEM_EN, "1st floor"), 28, "معمل حاسب", "Computer Lab",
                    List.of("28 جهازاً مع Python وJava وVS Code", "طابعة ليزر", "شاشة عرض للمدرّبة"),
                    List.of("28 workstations with Python, Java and VS Code", "Laser printer", "Instructor display"),
                    "مخصص لطالبات الشطر النسائي", "Reserved for female campus students", 22),
            new Room("ROOM-F207", "قاعة المذاكرة الجماعية F-207", "Group Study Room F-207",
                    at(FEM_AR, "الدور الثاني"), at(FEM_EN, "2nd floor"), 8, "قاعة مذاكرة", "Study Room",
                    List.of("طاولة لثمانية مقاعد", "شاشة 65 بوصة بعرض لاسلكي", "سبورة زجاجية"),
                    List.of("Eight-seat table", "65-inch display with wireless casting", "Glass whiteboard"),
                    "مخصص لطالبات الشطر النسائي", "Reserved for female campus students", 23),
            new Room("POD-F01", "كابينة التركيز الفردي F-01", "Solo Focus Pod F-01",
                    at(FEM_AR, "الدور الأرضي"), at(FEM_EN, "Ground floor"), 1, "كابينة تركيز", "Quiet Pod",
                    List.of("عزل صوتي", "مكتب ومقعد مريح", "منفذ شحن USB-C"),
                    List.of("Acoustic isolation", "Desk and ergonomic chair", "USB-C charging"),
                    "مخصص لطالبات الشطر النسائي", "Reserved for female campus students", 24),
            new Room("LAB-S110", "معمل الفيزياء العامة S-110", "General Physics Lab S-110",
                    at(CSH_AR, "الدور الأول"), at(CSH_EN, "1st floor"), 24, "معمل علمي", "Science Lab",
                    List.of("تجارب الميكانيكا والبصريات والكهرباء", "حساسات رقمية مع واجهات تسجيل البيانات",
                            "خزائن أدوات لكل طاولة"),
                    List.of("Mechanics, optics and electricity experiments", "Digital sensors with data-logging interfaces",
                            "Tool cabinet at every bench"),
                    "يتطلب ارتداء معطف المختبر واتباع تعليمات السلامة",
                    "Lab coat and safety instructions required", 25),
            new Room("ROOM-S08", "قاعة المحادثة - مركز اللغات S-08", "Conversation Room - Language Center S-08",
                    at(CSH_AR, "الدور الأرضي"), at(CSH_EN, "Ground floor"), 10, "قاعة نقاش", "Discussion Room",
                    List.of("مقاعد مرنة لحلقات النقاش", "سماعات وميكروفونات للتدريب على النطق",
                            "شاشة عرض"),
                    List.of("Flexible seating for discussion circles", "Headsets and microphones for pronunciation practice",
                            "Display screen"),
                    null, null, 26)
    );
}
