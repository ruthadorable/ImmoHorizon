package com.immohorizon.propertymanagement;

import com.immohorizon.propertymanagement.repository.BienRepository;
import com.immohorizon.propertymanagement.services.BienService;
import com.immohorizon.propertymanagement.services.LeVifScraper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

import java.util.*;


@SpringBootApplication
@EnableJpaAuditing
public class PropertyManagementApplication {

    public static void main(String[] args) {

        SpringApplication.run(PropertyManagementApplication.class, args);


    }

}
