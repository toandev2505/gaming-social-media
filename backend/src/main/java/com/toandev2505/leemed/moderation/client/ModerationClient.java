package com.toandev2505.leemed.moderation.client;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.toandev2505.leemed.moderation.dto.ModerateRequest;
import com.toandev2505.leemed.moderation.dto.ModerateResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.time.Duration;
import java.util.Optional;

@Component
@Slf4j
public class ModerationClient {

    private final RestClient restClient;

    public ModerationClient(
            @Value("${app.moderation.base-url}") String baseUrl,
            @Value("${app.moderation.timeout-ms:2000}") long timeoutMs
    ) {
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofMillis(timeoutMs));
        factory.setReadTimeout(Duration.ofMillis(timeoutMs));
        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(factory)
                .build();
    }

    public Optional<ModerateResponse> moderate(String sourceType, String text) {
        try {
            ModerateResponse res = restClient.post()
                    .uri("/api/v1/moderate")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(new ModerateRequest(sourceType, text))
                    .retrieve()
                    .body(ModerateResponse.class);

            if (res != null) {
                log.info("AI moderation response for {} -> label={}, confidence={}, action={}",
                        sourceType, res.label(), res.confidence(), res.action());
            }
            return Optional.ofNullable(res);
        } catch (Exception ex) {
            log.warn("AI moderation failed for {} (textLen={}): {} - {}",
                    sourceType,
                    text != null ? text.length() : 0,
                    ex.getClass().getSimpleName(),
                    ex.getMessage());
            return Optional.empty();
        }
    }
}
