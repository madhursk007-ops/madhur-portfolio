package com.madhur.placement;

import java.io.IOException;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;
import java.util.Scanner;

public final class Main {
    private final PlacementService service;
    private final Scanner scanner;

    private Main(PlacementService service, Scanner scanner) {
        this.service = service;
        this.scanner = scanner;
    }

    public static void main(String[] args) {
        CsvApplicationRepository repository = new CsvApplicationRepository(Path.of("applications.csv"));
        Main app = new Main(new PlacementService(repository), new Scanner(System.in));
        app.run();
    }

    private void run() {
        System.out.println("\nCAMPUS PLACEMENT TRACKER");
        System.out.println("-----------------------");
        boolean running = true;
        while (running) {
            System.out.println("\n1. Add application  2. List all  3. Search  4. Update status  5. Summary  0. Exit");
            System.out.print("Choose: ");
            String choice = scanner.nextLine().trim();
            try {
                switch (choice) {
                    case "1" -> addApplication();
                    case "2" -> printApplications(service.all());
                    case "3" -> search();
                    case "4" -> updateStatus();
                    case "5" -> printSummary(service.summary());
                    case "0" -> running = false;
                    default -> System.out.println("Choose one of the listed options.");
                }
            } catch (IOException | IllegalArgumentException | DateTimeParseException exception) {
                System.out.println("Could not complete operation: " + exception.getMessage());
            }
        }
        System.out.println("Your application records are saved. Goodbye.");
    }

    private void addApplication() throws IOException {
        System.out.print("Company: ");
        String company = scanner.nextLine();
        System.out.print("Role: ");
        String role = scanner.nextLine();
        System.out.print("Application date (YYYY-MM-DD): ");
        LocalDate date = LocalDate.parse(scanner.nextLine().trim());
        Application saved = service.add(company, role, date);
        System.out.println("Saved application #" + saved.getId() + " for " + saved.getCompany());
    }

    private void search() throws IOException {
        System.out.print("Search company or role: ");
        printApplications(service.search(scanner.nextLine().trim()));
    }

    private void updateStatus() throws IOException {
        System.out.print("Application ID: ");
        long id = Long.parseLong(scanner.nextLine().trim());
        System.out.print("New status (SAVED, APPLIED, ASSESSMENT, INTERVIEW, OFFER, REJECTED): ");
        Application.Status status = Application.Status.fromInput(scanner.nextLine());
        System.out.println("Updated: " + service.updateStatus(id, status).getCompany());
    }

    private void printApplications(List<Application> applications) {
        if (applications.isEmpty()) {
            System.out.println("No applications found.");
            return;
        }
        System.out.printf("%-5s %-22s %-28s %-12s %s%n", "ID", "COMPANY", "ROLE", "DATE", "STATUS");
        for (Application item : applications) {
            System.out.printf("%-5d %-22s %-28s %-12s %s%n", item.getId(),
                    shorten(item.getCompany(), 21), shorten(item.getRole(), 27),
                    item.getAppliedOn(), item.getStatus());
        }
    }

    private void printSummary(Map<Application.Status, Long> counts) {
        System.out.println("\nAPPLICATION SUMMARY");
        counts.forEach((status, count) -> System.out.printf("%-12s %d%n", status, count));
    }

    private String shorten(String value, int max) {
        return value.length() <= max ? value : value.substring(0, max - 1) + "…";
    }
}
