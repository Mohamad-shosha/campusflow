package sa.edu.fbsu.campus.common.seed;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import sa.edu.fbsu.campus.domain.AcademicTerm;
import sa.edu.fbsu.campus.domain.Building;
import sa.edu.fbsu.campus.domain.College;
import sa.edu.fbsu.campus.domain.University;
import sa.edu.fbsu.campus.identity.domain.*;
import sa.edu.fbsu.campus.identity.infra.UserRepository;
import sa.edu.fbsu.campus.identity.infra.VehicleRepository;
import sa.edu.fbsu.campus.infra.AcademicTermRepository;
import sa.edu.fbsu.campus.infra.BuildingRepository;
import sa.edu.fbsu.campus.infra.CollegeRepository;
import sa.edu.fbsu.campus.infra.UniversityRepository;

import sa.edu.fbsu.campus.wallet.domain.LedgerEntry;
import sa.edu.fbsu.campus.wallet.domain.TransactionDirection;
import sa.edu.fbsu.campus.wallet.domain.TransactionType;
import sa.edu.fbsu.campus.wallet.domain.Wallet;
import sa.edu.fbsu.campus.wallet.infra.LedgerEntryRepository;
import sa.edu.fbsu.campus.wallet.infra.WalletRepository;
import sa.edu.fbsu.campus.wallet.tuition.domain.TuitionInvoice;
import sa.edu.fbsu.campus.wallet.tuition.infra.TuitionInvoiceRepository;
import sa.edu.fbsu.campus.parking.domain.ParkingZone;
import sa.edu.fbsu.campus.parking.domain.ParkingSpot;
import sa.edu.fbsu.campus.parking.domain.ParkingTariff;
import sa.edu.fbsu.campus.parking.domain.SpotAssignment;
import sa.edu.fbsu.campus.parking.domain.SpotStatus;
import sa.edu.fbsu.campus.parking.domain.SpotType;
import sa.edu.fbsu.campus.parking.infra.ParkingZoneRepository;
import sa.edu.fbsu.campus.parking.infra.ParkingSpotRepository;
import sa.edu.fbsu.campus.parking.infra.ParkingTariffRepository;
import sa.edu.fbsu.campus.parking.infra.SpotAssignmentRepository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Dev/Demo Seed Data Generator for local development and UI testing.
 * Runs strictly when spring.profiles.active contains "dev".
 * Fully idempotent: safe to run multiple times without duplicating entities.
 */
