package com.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.net.http.HttpClient;
import java.time.Duration;

@Configuration
public class GeminiConfig {
    private RestClient.Builder client(String url, int seconds) {
        var http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5))
                .followRedirects(HttpClient.Redirect.NEVER).build();
        var factory = new JdkClientHttpRequestFactory(http);
        factory.setReadTimeout(Duration.ofSeconds(seconds));
        return RestClient.builder().baseUrl(url).requestFactory(factory);
    }

    @Bean
    public RestClient geminiClient(@Value("${gemini.api.url}") String url,
                                   @Value("${gemini.api.key}") String key) {
        return client(url, 45).defaultHeader("x-goog-api-key", key).build();
    }

    @Bean
    public RestClient jobApiClient(@Value("${jsearch.api.url}") String url,
                                   @Value("${jsearch.api.key}") String key,
                                   @Value("${jsearch.api.host}") String host) {
        return client(url, 15).defaultHeader("X-RapidAPI-Key", key)
                .defaultHeader("X-RapidAPI-Host", host).build();
    }
}
