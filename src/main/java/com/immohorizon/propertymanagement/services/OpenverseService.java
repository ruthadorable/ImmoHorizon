package com.immohorizon.propertymanagement.services;

import com.fasterxml.jackson.databind.JsonNode;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

@Service
@RequiredArgsConstructor
public class OpenverseService {


    private final RestClient openverseRestClient;



    public JsonNode search(String query, int page) {

        int attempts = 0;

        while (attempts < 3) {
            try {
                return openverseRestClient.get()
                        .uri(uri -> uri
                                .path("/images/")
                                .queryParam("q", query)
                                .queryParam("page", page)
                                .queryParam("page_size", 20)
                                .queryParam("license_type", "commercial")
                                .queryParam("extension", "jpg,png")
                                .queryParam("filter_dead", true)
                                .queryParam("mature", false)
                                .build())
                        .retrieve()
                        .body(JsonNode.class);

            } catch (RestClientResponseException ex) {

                if (ex.getStatusCode()
                        .value() != HttpStatus.TOO_MANY_REQUESTS.value()) {
                    throw ex;
                }

                attempts++;

                try {
                    Thread.sleep(2000L * attempts);
                } catch (InterruptedException interrupted) {
                    Thread.currentThread().interrupt();
                    throw new IllegalStateException(
                            "Import interrompu", interrupted
                    );
                }
            }
        }

        throw new IllegalStateException(
                "Limite Openverse atteinte après 3 tentatives"
        );
    }
}