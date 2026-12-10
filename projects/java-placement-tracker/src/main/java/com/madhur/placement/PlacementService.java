package com.madhur.placement;

import java.io.IOException;
import java.time.LocalDate;
import java.util.EnumMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

public final class PlacementService {
    private final CsvApplicationRepository repository;

    public PlacementService(CsvApplicationRepository repository) { this.repository = repository; }

    public Application add(String company, String role, LocalDate date) throws IOException {
        List<Application> applications = repository.findAll();
        long nextId = applications.stream().mapToLong(Application::getId).max().orElse(0) + 1;
        Application application = new Application(nextId, company, role, date, Application.Status.SAVED);
        applications.add(application);
        repository.saveAll(applications);
        return application;
    }

    public Application updateStatus(long id, Application.Status status) throws IOException {
        List<Application> applications = repository.findAll();
        Application target = applications.stream().filter(item -> item.getId() == id).findFirst()
                .orElseThrow(() -> new IllegalArgumentException("No application found with ID " + id));
        target.setStatus(status);
        repository.saveAll(applications);
        return target;
    }

    public List<Application> search(String query) throws IOException {
        String needle = query.toLowerCase(Locale.ROOT);
        return repository.findAll().stream()
                .filter(item -> item.getCompany().toLowerCase(Locale.ROOT).contains(needle)
                        || item.getRole().toLowerCase(Locale.ROOT).contains(needle))
                .toList();
    }

    public Map<Application.Status, Long> summary() throws IOException {
        Map<Application.Status, Long> counts = new EnumMap<>(Application.Status.class);
        for (Application.Status status : Application.Status.values()) counts.put(status, 0L);
        for (Application item : repository.findAll()) counts.merge(item.getStatus(), 1L, Long::sum);
        return counts;
    }

    public List<Application> all() throws IOException { return repository.findAll(); }
}
