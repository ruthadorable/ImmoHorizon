package com.immohorizon.propertymanagement.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class OpenverseConfig {

    @Bean
    public RestClient openverseRestClient() {
        return RestClient.builder()
                .baseUrl("https://api.openverse.org/v1")
                .build();
    }
}
