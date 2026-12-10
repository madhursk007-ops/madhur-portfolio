package com.madhur.placement;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public final class CsvApplicationRepository {
    private final Path file;

    public CsvApplicationRepository(Path file) { this.file = file; }

    public List<Application> findAll() throws IOException {
        if (!Files.exists(file)) return new ArrayList<>();
        List<Application> applications = new ArrayList<>();
        List<String> lines = Files.readAllLines(file);
        for (int index = 0; index < lines.size(); index++) {
            String line = lines.get(index);
            if (line.isBlank() || line.startsWith("id,")) continue;
            try {
                applications.add(Application.fromCsv(line));
            } catch (RuntimeException exception) {
                throw new IOException("Invalid application record at line " + (index + 1), exception);
            }
        }
        applications.sort(Comparator.comparingLong(Application::getId));
        return applications;
    }

    public void saveAll(List<Application> applications) throws IOException {
        List<String> lines = new ArrayList<>();
        lines.add("id,company,role,appliedOn,status");
        for (Application application : applications) lines.add(application.toCsv());
        Path parent = file.toAbsolutePath().getParent();
        if (parent != null) Files.createDirectories(parent);
        Files.write(file, lines);
    }
}
