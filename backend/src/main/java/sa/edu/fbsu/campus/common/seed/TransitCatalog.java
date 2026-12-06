package sa.edu.fbsu.campus.common.seed;

import sa.edu.fbsu.campus.transit.domain.ShuttleStatus;

import java.util.List;
import java.util.Map;

/**
 * Campus shuttle network for the dev/demo environment (P8-06): five lines over the campus buildings,
 * with stop names that match the buildings used by rooms, tutoring and office hours. Drivers are
 * fictional. Rows are tagged DEV_SEED, so production never sees them.
 */
final class TransitCatalog {

    record Stop(String code, String nameAr, String nameEn, String descAr, String descEn, int order, int etaMins) {
    }

    record Route(String code, String nameAr, String nameEn, String color, String hoursAr, String hoursEn,
                 int frequencyMins, int order, List<Stop> stops) {
    }

    record Bus(String number, String routeCode, String plateLettersAr, String plateDigits, String model,
               int capacity, int occupied, boolean electric, String driverAr, String driverEn,
               ShuttleStatus status, int currentStopIdx, int nextStopIdx, int etaMins, int batteryPct) {
    }

    private TransitCatalog() {
    }

    /** Clean names for the stops of the three original lines (they mixed English into Arabic names). */
    static final Map<String, Stop> LEGACY_STOPS = Map.of(
            "STOP-EX-01", new Stop("STOP-EX-01", "البوابة الشمالية", "North Gate",
                    "أمام البوابة الرئيسية بجوار مواقف الزوار", "At the main gate, next to visitor parking", 1, 0),
            "STOP-EX-02", new Stop("STOP-EX-02", "مبنى كلية الحاسب", "Computing building",
                    "المدخل الشرقي للمبنى", "East entrance of the building", 2, 4),
            "STOP-EX-03", new Stop("STOP-EX-03", "مبنى كلية الهندسة", "Engineering building",
                    "أمام مبنى الورش والمعامل الهندسية", "Facing the engineering workshops and labs", 3, 8),
            "STOP-GL-01", new Stop("STOP-GL-01", "مبنى كلية إدارة الأعمال", "Business building",
                    "الساحة الخارجية للكلية", "The college's outer courtyard", 1, 0),
            "STOP-GL-02", new Stop("STOP-GL-02", "المكتبة المركزية والقبول والتسجيل", "Central Library & Admissions",
                    "المدخل الرئيسي للمكتبة وصالة الخدمات الطلابية", "Main library entrance and student services hall", 2, 5),
            "STOP-GL-03", new Stop("STOP-GL-03", "مبنى إدارة الجامعة", "University Administration",
                    "بجوار مواقف أعضاء هيئة التدريس قطاع C", "Next to faculty parking, Zone C", 3, 10),
            "STOP-DR-01", new Stop("STOP-DR-01", "السكن الطلابي", "Student Housing",
                    "أمام مبنى السكن رقم 3", "In front of housing block 3", 1, 0),
            "STOP-DR-02", new Stop("STOP-DR-02", "الصالة الرياضية", "Sports Hall",
                    "البوابة الرئيسية للصالة متعددة الأغراض", "Main gate of the multi-purpose hall", 2, 7)
    );

    /** Clean names for the three original lines. */
    static final Map<String, String[]> LEGACY_ROUTE_NAMES = Map.of(
            "ROUTE-EXPRESS", new String[]{"الخط السريع: البوابة الشمالية ↔ الحاسب والهندسة",
                    "Express: North Gate ↔ Computing & Engineering"},
            "ROUTE-GOLDEN", new String[]{"الخط الدائري: الكليات والمكتبة والإدارة",
                    "Campus Loop: colleges, library & administration"},
            "ROUTE-DORMS", new String[]{"خط السكن: السكن الطلابي ↔ الكليات",
                    "Housing line: student housing ↔ colleges"}
    );

    /** The housing line now continues to the colleges, as its name says. */
    static final Stop DORMS_TO_COLLEGES = new Stop("STOP-DR-03", "مبنى العلوم والدراسات الإنسانية",
            "Sciences & Humanities building", "المدخل الغربي للمبنى", "West entrance of the building", 3, 12);

