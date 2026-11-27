package com.opd.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TodaySummaryDTO {
    private long total;
    private long completed;
    private long pending; // BOOKED status
    private long cancelled;
}
