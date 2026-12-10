package com.madhur.placement;

import java.time.LocalDate;
import java.util.Objects;

public final class Application {
    public enum Status {
        SAVED, APPLIED, ASSESSMENT, INTERVIEW, OFFER, REJECTED;

        public static Status fromInput(String value) {
            return Status.valueOf(value.trim().toUpperCase());
        }
    }

    private final long id;
    private final String company;
    private final String role;
    private final LocalDate appliedOn;
    private Status status;

    public Application(long id, String company, String role, LocalDate appliedOn, Status status) {
        if (id <= 0) throw new IllegalArgumentException("ID must be positive.");
        this.company = requireText(company, "Company");
        this.role = requireText(role, "Role");
        this.id = id;
        this.appliedOn = Objects.requireNonNull(appliedOn, "Application date is required.");
        this.status = Objects.requireNonNull(status, "Status is required.");
    }

    private static String requireText(String value, String field) {
        if (value == null || value.isBlank()) throw new IllegalArgumentException(field + " cannot be empty.");
        return value.trim();
    }

    public long getId() { return id; }
    public String getCompany() { return company; }
    public String getRole() { return role; }
    public LocalDate getAppliedOn() { return appliedOn; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = Objects.requireNonNull(status); }

    public String toCsv() {
        return String.join(",", Long.toString(id), escape(company), escape(role), appliedOn.toString(), status.name());
    }

    public static Application fromCsv(String line) {
        String[] fields = line.split(",", -1);
        if (fields.length != 5) throw new IllegalArgumentException("Invalid CSV row.");
        return new Application(Long.parseLong(fields[0]), unescape(fields[1]), unescape(fields[2]),
                LocalDate.parse(fields[3]), Status.fromInput(fields[4]));
    }

    private static String escape(String value) { return value.replace("%", "%25").replace(",", "%2C").replace("\n", "%0A"); }
    private static String unescape(String value) { return value.replace("%0A", "\n").replace("%2C", ",").replace("%25", "%"); }
}