    static final List<Route> ROUTES = List.of(
            new Route("ROUTE-FEMALE", "خط الشطر النسائي: بوابة الطالبات ↔ مبنى الطالبات",
                    "Female campus line: south gate ↔ female campus building", "#8b5cf6",
                    "07:00 ص - 04:00 م", "07:00 AM - 04:00 PM", 10, 4, List.of(
                    new Stop("STOP-FM-01", "البوابة الجنوبية (بوابة الطالبات)", "South Gate (female entrance)",
                            "مظلة الانتظار المكيفة عند البوابة", "Air-conditioned shelter at the gate", 1, 0),
                    new Stop("STOP-FM-02", "مبنى الطالبات", "Female campus building",
                            "المدخل الرئيسي للمبنى", "Main entrance of the building", 2, 4),
                    new Stop("STOP-FM-03", "المكتبة المركزية - مدخل الطالبات", "Central Library - female entrance",
                            "المدخل الجنوبي للمكتبة", "South entrance of the library", 3, 8))),
            new Route("ROUTE-PARK", "خط مواقف الطلاب: قطاع D ↔ الكليات",
                    "Park & Ride: student parking Zone D ↔ colleges", "#3b82f6",
                    "06:45 ص - 04:30 م", "06:45 AM - 04:30 PM", 12, 5, List.of(
                    new Stop("STOP-PK-01", "مواقف الطلاب - قطاع D", "Student parking - Zone D",
                            "عند مظلة الانتظار وسط المواقف", "At the shelter in the middle of the lot", 1, 0),
                    new Stop("STOP-PK-02", "مبنى العلوم والدراسات الإنسانية", "Sciences & Humanities building",
                            "المدخل الغربي للمبنى", "West entrance of the building", 2, 5),
                    new Stop("STOP-PK-03", "مبنى كلية إدارة الأعمال", "Business building",
                            "الساحة الخارجية للكلية", "The college's outer courtyard", 3, 9),
                    new Stop("STOP-PK-04", "مبنى كلية الهندسة", "Engineering building",
                            "أمام مبنى الورش والمعامل الهندسية", "Facing the engineering workshops and labs", 4, 13)))
    );

    /** Plain model names for the three original buses. */
    static final Map<String, String> LEGACY_MODELS = Map.of(
            "FBSU-BUS-01", "BYD K8",
            "FBSU-BUS-02", "Yutong E10",
            "FBSU-BUS-03", "BYD K8"
    );

    static final List<Bus> BUSES = List.of(
            new Bus("FBSU-BUS-04", "ROUTE-EXPRESS", "ع ل ى", "6204", "BYD K8", 28, 21, true,
                    "فهد العطوي", "Fahad Al-Atawi", ShuttleStatus.ARRIVING, 1, 2, 1, 64),
            new Bus("FBSU-BUS-05", "ROUTE-GOLDEN", "هـ ب ص", "1937", "Yutong E10", 32, 9, true,
                    "ماجد الشهري", "Majed Al-Shahri", ShuttleStatus.IN_TRANSIT, 1, 2, 4, 71),
            new Bus("FBSU-BUS-06", "ROUTE-FEMALE", "ن و ر", "5510", "King Long E8", 24, 14, true,
                    "سعود الحويطي", "Saud Al-Huwaiti", ShuttleStatus.BOARDING, 0, 1, 2, 88),
            new Bus("FBSU-BUS-07", "ROUTE-PARK", "د ر ب", "7421", "BYD K8", 28, 26, true,
                    "خالد البلوي", "Khalid Al-Balawi", ShuttleStatus.IN_TRANSIT, 1, 2, 3, 57),
            new Bus("FBSU-BUS-08", "ROUTE-PARK", "ك ر م", "3085", "Higer KLQ6129", 49, 0, false,
                    "عبدالرحمن العمراني", "Abdulrahman Al-Omrani", ShuttleStatus.OUT_OF_SERVICE, 0, 1, 0, 0)
    );
}
