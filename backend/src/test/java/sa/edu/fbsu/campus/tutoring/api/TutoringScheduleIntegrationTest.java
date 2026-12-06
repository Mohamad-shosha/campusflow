package sa.edu.fbsu.campus.tutoring.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import sa.edu.fbsu.campus.common.AbstractPostgresIntegrationTest;
import sa.edu.fbsu.campus.domain.University;
import sa.edu.fbsu.campus.identity.domain.UserType;
import sa.edu.fbsu.campus.identity.dto.RegisterRequest;
import sa.edu.fbsu.campus.infra.UniversityRepository;
import sa.edu.fbsu.campus.tutoring.domain.TutoringSession;
import sa.edu.fbsu.campus.tutoring.dto.BookTutoringRequest;
import sa.edu.fbsu.campus.tutoring.dto.CreateTutoringSessionRequest;
import sa.edu.fbsu.campus.tutoring.infra.TutoringSessionRepository;
import sa.edu.fbsu.campus.wallet.dto.TopUpRequest;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Objects;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Real start times for tutoring sessions (P8-06): labels, expiry from the list, no late booking. */
@AutoConfigureMockMvc
@ActiveProfiles("dev")
class TutoringScheduleIntegrationTest extends AbstractPostgresIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UniversityRepository universityRepository;

    @Autowired
    private TutoringSessionRepository sessionRepository;

    private String registerStudentAndGetToken() throws Exception {
        if (!universityRepository.existsByCode("FBSU")) {
            universityRepository.save(new University("FBSU", "جامعة فهد بن سلطان", "Fahad Bin Sultan University"));
        }
        String suffix = UUID.randomUUID().toString().replaceAll("[^0-9]", "");
        if (suffix.length() < 6) {
            suffix = suffix + "246810";
        }
        suffix = suffix.substring(0, 6);
        RegisterRequest regReq = new RegisterRequest(
                "FBSU",
                "TSC-" + suffix,
                "tsc-" + suffix + "@fbsu.edu.sa",
                "StrongP@ssw0rd!2026",
                "طالب جدولة",
                "Schedule Student",
                UserType.STUDENT,
                "0522" + suffix,
                null,
                null,
                null,
                null
        );
        MvcResult res = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                        .content(Objects.requireNonNull(objectMapper.writeValueAsString(regReq))))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("accessToken").asText();
    }

    private CreateTutoringSessionRequest dated(Instant startsAt, String scheduleText) {
        return new CreateTutoringSessionRequest(
                "STAT 201",
                "الإحصاء والاحتمالات",
                "Probability & Statistics",
                "الفصول 1-3",
                "Distributions and hypothesis testing.",
                "math",
                new BigDecimal("1.50"),
                scheduleText,
                startsAt,
                "المكتبة المركزية - قاعة 2",
                6
        );
    }

    private JsonNode publish(String token, CreateTutoringSessionRequest request) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/v1/tutoring/sessions")
                        .header("Authorization", "Bearer " + token)
                        .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                        .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString());
    }

    @Test
    @DisplayName("a session published with a start time returns it, its end and a derived Arabic label")
    void publishWithStartTime() throws Exception {
        String token = registerStudentAndGetToken();
        Instant start = Instant.now().plus(Duration.ofDays(3)).truncatedTo(ChronoUnit.MINUTES);

        JsonNode body = publish(token, dated(start, null));

        assertThat(Instant.parse(body.get("startsAt").asText())).isEqualTo(start);
        assertThat(Instant.parse(body.get("endsAt").asText())).isEqualTo(start.plus(Duration.ofMinutes(90)));
        assertThat(body.get("scheduleText").asText()).contains("·").matches(".*(ص|م)$");
    }

    @Test
    @DisplayName("a session needs a start time, in the future and at most 60 days ahead")
    void rejectsMissingPastOrFarStartTimes() throws Exception {
        String token = registerStudentAndGetToken();
        for (CreateTutoringSessionRequest bad : new CreateTutoringSessionRequest[]{
                dated(null, null),
                dated(Instant.now().minus(Duration.ofHours(1)), null),
                dated(Instant.now().plus(Duration.ofDays(90)), null)}) {
            mockMvc.perform(post("/api/v1/tutoring/sessions")
                            .header("Authorization", "Bearer " + token)
                            .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                            .content(Objects.requireNonNull(objectMapper.writeValueAsString(bad))))
                    .andExpect(status().isBadRequest());
        }
    }

    @Test
    @DisplayName("an ended session leaves the list, and a started one can no longer be booked")
    void endedSessionsLeaveTheListAndStartedOnesCannotBeBooked() throws Exception {
        String tutorToken = registerStudentAndGetToken();
        String learnerToken = registerStudentAndGetToken();
        mockMvc.perform(post("/api/v1/wallet/top-up")
                        .header("Authorization", "Bearer " + learnerToken)
                        .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                        .content(Objects.requireNonNull(objectMapper.writeValueAsString(
                                new TopUpRequest(new BigDecimal("300.00"), "topup-" + UUID.randomUUID(),
                                        "MADA", "Schedule test top-up")))))
                .andExpect(status().isOk());

        String code = publish(tutorToken, dated(Instant.now().plus(Duration.ofDays(1)), null))
                .get("sessionCode").asText();
        mockMvc.perform(get("/api/v1/tutoring/sessions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.sessionCode == '" + code + "')]").exists());

        // Started 30 minutes ago (90-minute session): still listed, but closed to new bookings.
        TutoringSession session = sessionRepository.findDetailedBySessionCode(code).orElseThrow();
        session.scheduleAt(Instant.now().minus(Duration.ofMinutes(30)), session.getScheduleText());
        sessionRepository.save(session);
        mockMvc.perform(post("/api/v1/tutoring/sessions/" + code + "/book")
                        .header("Authorization", "Bearer " + learnerToken)
                        .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                        .content(Objects.requireNonNull(objectMapper.writeValueAsString(
                                new BookTutoringRequest("idem-" + UUID.randomUUID())))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value(org.hamcrest.Matchers.containsString("already started")));

        // Over: no longer in the public list.
        session = sessionRepository.findDetailedBySessionCode(code).orElseThrow();
        session.scheduleAt(Instant.now().minus(Duration.ofHours(3)), session.getScheduleText());
        sessionRepository.save(session);
        mockMvc.perform(get("/api/v1/tutoring/sessions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.sessionCode == '" + code + "')]").doesNotExist());
    }
}
