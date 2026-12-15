package com.toandev2505.leemed.core.dto;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class BaseDTO {
    Long id;
    LocalDateTime createdAt;
    LocalDateTime modifiedAt;
}
