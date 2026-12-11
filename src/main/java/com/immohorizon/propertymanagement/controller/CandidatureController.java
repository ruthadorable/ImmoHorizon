package com.immohorizon.propertymanagement.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.immohorizon.propertymanagement.dto.BienDto;
import com.immohorizon.propertymanagement.dto.CritereRechercheDto;
import com.immohorizon.propertymanagement.dto.PropertyRequest;
import com.immohorizon.propertymanagement.model.Bien;
import com.immohorizon.propertymanagement.model.Paiement;
import com.immohorizon.propertymanagement.repository.BienRepository;
import com.immohorizon.propertymanagement.services.BienService;
import com.immohorizon.propertymanagement.services.S3Service;
import com.immohorizon.propertymanagement.services.impl.PublicationPropertyService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/candidatures")
@CrossOrigin(origins="${FRONTEND_URL}")
public class CandidatureController {
}
