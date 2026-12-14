package com.immohorizon.propertymanagement.mapper;

import com.immohorizon.propertymanagement.dto.DocumentDto;
import com.immohorizon.propertymanagement.dto.ReservationVisiteResponse;
import com.immohorizon.propertymanagement.model.Document;
import com.immohorizon.propertymanagement.model.ReservationVisite;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.NullValueCheckStrategy;
import org.mapstruct.NullValueMappingStrategy;

@Mapper(
        componentModel = "spring",
        nullValueCheckStrategy = NullValueCheckStrategy.ALWAYS,
        nullValueMappingStrategy = NullValueMappingStrategy.RETURN_DEFAULT
)
public interface ReservationMapper {

    @Mapping(source = "idReservation", target = "id")
    @Mapping(source = "bien.idBien", target = "bienId")
    @Mapping(source = "heureDebut", target = "heureVisite")
    @Mapping(source = "occupants", target = "nombreOccupants")
    @Mapping(source = "commentaires", target = "message")
    @Mapping(source = "createdAt", target = "dateCreation")
    @Mapping(
            source = "documents",
            target = "documents",
            defaultExpression = "java(java.util.Collections.emptyList())"
    )
    ReservationVisiteResponse toResponseDto(ReservationVisite reservation);

    DocumentDto toDocumentDto(Document document);
}