package com.toandev2505.leemed.category.dto;

import com.toandev2505.leemed.core.dto.BaseDTO;
import lombok.*;
import lombok.experimental.FieldDefaults;

@EqualsAndHashCode(callSuper = true)
@Data
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class GameCategoryResponse extends BaseDTO {

    String name;
    String slug;
    String iconUrl;
    boolean status;
}
