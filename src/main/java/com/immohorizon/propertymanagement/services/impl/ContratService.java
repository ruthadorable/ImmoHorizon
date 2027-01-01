package com.immohorizon.propertymanagement.services.impl;

import com.immohorizon.propertymanagement.dto.ContratRequestDTO;
import com.immohorizon.propertymanagement.dto.ContratResponseDTO;
import com.immohorizon.propertymanagement.mapper.ContratMapper;
import com.immohorizon.propertymanagement.model.Contrat;
import com.immohorizon.propertymanagement.model.User;
import com.immohorizon.propertymanagement.model.Bien;
import com.immohorizon.propertymanagement.repository.ContratRepository;
import com.immohorizon.propertymanagement.repository.UserRepository;
import com.immohorizon.propertymanagement.repository.BienRepository;

import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Transactional
public class ContratService {

    private final ContratRepository contratRepository;
    private final UserRepository userRepository;
    private final BienRepository bienRepository;
    private final ContratMapper mapper;

    public ContratService(
            ContratRepository contratRepository,
            UserRepository userRepository,
            BienRepository bienRepository,ContratMapper mapper
    ) {
        this.contratRepository = contratRepository;
        this.userRepository = userRepository;
        this.bienRepository = bienRepository;
        this.mapper=mapper;
    }

    // CREATE CONTRACT
    public ContratResponseDTO createContrat(ContratRequestDTO dto) {

        validateDates(dto);

        User user = userRepository.findById((long)dto.getUserId())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Bien bien = bienRepository.findById((long)dto.getBienId())
                .orElseThrow(() ->
                        new RuntimeException("Bien not found"));

        Contrat contrat = new Contrat();

        contrat.setUser(user);
        contrat.setBien(bien);
        contrat.setDateDebut(dto.getDateDebut());
        contrat.setDuree(dto.getDuree());
        contrat.setDateFin(dto.getDateFin());

        Contrat savedContrat = contratRepository.save(contrat);

        return mapper.toDto(contrat);
    }

    // GET ALL CONTRACTS
    @Transactional(Transactional.TxType.SUPPORTS)
    public List<ContratResponseDTO> getAllContrats() {

        return contratRepository.findAll()
                .stream()
                .map(mapper::toDto)
                .toList();
    }

    // GET CONTRACT BY ID
    @Transactional(Transactional.TxType.SUPPORTS)
    public ContratResponseDTO getContratById(Long id) {

        Contrat contrat = contratRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Contrat not found"));

        return mapper.toDto(contrat);
    }

    // GET CONTRACTS BY USER ID
    @Transactional(Transactional.TxType.SUPPORTS)
    public List<ContratResponseDTO> getContratsByUserId(Long userId) {

        return contratRepository.findByUser_IdUser(userId)
                .stream()
                .map(mapper::toDto)
                .toList();
    }

    // GET CONTRACTS BY BIEN ID
    @Transactional(Transactional.TxType.SUPPORTS)
    public List<ContratResponseDTO> getContratsByBienId(Long bienId) {

        return contratRepository.findByBien_IdBien(bienId)
                .stream()
                .map(mapper::toDto)
                .toList();
    }

    // GET CONTRACTS BY USER AND BIEN
    @Transactional(Transactional.TxType.SUPPORTS)
    public List<ContratResponseDTO> getContratsByUserAndBien(
            Long userId,
            Long bienId
    ) {

        return contratRepository
                .findByUser_IdUserAndBien_IdBien(userId, bienId)
                .stream()
                .map(mapper::toDto)
                .toList();
    }

    // UPDATE CONTRACT
    public ContratResponseDTO updateContrat(
            Long id,
            ContratRequestDTO dto
    ) {

        validateDates(dto);

        Contrat contrat = contratRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Contrat not found"));

        User user = userRepository.findById((long)dto.getUserId())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Bien bien = bienRepository.findById((long)dto.getBienId())
                .orElseThrow(() ->
                        new RuntimeException("Bien not found"));

        contrat.setUser(user);
        contrat.setBien(bien);
        contrat.setDateDebut(dto.getDateDebut());
        contrat.setDuree(dto.getDuree());
        contrat.setDateFin(dto.getDateFin());

        Contrat updatedContrat = contratRepository.save(contrat);

        return mapper.toDto(updatedContrat);
    }

    // DELETE CONTRACT
    public void deleteContrat(Long id) {

        Contrat contrat = contratRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Contrat not found"));

        contratRepository.delete(contrat);
    }



    // VALIDATE CONTRACT DATES
    private void validateDates(ContratRequestDTO dto) {

        if (!dto.getDateFin().isAfter(dto.getDateDebut())) {
            throw new IllegalArgumentException(
                    "End date must be after start date"
            );
        }
    }
}