package com.backend;

import com.backend.dto.JobSearchRes;
import com.backend.dto.ResumeAnalysisRes;
import com.backend.service.JobMatchingService;
import com.backend.service.JobSearchService;
import com.backend.service.ResumeParser;
import com.sun.net.httpserver.HttpServer;
import jakarta.servlet.http.Cookie;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.MockMvcPrint;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.PresignedGetObjectRequest;
import tools.jackson.databind.ObjectMapper;

import java.io.ByteArrayOutputStream;
import java.net.InetSocketAddress;
import java.net.URI;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Consumer;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties={"gemini.api.key=test","jsearch.api.key=test","jobs.enabled=true","jobs.max-keywords=1"})
@AutoConfigureMockMvc(print=MockMvcPrint.NONE)
@Transactional
class WorkflowTests {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate db;
    @Autowired jakarta.persistence.EntityManager em;
    @Autowired ResumeParser parser;
    @Autowired ObjectMapper json;
    @MockitoBean S3Client s3;
    @MockitoBean S3Presigner signer;
    private static final AtomicInteger searches = new AtomicInteger(), analyses = new AtomicInteger();
    private static volatile int providerStatus;
    private static volatile String prompt;
    private static volatile boolean malformed;
    private static HttpServer server;
    private static final String RESUME = "/api/auth/resume";
    private static final String JOBS = "/api/jobs/";
    private static final String DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    private static final String JOB = """
        {"job_id":"test001","job_title":"Java Developer","employer_name":"Test",
         "job_required_skills":["Java","PostgreSQL","AWS"],"job_apply_link":"https://example.org/apply",
         "job_description":"Required: Java and PostgreSQL. Docker preferred."}
        """;

    @DynamicPropertySource
    static void providers(DynamicPropertyRegistry registry) throws Exception {
        server=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
        server.createContext("/",exchange -> {
            String body;
            if (exchange.getRequestURI().getPath().equals("/search-v2")) {
                searches.incrementAndGet();
                body="{\"status\":\"OK\",\"data\":{\"jobs\":["+JOB+","+JOB+"]}}";
            } else {
                analyses.incrementAndGet();
                prompt=new String(exchange.getRequestBody().readAllBytes(),java.nio.charset.StandardCharsets.UTF_8);
                body="""
                    {"candidates":[{"content":{"parts":[{"text":"{\\"skills\\":[\\"Java\\",\\"PostgreSQL\\",\\"Invented\\"],\\"designation\\":\\"Java Developer\\",\\"suitableRoles\\":[\\"Java Developer\\"],\\"searchKeywords\\":[\\"Java Developer\\"]}"}]}}]}
                    """;
            }
            if (malformed) body="{\"candidates\":[{\"content\":{\"parts\":[{\"text\":\"{invalid}\"}]}}]}";
            exchange.getResponseHeaders().add("Content-Type","application/json");
            exchange.sendResponseHeaders(providerStatus,body.length());
            exchange.getResponseBody().write(body.getBytes());
            exchange.close();
        });
        server.start();
        String base="http://127.0.0.1:"+server.getAddress().getPort();
        registry.add("gemini.api.url",()->base);
        registry.add("jsearch.api.url",()->base);
    }

    @AfterAll static void close() { if (server!=null) server.stop(0); }

    @BeforeEach
    @SuppressWarnings("unchecked")
    void resetProviders() throws Exception {
        providerStatus=200;
        malformed=false;
        searches.set(0);
        analyses.set(0);
        var signed = mock(PresignedGetObjectRequest.class);
        when(signed.url()).thenReturn(URI.create("https://example.org/file").toURL());
        when(signer.presignGetObject(any(Consumer.class))).thenReturn(signed);
    }

    private Cookie register() throws Exception {
        var res=mvc.perform(post("/api/auth/register").with(csrf()).contentType(APPLICATION_JSON)
                .content("""
                        {"fullName":"Demo Person","email":"%s@example.org","password":"sample-test-only"}
                        """.formatted(UUID.randomUUID()))).andExpect(status().isCreated()).andReturn().getResponse();
        em.flush();
        return Objects.requireNonNull(res.getCookie("token"));
    }