@Component
@Profile("dev")
@ConditionalOnProperty(name = "fbsu.seed.demo-data", havingValue = "true")
@Order(1)
public class DevSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DevSeeder.class);

    private final UniversityRepository universityRepository;
    private final CollegeRepository collegeRepository;
    private final BuildingRepository buildingRepository;
    private final AcademicTermRepository termRepository;
    private final UserRepository userRepository;
    private final VehicleRepository vehicleRepository;
    private final PasswordService passwordService;
    private final WalletRepository walletRepository;
    private final LedgerEntryRepository ledgerEntryRepository;
    private final TuitionInvoiceRepository tuitionInvoiceRepository;
    private final ParkingZoneRepository parkingZoneRepository;
    private final ParkingSpotRepository parkingSpotRepository;
    private final ParkingTariffRepository parkingTariffRepository;
    private final SpotAssignmentRepository spotAssignmentRepository;

    public DevSeeder(
            UniversityRepository universityRepository,
            CollegeRepository collegeRepository,
            BuildingRepository buildingRepository,
            AcademicTermRepository termRepository,
            UserRepository userRepository,
            VehicleRepository vehicleRepository,
            PasswordService passwordService,
            WalletRepository walletRepository,
            LedgerEntryRepository ledgerEntryRepository,
            TuitionInvoiceRepository tuitionInvoiceRepository,
            ParkingZoneRepository parkingZoneRepository,
            ParkingSpotRepository parkingSpotRepository,
            ParkingTariffRepository parkingTariffRepository,
            SpotAssignmentRepository spotAssignmentRepository) {
        this.universityRepository = universityRepository;
        this.collegeRepository = collegeRepository;
        this.buildingRepository = buildingRepository;
        this.termRepository = termRepository;
        this.userRepository = userRepository;
        this.vehicleRepository = vehicleRepository;
        this.passwordService = passwordService;
        this.walletRepository = walletRepository;
        this.ledgerEntryRepository = ledgerEntryRepository;
        this.tuitionInvoiceRepository = tuitionInvoiceRepository;
        this.parkingZoneRepository = parkingZoneRepository;
        this.parkingSpotRepository = parkingSpotRepository;
        this.parkingTariffRepository = parkingTariffRepository;
        this.spotAssignmentRepository = spotAssignmentRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        log.info("--- [DevSeeder] Checking and initializing dev/demo seed dataset for FBSU ---");

        // 1. Ensure primary university tenant exists
        University fbsu = universityRepository.findByCode("FBSU")
                .orElseGet(() -> universityRepository.save(new University(
                        "FBSU",
                        "جامعة فهد بن سلطان",
                        "Fahad Bin Sultan University"
                )));
        UUID uniId = fbsu.getId();

        // 2. Colleges
        College ccis = seedCollege(uniId, "CCIS", "كلية الحاسب ونظم المعلومات", "College of Computing & Information Systems");
        College eng = seedCollege(uniId, "ENG", "كلية الهندسة", "College of Engineering");
        College bus = seedCollege(uniId, "CBA", "كلية إدارة الأعمال", "College of Business Administration");
        College csh = seedCollege(uniId, "CSH", "كلية العلوم والدراسات الإنسانية", "College of Sciences & Humanities");

        // 3. Buildings
        seedBuilding(uniId, "ADM-01", "مبنى الإدارة الرئيسي", "Main Administration Complex", 4);
        seedBuilding(uniId, "CCIS-01", "مبنى كلية الحاسب", "CCIS Academic Building", 3);
        seedBuilding(uniId, "ENG-01", "مبنى كلية الهندسة والمختبرات", "Engineering & Labs Complex", 3);
        seedBuilding(uniId, "LIB-01", "مبنى المكتبة المركزية", "Central Academic Library", 2);

        // 4. Academic Terms
        seedTerm(uniId, "2026-FALL", "الفصل الدراسي الأول 2026/2027", "Fall Semester 2026/2027",
                LocalDate.of(2026, 9, 1), LocalDate.of(2027, 1, 15), true);
        seedTerm(uniId, "2027-SPRING", "الفصل الدراسي الثاني 2026/2027", "Spring Semester 2026/2027",
                LocalDate.of(2027, 2, 1), LocalDate.of(2027, 6, 20), false);

        // 5. Seed Users & Vehicles
        String defaultHashedPass = passwordService.hash("FbsuDev2026!");

        // 5.1 Campus Admin
        seedUser(uniId, "ADM-1001", "admin@fbsu.edu.sa", defaultHashedPass,
                "عبدالله بن فهد النجار", "Abdullah F. Al-Najjar",
                UserType.STAFF, Role.CAMPUS_ADMIN, "0501110001", null, "إدارة تقنية المعلومات", null, null, null);

        // 5.2 Security Officer
        seedUser(uniId, "SEC-2001", "security@fbsu.edu.sa", defaultHashedPass,
                "سالم بن مصلح البلوي", "Salem M. Al-Balawi",
                UserType.STAFF, Role.SECURITY_OFFICER, "0502220002", null, "الأمن والسلامة الجامعية", null, null, null);

        // 5.3 Faculty Members
        seedUser(uniId, "FAC-8821", "r.alnefaie@fbsu.edu.sa", defaultHashedPass,
                "د. رغد بنت فهد النفيعي", "Dr. Raghad F. Al-Nefaie",
                UserType.FACULTY, Role.FACULTY, "0561234567", ccis.getId(), "هندسة البرمجيات والذكاء الاصطناعي",
                "ن م ر", "3301", "Audi A6 2024");

        User drMezher = seedUser(uniId, "FAC-7700", "m.mezher@fbsu.edu.sa", defaultHashedPass,
                "د. محمد مزهر", "Dr. Mohammad Mezher",
                UserType.FACULTY, Role.FACULTY, "0567654321", ccis.getId(), "حوسبة سحابية ونظم موزعة",
                "س ع د", "7700", "BMW 520i 2023");

        User drGhamdi = seedUser(uniId, "FAC-9912", "a.ghamdi@fbsu.edu.sa", defaultHashedPass,
                "د. عبدالله الغامدي", "Dr. Abdullah Al-Ghamdi",
                UserType.FACULTY, Role.FACULTY, "0569876543", ccis.getId(), "شبكات الحاسب وأمن المعلومات",
                "ط ر ق", "9912", "Mercedes E300 2023");

        User drFahad = seedUser(uniId, "FAC-3001", "fahad.atwi@fbsu.edu.sa", defaultHashedPass,
                "د. فهد بن أحمد العطوي", "Dr. Fahad A. Al-Atwi",
                UserType.FACULTY, Role.FACULTY, "0503330003", ccis.getId(), "ذكاء اصطناعي",
                "ط ر ق", "4040", "Lexus RX 2024");

        User drSarah = seedUser(uniId, "FAC-3002", "sarah.balawi@fbsu.edu.sa", defaultHashedPass,
                "د. سارة بنت خالد البلوي", "Dr. Sarah K. Al-Balawi",
                UserType.FACULTY, Role.FACULTY, "0503330004", eng.getId(), "هندسة مدنية",
                "س ع د", "2020", "Genesis G80");

        // 5.4 Students with Vehicles (Prototype Personas & Demo Users)
        seedUser(uniId, "20210045", "eyad.harbi@fbsu.edu.sa", defaultHashedPass,
                "إياد الحربي", "Eyad Al-Harbi",
                UserType.STUDENT, Role.STUDENT, "0501234567", eng.getId(), "هندسة مدنية",
                "ب ط ك", "5021", "Toyota Camry 2022");

        seedUser(uniId, "20220088", "rakan.mutairi@fbsu.edu.sa", defaultHashedPass,
                "راكان المطيري", "Rakan Al-Mutairi",
                UserType.STUDENT, Role.STUDENT, "0559876543", ccis.getId(), "هندسة البرمجيات",
                "د ر ع", "8812", "Hyundai Tucson 2023");

        seedUser(uniId, "STD-202410101", "ahmed.student@fbsu.edu.sa", defaultHashedPass,
                "أحمد بن منصور العطوي", "Ahmed M. Al-Atwi",
                UserType.STUDENT, Role.STUDENT, "0504440001", ccis.getId(), "هندسة البرمجيات",
                "أ ب ح", "1234", "Toyota Camry 2023");

        seedUser(uniId, "STD-202410102", "fatima.student@fbsu.edu.sa", defaultHashedPass,
                "فاطمة بنت ناصر العنزي", "Fatima N. Al-Anazi",
                UserType.STUDENT, Role.STUDENT, "0504440002", ccis.getId(), "علوم الحاسب",
                "ن م ر", "5678", "Hyundai Elantra 2024");

        seedUser(uniId, "STD-202410103", "omar.student@fbsu.edu.sa", defaultHashedPass,
                "عمر بن راشد الشمري", "Omar R. Al-Shammari",
                UserType.STUDENT, Role.STUDENT, "0504440003", bus.getId(), "إدارة الأعمال الدولية",
                "د ر ع", "9090", "Kia K5 2023");

        // 5.5 Campus-services personas (P8-06): peer tutors and office-hour faculty across all four
        // colleges. Names are fictional (PDPL, risk R-09: no real personal data in seeds). No
        // vehicles: parking data is deliberately left as it is.
        seedCampusPersonas(uniId, defaultHashedPass, ccis, eng, bus, csh);

        // 6. Tuition Invoices for Demo Students
        termRepository.findByUniversityIdAndCode(uniId, "2026-FALL").ifPresent(fallTerm -> {
            if (tuitionInvoiceRepository.findByInvoiceNumber("INV-2026-ENG-101").isEmpty()) {
                userRepository.findByUniversityNumber("20210045").ifPresent(eyad -> {
                    tuitionInvoiceRepository.save(new TuitionInvoice(
                            uniId,
                            eyad,
                            fallTerm,
                            "INV-2026-ENG-101",
                            new BigDecimal("650.00"),
                            LocalDate.of(2026, 11, 28)
                    ));
                    tuitionInvoiceRepository.save(new TuitionInvoice(
                            uniId,
                            eyad,
                            fallTerm,
                            "INV-2026-ENG-102",
                            new BigDecimal("1850.00"),
                            LocalDate.of(2026, 12, 25)
                    ));
                });
            }

            if (tuitionInvoiceRepository.findByInvoiceNumber("INV-2026-CCIS-101").isEmpty()) {
                userRepository.findByUniversityNumber("20220088").ifPresent(rakan -> {
                    tuitionInvoiceRepository.save(new TuitionInvoice(
                            uniId,
                            rakan,
                            fallTerm,
                            "INV-2026-CCIS-101",
                            new BigDecimal("500.00"),
                            LocalDate.of(2026, 11, 30)
                    ));
                });
            }

            if (tuitionInvoiceRepository.findByInvoiceNumber("INV-2026-CCIS-001").isEmpty()) {
                userRepository.findByUniversityNumber("STD-202410101").ifPresent(student -> {
                    tuitionInvoiceRepository.save(new TuitionInvoice(
                            uniId,
                            student,
                            fallTerm,
                            "INV-2026-CCIS-001",
                            new BigDecimal("450.00"),
                            LocalDate.of(2026, 11, 30)
                    ));
                    tuitionInvoiceRepository.save(new TuitionInvoice(
                            uniId,
                            student,
                            fallTerm,
                            "INV-2026-CCIS-002",
                            new BigDecimal("1500.00"),
                            LocalDate.of(2026, 12, 31)
                    ));
                });
            }
        });

        // 7. Seed Parking Zones
        ParkingZone zoneA = seedParkingZone(uniId, "A", "الحاسب والهندسة", "Computing & Engineering", eng.getId(), 10);
        ParkingZone zoneB = seedParkingZone(uniId, "B", "إدارة الأعمال والطب", "Business & Medicine", bus.getId(), 8);
        ParkingZone zoneC = seedParkingZone(uniId, "C", "كادر التدريس (دكاترة)", "Faculty Members", ccis.getId(), 6);
        ParkingZone zoneD = seedParkingZone(uniId, "D", "شحن كهربائي وذوي الهمم", "EV & Accessible", null, 11);
        ParkingZone zoneE = seedParkingZone(uniId, "E", "البوابة الرئيسية والمبنى المركزي", "Central Gate & Administration", null, 5);

        // 8. Seed Parking Tariffs
        seedTariff(uniId, UserType.STUDENT, new BigDecimal("5.75"), new BigDecimal("25.00"), new BigDecimal("5.75"));
        seedTariff(uniId, UserType.FACULTY, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO);
        seedTariff(uniId, UserType.STAFF, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO);

        // 9. Seed 40 Complete Campus Parking Bays (Idempotent per-bay)
        // Zone A (Bays 1 - 10)
        seedSpotIfMissing(uniId, zoneA, 1, SpotType.STANDARD, SpotStatus.OCCUPIED, 30, true, "إياد الحربي", "Eyad Al-Harbi", "تويوتا كامري", "ب ط ك", "1234", "بريك بعد 15 د");
        seedSpotIfMissing(uniId, zoneA, 2, SpotType.STANDARD, SpotStatus.AVAILABLE, 35, false, null, null, null, null, null, null);
        seedSpotIfMissing(uniId, zoneA, 3, SpotType.STANDARD, SpotStatus.AVAILABLE, 40, false, null, null, null, null, null, null);
        seedSpotIfMissing(uniId, zoneA, 4, SpotType.STANDARD, SpotStatus.OCCUPIED, 45, false, "سعود الشهري", "Saud Al-Shehri", "شيفروليه كابرس", "ع س ر", "4040", "1 س 45 د");
        seedSpotIfMissing(uniId, zoneA, 5, SpotType.STANDARD, SpotStatus.AVAILABLE, 50, false, null, null, null, null, null, null);
        seedSpotIfMissing(uniId, zoneA, 6, SpotType.STANDARD, SpotStatus.OCCUPIED, 55, false, "فيصل العطوي", "Faisal Al-Atwi", "لكزس ES", "ط ب ك", "2030", "2 س 10 د");
        seedSpotIfMissing(uniId, zoneA, 7, SpotType.STANDARD, SpotStatus.AVAILABLE, 60, false, null, null, null, null, null, null);
        seedSpotIfMissing(uniId, zoneA, 8, SpotType.STANDARD, SpotStatus.FLEX_SHARE, 65, true, "محمد الحويطي (في بريك)", "Mohammad Al-Hwaiti (Break)", "نيسان التيما", "ر ح ل", "7711", "متاح للتبادل: 2 س 15 د");
        seedSpotIfMissing(uniId, zoneA, 9, SpotType.STANDARD, SpotStatus.AVAILABLE, 70, false, null, null, null, null, null, null);
        seedSpotIfMissing(uniId, zoneA, 10, SpotType.STANDARD, SpotStatus.OCCUPIED, 75, false, "عمر البلوي", "Omar Al-Balawi", "فورد تورس", "د ر ع", "9090", "45 د");

        // Zone B (Bays 11 - 18)
        seedSpotIfMissing(uniId, zoneB, 11, SpotType.STANDARD, SpotStatus.AVAILABLE, 40, false, null, null, null, null, null, null);
        seedSpotIfMissing(uniId, zoneB, 12, SpotType.STANDARD, SpotStatus.OCCUPIED, 45, false, "خالد العنزي", "Khalid Al-Anazi", "هوندا أكورد", "ن ج م", "3321", "3 س");
        seedSpotIfMissing(uniId, zoneB, 13, SpotType.STANDARD, SpotStatus.AVAILABLE, 50, false, null, null, null, null, null, null);
        seedSpotIfMissing(uniId, zoneB, 14, SpotType.STANDARD, SpotStatus.FLEX_SHARE, 55, true, "سلطان القحطاني (بريك)", "Sultan Al-Qahtani (Break)", "تويوتا أفالون", "ق ح ط", "5050", "متاح للتبادل: 1 س 50 د");
        seedSpotIfMissing(uniId, zoneB, 15, SpotType.STANDARD, SpotStatus.AVAILABLE, 60, false, null, null, null, null, null, null);
        seedSpotIfMissing(uniId, zoneB, 16, SpotType.STANDARD, SpotStatus.OCCUPIED, 65, false, "ماجد الرشيدي", "Majid Al-Rashidi", "كيا K5", "س هـ م", "1400", "1 س 15 د");
        seedSpotIfMissing(uniId, zoneB, 17, SpotType.STANDARD, SpotStatus.AVAILABLE, 70, false, null, null, null, null, null, null);
        seedSpotIfMissing(uniId, zoneB, 18, SpotType.STANDARD, SpotStatus.AVAILABLE, 75, false, null, null, null, null, null, null);

        // Zone C: Faculty Dedicated (Bays 19 - 24)
        seedSpotIfMissing(uniId, zoneC, 19, SpotType.FACULTY, SpotStatus.FACULTY_ASSIGNED, 15, false, "د. عبدالله الغامدي", "Dr. Abdullah Al-Ghamdi", "جينيسيس G80", "أ ح م", "5501", "محجوز يوم كامل");
        seedSpotIfMissing(uniId, zoneC, 20, SpotType.FACULTY, SpotStatus.FACULTY_ASSIGNED, 20, false, "د. سمير كمال", "Dr. Samir Kamal", "مرسيدس E300", "س م ر", "2020", "محاضرة حتى 02:00 م");
        seedSpotIfMissing(uniId, zoneC, 21, SpotType.FACULTY, SpotStatus.AVAILABLE, 25, false, null, null, null, null, null, null);
        seedSpotIfMissing(uniId, zoneC, 22, SpotType.FACULTY, SpotStatus.FACULTY_ASSIGNED, 20, false, "د. ريم العمراني", "Dr. Reem Al-Amrani", "بي إم دبليو X5", "ر ي م", "7070", "معمل حتى 01:00 م");
        seedSpotIfMissing(uniId, zoneC, 23, SpotType.FACULTY, SpotStatus.AVAILABLE, 25, false, null, null, null, null, null, null);
        seedSpotIfMissing(uniId, zoneC, 24, SpotType.FACULTY, SpotStatus.FACULTY_ASSIGNED, 25, false, "د. طارق السعيد", "Dr. Tariq Al-Saeed", "أودي A6", "ط ر ق", "1111", "اجتماع مجلس الكلية");

        // Zone D: EV Charging & Accessible (Bays 25 - 35)
        seedSpotIfMissing(uniId, zoneD, 25, SpotType.EV_CHARGING, SpotStatus.AVAILABLE, 50, false, null, null, null, null, null, null);
        seedSpotIfMissing(uniId, zoneD, 26, SpotType.EV_CHARGING, SpotStatus.OCCUPIED, 55, false, "لوسيد آير (طالب ماجستير)", "Lucid Air (Master Student)", "Lucid Air Pure", "ل و س", "2024", "شحن 84% - متبقي 20 د");
        seedSpotIfMissing(uniId, zoneD, 27, SpotType.EV_CHARGING, SpotStatus.AVAILABLE, 60, false, null, null, null, null, null, null);
        seedSpotIfMissing(uniId, zoneD, 28, SpotType.ACCESSIBLE, SpotStatus.AVAILABLE, 10, false, null, null, null, null, null, null);
        seedSpotIfMissing(uniId, zoneD, 29, SpotType.ACCESSIBLE, SpotStatus.OCCUPIED, 10, false, "طالب ذوي همم", "Special Needs Student", "تويوتا برادو", "أ م ل", "1010", "محاضرة حتى 12:00 ظ");
        seedSpotIfMissing(uniId, zoneD, 30, SpotType.EV_CHARGING, SpotStatus.AVAILABLE, 65, false, null, null, null, null, null, null);
        seedSpotIfMissing(uniId, zoneD, 31, SpotType.EV_CHARGING, SpotStatus.OCCUPIED, 70, false, "سلطان القحطاني", "Sultan Al-Qahtani", "Tesla Model Y", "س ل ط", "3333", "شحن 92% - متبقي 12 د");
        seedSpotIfMissing(uniId, zoneD, 32, SpotType.EV_CHARGING, SpotStatus.AVAILABLE, 75, false, null, null, null, null, null, null);
        seedSpotIfMissing(uniId, zoneD, 33, SpotType.EV_CHARGING, SpotStatus.OCCUPIED, 80, false, "د. خالد الحربي", "Dr. Khalid Al-Harbi", "Porsche Taycan 4S", "ب و ر", "9110", "شحن 65% - متبقي 35 د");
        seedSpotIfMissing(uniId, zoneD, 34, SpotType.EV_CHARGING, SpotStatus.AVAILABLE, 85, false, null, null, null, null, null, null);
        seedSpotIfMissing(uniId, zoneD, 35, SpotType.EV_CHARGING, SpotStatus.AVAILABLE, 90, false, null, null, null, null, null, null);

        // Zone E: Main Gate & Central Administration Accessible Bays (36 - 40)
        seedSpotIfMissing(uniId, zoneE, 36, SpotType.ACCESSIBLE, SpotStatus.AVAILABLE, 5, false, null, null, null, null, null, null);
        seedSpotIfMissing(uniId, zoneE, 37, SpotType.ACCESSIBLE, SpotStatus.OCCUPIED, 5, false, "أحمد الغامدي (طالب دراسات)", "Ahmed Al-Ghamdi (Graduate)", "تويوتا لاندكروزر", "أ ح م", "2020", "محاضرة حتى 01:30 م");
        seedSpotIfMissing(uniId, zoneE, 38, SpotType.STANDARD, SpotStatus.AVAILABLE, 15, false, null, null, null, null, null, null);
        seedSpotIfMissing(uniId, zoneE, 39, SpotType.STANDARD, SpotStatus.OCCUPIED, 20, false, "عبدالرحمن الشهري", "Abdulrahman Al-Shehri", "نيسان باترول", "ن س ن", "5555", "اجتماع عمادة القبول");
        seedSpotIfMissing(uniId, zoneE, 40, SpotType.STANDARD, SpotStatus.AVAILABLE, 25, false, null, null, null, null, null, null);

        // 10. Seed Dedicated Faculty Spot Assignments (Zone C)
        seedFacultyAssignment(uniId, drGhamdi, 19);
        seedFacultyAssignment(uniId, drMezher, 20);
        seedFacultyAssignment(uniId, drFahad, 22);
        seedFacultyAssignment(uniId, drSarah, 24);

        log.info("--- [DevSeeder] Completed FBSU dev/demo seeding successfully ---");
    }

    private void seedFacultyAssignment(UUID universityId, User faculty, int bayNumber) {
        if (spotAssignmentRepository.findByUserIdAndActiveTrue(faculty.getId()).isEmpty()) {
            parkingSpotRepository.findByUniversityIdAndBayNumber(universityId, bayNumber).ifPresent(spot -> {
                if (spotAssignmentRepository.findBySpotIdAndActiveTrue(spot.getId()).isEmpty()) {
                    spotAssignmentRepository.save(new SpotAssignment(
                            universityId,
                            spot.getId(),
                            faculty.getId(),
                            "FACULTY_DEDICATED",
                            LocalDate.of(2026, 9, 1),
                            LocalDate.of(2027, 6, 30)
                    ));
                }
            });
        }
    }

    private College seedCollege(UUID universityId, String code, String nameAr, String nameEn) {
        return collegeRepository.findByUniversityIdAndCode(universityId, code)
                .orElseGet(() -> collegeRepository.save(new College(universityId, code, nameAr, nameEn)));
    }

    private Building seedBuilding(UUID universityId, String code, String nameAr, String nameEn, int floors) {
        return buildingRepository.findByUniversityIdAndCode(universityId, code)
                .orElseGet(() -> buildingRepository.save(new Building(universityId, code, nameAr, nameEn, floors)));
    }

    private void seedTerm(UUID universityId, String code, String nameAr, String nameEn,
                          LocalDate start, LocalDate end, boolean isCurrent) {
        if (!termRepository.existsByUniversityIdAndCode(universityId, code)) {
            AcademicTerm term = new AcademicTerm(universityId, code, nameAr, nameEn, start, end, isCurrent);
            termRepository.save(term);
        }
    }

    private void seedCampusPersonas(UUID uniId, String hash, College ccis, College eng, College cba, College csh) {
        // Peer tutors (students).
        seedUser(uniId, "STD-202310211", "nawaf.huwaiti@fbsu.edu.sa", hash, "نواف بن سعد الحويطي", "Nawaf S. Al-Huwaiti",
                UserType.STUDENT, Role.STUDENT, "0505510211", eng.getId(), "الهندسة الكهربائية", null, null, null);
        seedUser(uniId, "STD-202310215", "lama.shahri@fbsu.edu.sa", hash, "لمى بنت عبدالرحمن الشهري", "Lama A. Al-Shahri",
                UserType.STUDENT, Role.STUDENT, "0505510215", ccis.getId(), "علوم الحاسب", null, null, null);
        seedUser(uniId, "STD-202210307", "turki.anazi@fbsu.edu.sa", hash, "تركي بن ماجد العنزي", "Turki M. Al-Anazi",
                UserType.STUDENT, Role.STUDENT, "0505510307", eng.getId(), "الهندسة الميكانيكية", null, null, null);
        seedUser(uniId, "STD-202210342", "reem.qahtani@fbsu.edu.sa", hash, "ريم بنت فيصل القحطاني", "Reem F. Al-Qahtani",
                UserType.STUDENT, Role.STUDENT, "0505510342", cba.getId(), "المحاسبة", null, null, null);
        seedUser(uniId, "STD-202310118", "abdulaziz.balawi@fbsu.edu.sa", hash, "عبدالعزيز بن خالد البلوي", "Abdulaziz K. Al-Balawi",
                UserType.STUDENT, Role.STUDENT, "0505510118", ccis.getId(), "الأمن السيبراني", null, null, null);
        seedUser(uniId, "STD-202210455", "joud.atawi@fbsu.edu.sa", hash, "جود بنت سلطان العطوي", "Joud S. Al-Atawi",
                UserType.STUDENT, Role.STUDENT, "0505510455", csh.getId(), "اللغة الإنجليزية والترجمة", null, null, null);
        seedUser(uniId, "STD-202310529", "meshari.subaie@fbsu.edu.sa", hash, "مشاري بن نايف السبيعي", "Meshari N. Al-Subaie",
                UserType.STUDENT, Role.STUDENT, "0505510529", eng.getId(), "الهندسة المدنية", null, null, null);
        seedUser(uniId, "STD-202210611", "haya.zahrani@fbsu.edu.sa", hash, "هيا بنت محمد الزهراني", "Haya M. Al-Zahrani",
                UserType.STUDENT, Role.STUDENT, "0505510611", cba.getId(), "المالية", null, null, null);
        seedUser(uniId, "STD-202310702", "yazan.juhani@fbsu.edu.sa", hash, "يزن بن وليد الجهني", "Yazan W. Al-Juhani",
                UserType.STUDENT, Role.STUDENT, "0505510702", ccis.getId(), "هندسة البرمجيات", null, null, null);
        seedUser(uniId, "STD-202210833", "shahad.malki@fbsu.edu.sa", hash, "شهد بنت عادل المالكي", "Shahad A. Al-Malki",
                UserType.STUDENT, Role.STUDENT, "0505510833", csh.getId(), "الرياضيات", null, null, null);

        // Office-hour faculty.
        seedUser(uniId, "FAC-4101", "k.omari@fbsu.edu.sa", hash, "د. خالد بن سليمان العمري", "Dr. Khalid S. Al-Omari",
                UserType.FACULTY, Role.FACULTY, "0503440101", eng.getId(), "الهندسة الكهربائية - أنظمة القوى", null, null, null);
        seedUser(uniId, "FAC-4102", "n.shammari@fbsu.edu.sa", hash, "د. نورة بنت عبدالله الشمري", "Dr. Noura A. Al-Shammari",
                UserType.FACULTY, Role.FACULTY, "0503440102", ccis.getId(), "الأمن السيبراني والتشفير", null, null, null);
        seedUser(uniId, "FAC-4103", "y.rashidi@fbsu.edu.sa", hash, "د. ياسر بن حمد الرشيدي", "Dr. Yasser H. Al-Rashidi",
                UserType.FACULTY, Role.FACULTY, "0503440103", cba.getId(), "المحاسبة والمراجعة", null, null, null);
        seedUser(uniId, "FAC-4104", "h.anazi@fbsu.edu.sa", hash, "د. هند بنت مطلق العنزي", "Dr. Hind M. Al-Anazi",
                UserType.FACULTY, Role.FACULTY, "0503440104", csh.getId(), "الرياضيات التطبيقية", null, null, null);
        seedUser(uniId, "FAC-4105", "m.sulami@fbsu.edu.sa", hash, "د. ماجد بن عيد السلمي", "Dr. Majed E. Al-Sulami",
                UserType.FACULTY, Role.FACULTY, "0503440105", eng.getId(), "الهندسة الميكانيكية - الديناميكا الحرارية", null, null, null);
        seedUser(uniId, "FAC-4106", "a.dosari@fbsu.edu.sa", hash, "د. أمل بنت حسن الدوسري", "Dr. Amal H. Al-Dosari",
                UserType.FACULTY, Role.FACULTY, "0503440106", csh.getId(), "اللسانيات التطبيقية", null, null, null);
    }

    private User seedUser(
            UUID universityId, String uniNumber, String email, String passwordHash,
            String nameAr, String nameEn, UserType type, Role role,
            String phone, UUID collegeId, String specialty,
            String plateLettersAr, String plateDigits, String vehicleModel) {

        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User u = new User(universityId, uniNumber, email, passwordHash, nameAr, nameEn, type);
            u.setPhone(phone);
            u.setCollegeId(collegeId);
            u.setSpecialty(specialty);
            u.addRole(role);
            return userRepository.save(u);
        });

        if (plateLettersAr != null && plateDigits != null) {
            SaudiPlate plate = SaudiPlate.of(plateLettersAr, plateDigits);
            if (!vehicleRepository.existsByUniversityIdAndPlateLettersArAndPlateDigits(
                    universityId, plate.getLettersAr(), plate.getDigits())) {
                Vehicle v = new Vehicle(universityId, user.getId(), plate, vehicleModel, "Silver");
                v.setPrimary(true);
                vehicleRepository.save(v);
            }
        }

        // Seed initial wallet and ledger entry if not exists
        if (!walletRepository.existsByUserId(user.getId())) {
            BigDecimal seedBalance = switch (type) {
                case STUDENT -> new BigDecimal("720.00");
                case FACULTY -> new BigDecimal("1500.00");
                case STAFF -> new BigDecimal("2500.00");
            };
            Wallet w = walletRepository.save(new Wallet(universityId, user, seedBalance, "SAR"));
            ledgerEntryRepository.save(new LedgerEntry(
                    w,
                    TransactionType.TOP_UP,
                    TransactionDirection.CREDIT,
                    seedBalance,
                    seedBalance,
                    "seed-init-" + user.getUniversityNumber(),
                    "FBSU_SEED",
                    "Initial institutional seed balance allocation"
            ));
        }

        return user;
    }

    private ParkingZone seedParkingZone(UUID universityId, String code, String nameAr, String nameEn, UUID collegeId, int totalSpots) {
        return parkingZoneRepository.findByUniversityIdAndCode(universityId, code)
                .orElseGet(() -> parkingZoneRepository.save(new ParkingZone(universityId, code, nameAr, nameEn, collegeId, totalSpots)));
    }

    private void seedTariff(UUID universityId, UserType userType, BigDecimal hourly, BigDecimal dailyCap, BigDecimal cashback) {
        if (!parkingTariffRepository.existsByUniversityIdAndUserType(universityId, userType)) {
            parkingTariffRepository.save(new ParkingTariff(universityId, userType, hourly, dailyCap, cashback));
        }
    }

    private void seedSpotIfMissing(
            UUID universityId,
            ParkingZone zone,
            int bayNumber,
            SpotType type,
            SpotStatus status,
            int distance,
            boolean isFlex,
            String occupantAr,
            String occupantEn,
            String car,
            String plateLetters,
            String plateDigits,
            String timeLeft) {
        seedSpot(universityId, zone, bayNumber, type, status, distance, isFlex, occupantAr, occupantEn, car, plateLetters, plateDigits, timeLeft);
    }

    /** English for the demo bay status lines seeded above (bays carry both languages). */
    private static final java.util.Map<String, String> DEMO_TIME_LEFT_EN = java.util.Map.ofEntries(
            java.util.Map.entry("45 د", "45m"),
            java.util.Map.entry("3 س", "3h"),
            java.util.Map.entry("1 س 15 د", "1h 15m"),
            java.util.Map.entry("1 س 45 د", "1h 45m"),
            java.util.Map.entry("2 س 10 د", "2h 10m"),
            java.util.Map.entry("بريك بعد 15 د", "Break in 15m"),
            java.util.Map.entry("متاح للتبادل: 1 س 50 د", "Flex available: 1h 50m"),
            java.util.Map.entry("متاح للتبادل: 2 س 15 د", "Flex available: 2h 15m"),
            java.util.Map.entry("شحن 65% - متبقي 35 د", "Charging 65% - 35m left"),
            java.util.Map.entry("شحن 84% - متبقي 20 د", "Charging 84% - 20m left"),
            java.util.Map.entry("شحن 92% - متبقي 12 د", "Charging 92% - 12m left"),
            java.util.Map.entry("محاضرة حتى 12:00 ظ", "Lecture until 12:00 PM"),
            java.util.Map.entry("محاضرة حتى 01:30 م", "Lecture until 01:30 PM"),
            java.util.Map.entry("محاضرة حتى 02:00 م", "Lecture until 02:00 PM"),
            java.util.Map.entry("معمل حتى 01:00 م", "Lab until 01:00 PM"),
            java.util.Map.entry("محجوز يوم كامل", "Reserved all day"),
            java.util.Map.entry("اجتماع مجلس الكلية", "College council meeting"),
            java.util.Map.entry("اجتماع عمادة القبول", "Admissions deanship meeting")
    );

    private void seedSpot(
            UUID universityId,
            ParkingZone zone,
            int bayNumber,
            SpotType type,
            SpotStatus status,
            int distance,
            boolean isFlex,
            String occupantAr,
            String occupantEn,
            String car,
            String plateLetters,
            String plateDigits,
            String timeLeft) {
        var existing = parkingSpotRepository.findByUniversityIdAndBayNumber(universityId, bayNumber);
        if (existing.isPresent()) {
            // Never overwrite a live bay with demo data on restart (that used to put demo occupants
            // back on bays that had since been booked, claimed or freed). Only add the English
            // status line to untouched demo bays seeded before it existed.
            ParkingSpot s = existing.get();
            if (timeLeft != null && timeLeft.equals(s.getTimeLeftText()) && s.getTimeLeftTextEn() == null) {
                s.setTimeLeft(timeLeft, DEMO_TIME_LEFT_EN.getOrDefault(timeLeft, timeLeft));
                parkingSpotRepository.save(s);
            }
            return;
        }
        ParkingSpot s = new ParkingSpot(universityId, zone, bayNumber, type, status, distance, isFlex);
        if (occupantAr != null) s.setOccupantNameAr(occupantAr);
        if (occupantEn != null) s.setOccupantNameEn(occupantEn);
        if (car != null) s.setVehicleModel(car);
        if (plateLetters != null) s.setPlateLettersAr(plateLetters);
        if (plateDigits != null) s.setPlateDigits(plateDigits);
        if (timeLeft != null) s.setTimeLeft(timeLeft, DEMO_TIME_LEFT_EN.getOrDefault(timeLeft, timeLeft));
        if (isFlex) s.setFlexEligible(true);
        parkingSpotRepository.save(s);
    }
}
