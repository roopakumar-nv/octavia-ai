package com.octavia.model;

import java.util.List;

/** Reply from the Octavia chat assistant, with follow-up suggestions. */
public record ChatResponse(String reply, String topic, List<String> suggestions) {
}