    private MockMultipartFile document(String name) throws Exception {
        try(var doc=new XWPFDocument(); var out=new ByteArrayOutputStream()) {
            for(String line:List.of("Demo Person","demo@example.org","Java Developer","Java PostgreSQL"))
                doc.createParagraph().createRun().setText(line);
            doc.write(out);
            return new MockMultipartFile("resume",name,DOCX,out.toByteArray());
        }
    }

    private String upload(Cookie token) throws Exception {
        return json.readTree(mvc.perform(multipart(RESUME).file(document("profile.docx")).param("consent","true")
                .cookie(token).with(csrf())).andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString()).path("resumeId").asString();
    }

    @Test void authenticationConsentAndValidation() throws Exception {
        mvc.perform(get(RESUME)).andExpect(status().isUnauthorized());
        mvc.perform(get(RESUME).cookie(new Cookie("token","invalid"))).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login")).andExpect(status().isForbidden());
        Cookie token=register();
        mvc.perform(multipart(RESUME).file(document("cv.docx")).cookie(token).with(csrf())
                .param("consent","false")).andExpect(status().isBadRequest());
        mvc.perform(multipart(RESUME).file(document("forged.pdf")).cookie(token).with(csrf())
                .param("consent","true")).andExpect(status().isUnprocessableEntity());
        mvc.perform(multipart(RESUME).file(new MockMultipartFile("resume","fake.pdf","application/pdf","oops".getBytes()))
                .cookie(token).with(csrf()).param("consent","true")).andExpect(status().isUnprocessableEntity());
        assertThrows(org.springframework.web.server.ResponseStatusException.class,()->parser.parse(new byte[3145729],"cv.pdf"));
        verifyNoInteractions(s3);
    }

