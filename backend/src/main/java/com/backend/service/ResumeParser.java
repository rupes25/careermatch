package com.backend.service;

import jakarta.annotation.PreDestroy;
import org.apache.tika.Tika;
import org.apache.tika.metadata.Metadata;
import org.apache.tika.parser.ParseContext;
import org.apache.tika.parser.AutoDetectParser;
import org.apache.tika.extractor.EmbeddedDocumentExtractor;
import org.apache.tika.sax.BodyContentHandler;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.ByteArrayInputStream;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.*;

@Service
public class ResumeParser {
    private static final Map<String,String> TYPES = Map.of(
            "pdf","application/pdf", "doc","application/msword",
            "docx","application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    private final ExecutorService pool = new ThreadPoolExecutor(2, 2, 0L, TimeUnit.SECONDS,
            new ArrayBlockingQueue<>(2), Thread.ofPlatform().daemon().factory());
    private final AutoDetectParser parser = new AutoDetectParser();

    public record Document(String type, String text) {}

    public Document parse(byte[] bytes, String name) {
        if (bytes.length == 0 || bytes.length > 3 * 1024 * 1024 || name == null || name.length() > 200
                || name.matches("(?s).*[/\\\\\\p{Cntrl}].*") || !name.contains("."))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Select a PDF, DOC or DOCX up to 3 MB.");
        Future<Document> task;
        try {
            task = pool.submit(() -> read(bytes, name));
        } catch (RejectedExecutionException busy) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Parser busy. Please retry shortly.");
        }
        try {
            return task.get(12, TimeUnit.SECONDS);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Processing interrupted.");
        } catch (ExecutionException | TimeoutException ex) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,
                    "Use a readable, unencrypted PDF, DOC or DOCX with selectable text and the correct extension.");
        } finally {
            task.cancel(true);
        }
    }

    private Document read(byte[] bytes, String name) throws Exception {
        String expected = TYPES.get(name.substring(name.lastIndexOf('.')+1).toLowerCase(Locale.ROOT));
        try (var input = org.apache.tika.io.TikaInputStream.get(bytes)) {
            if (expected == null || !expected.equals(new Tika().detect(input))) throw new IllegalArgumentException();
        }
        ParseContext context = new ParseContext();
        context.set(EmbeddedDocumentExtractor.class, new EmbeddedDocumentExtractor() {
            public boolean shouldParseEmbedded(Metadata metadata) { return false; }
            public void parseEmbedded(java.io.InputStream stream, org.xml.sax.ContentHandler handler,
                                      Metadata metadata, boolean html) {}
        });
        BodyContentHandler handler = new BodyContentHandler(60000);
        parser.parse(new ByteArrayInputStream(bytes),handler,new Metadata(),context);
        String text = handler.toString().replace("\0","").trim();
        if (text.isBlank()) throw new IllegalArgumentException();
        return new Document(expected, text);
    }

    @PreDestroy
    void stop() { pool.shutdownNow(); }
}
