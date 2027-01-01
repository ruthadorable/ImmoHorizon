package com.immohorizon.propertymanagement.mapper;

import com.immohorizon.propertymanagement.dto.ContratRequestDTO;
import com.immohorizon.propertymanagement.dto.ContratResponseDTO;
import com.immohorizon.propertymanagement.model.Contrat;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface ContratMapper {
    ContratResponseDTO toDto(Contrat contrat);

    Contrat toEntity(ContratRequestDTO dto);

}