    @Test void fullWorkflowAndIsolation() throws Exception {
        Cookie user=register(), other=register();
        String version=upload(user);
        assertFalse(prompt.contains("demo@example.org") || prompt.contains("Demo Person"));
        mvc.perform(get(RESUME).cookie(user)).andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("READY")).andExpect(jsonPath("$.analysis.skills.length()").value(2))
                .andExpect(jsonPath("$.analysis.email").value("demo@example.org"));
        mvc.perform(get(RESUME).cookie(other)).andExpect(status().isNotFound());
        assertEquals(1,analyses.get());
        assertEquals(0,searches.get());
        String body=mvc.perform(post(JOBS+"recommended").with(csrf()).cookie(user)).andExpect(status().isOk())
                .andExpect(jsonPath("$.jobs.length()").value(1))
                .andExpect(jsonPath("$.jobs[0].missingSkills[0]").value("aws"))
                .andReturn().getResponse().getContentAsString();
        String id=json.readTree(body).path("jobs").path(0).path("id").asString();
        mvc.perform(post(JOBS+"recommended").with(csrf()).cookie(user)).andExpect(status().isOk());
        mvc.perform(post(JOBS+"refresh").with(csrf()).cookie(user)).andExpect(jsonPath("$.warning").isString());
        assertEquals(1,searches.get());
        String saved=JOBS+"saved/",tracking=JOBS+"applications/";
        for(int i=0;i<2;i++) mvc.perform(put(saved+id).cookie(user).with(csrf())).andExpect(status().isOk());
        mvc.perform(get(JOBS+"saved").cookie(user)).andExpect(jsonPath("$.length()").value(1));
        mvc.perform(get(JOBS+"applications").cookie(user)).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(put(tracking+id).cookie(user).with(csrf())).andExpect(status().isOk());
        mvc.perform(patch(tracking+id).cookie(user).with(csrf()).contentType(APPLICATION_JSON)
                .content("{\"status\":\"UNDER_REVIEW\"}")).andExpect(status().isOk());
        mvc.perform(get(JOBS+id).cookie(other)).andExpect(status().isNotFound());
        mvc.perform(put(saved+id).cookie(other).with(csrf())).andExpect(status().isNotFound());
        mvc.perform(delete(tracking+id).cookie(other).with(csrf())).andExpect(status().isOk());
        mvc.perform(get(JOBS+"applications").cookie(user)).andExpect(jsonPath("$[0].applicationStatus").value("UNDER_REVIEW"));
        mvc.perform(multipart(org.springframework.http.HttpMethod.PUT,RESUME).file(document("updated.docx"))
                .param("consent","true").param("version",version).cookie(user).with(csrf())).andExpect(status().isOk());
        mvc.perform(get(RESUME).cookie(user)).andExpect(jsonPath("$.fileName").value("updated.docx"));
        mvc.perform(get(JOBS+"recommended").cookie(user)).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(get(JOBS+"saved").cookie(user)).andExpect(jsonPath("$[0].matchScore").doesNotExist());
        assertEquals(1,searches.get());
        providerStatus=429;
        mvc.perform(post(JOBS+"recommended").with(csrf()).cookie(user)).andExpect(status().isTooManyRequests());
        mvc.perform(delete(saved+id).cookie(user).with(csrf())).andExpect(status().isOk());
        mvc.perform(delete(tracking+id).cookie(user).with(csrf())).andExpect(status().isOk());
        mvc.perform(get(JOBS+id).cookie(user)).andExpect(status().isNotFound());
    }

    @Test void retryUsesStoredText() throws Exception {
        var token=register();
        providerStatus=503;
        var version=upload(token);
        em.clear();
        mvc.perform(get(RESUME).cookie(token)).andExpect(jsonPath("$.status").value("FAILED"));
        em.clear();
        db.update("update resumes set consent_at=now()-interval '1 minute' where id=?",UUID.fromString(version));
        providerStatus=200;
        mvc.perform(post(RESUME+"/analyze").param("version",version).param("consent","true")
                .cookie(token).with(csrf())).andExpect(status().isOk()).andExpect(jsonPath("$.designation").value("Java Developer"));
        assertEquals(2,analyses.get());
    }

    @Test void malformedAnalysisIsNotSaved() throws Exception {
        var token=register();
        malformed=true;
        upload(token);
        em.clear();
        mvc.perform(get(RESUME).cookie(token)).andExpect(jsonPath("$.status").value("FAILED"))
                .andExpect(jsonPath("$.analysis").doesNotExist());
    }

    @Test void storageFailurePreservesPreviousVersion() throws Exception {
        Cookie token=register();
        String version=upload(token);
        when(s3.putObject(any(software.amazon.awssdk.services.s3.model.PutObjectRequest.class),
                any(software.amazon.awssdk.core.sync.RequestBody.class))).thenThrow(new IllegalStateException());
        mvc.perform(multipart(org.springframework.http.HttpMethod.PUT,RESUME).file(document("failed.docx"))
                .param("consent","true").param("version",version).cookie(token).with(csrf()))
                .andExpect(status().isServiceUnavailable());
        mvc.perform(get(RESUME).cookie(token)).andExpect(jsonPath("$.resumeId").value(version));
        assertEquals(1,analyses.get());
    }

    @Test void scoringAndUrls() {
        var matching = new JobMatchingService();
        var p=new ResumeAnalysisRes();
        p.setSkills(List.of("JavaScript","js","JS","java","irrelevant"));
        var job=new JobSearchRes();
        job.setRequiredSkills(List.of("JS","javascript","AWS"));
        matching.calculateMatch(job,p);
        assertEquals(50.0,job.getMatchScore());
        assertEquals(List.of("aws"),job.getMissingSkills());
        p.setPreferredLocation("Pune");
        job.setCity("Pune");
        matching.calculateMatch(job,p);
        assertTrue(job.getMatchScore()>50);
        job.setDescription("Optional: Docker. Minimum 3 years of experience.");
        p.setExperienceInMonths(18);
        matching.calculateMatch(job,p);
        assertTrue(job.getMatchScore()>=0 && job.getMatchScore()<=100);
        assertEquals(List.of("aws"),job.getMissingSkills());
        assertFalse(JobSearchService.validUrl("javascript:alert(1)"));
        assertFalse(JobSearchService.validUrl("https://127.0.0.1/"));
        assertTrue(JobSearchService.validUrl("https://example.org/role"));
    }
}
