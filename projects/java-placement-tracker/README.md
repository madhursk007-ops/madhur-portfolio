# Campus Placement Tracker — Java

A console-based placement application tracker built with Java 17 and the standard library.

## Why this project
This project demonstrates object-oriented Java, domain modelling, input validation, collection-based search, file persistence, and separation between the user interface and business logic.

## Features
- Register student applications with company, role, date, and status.
- Update application status through a controlled workflow.
- Search applications by company or role.
- List all applications and summarise counts by status.
- Persist records to a CSV file between runs.
- Validate user input and handle missing/corrupt data safely.

## Run with Java 17+
```bash
javac -d out src/main/java/com/madhur/placement/*.java
java -cp out com.madhur.placement.Main
```

The application stores data in `applications.csv` in the current working directory. It uses no external libraries.

## Design
- `Application`: domain model and status enum.
- `CsvApplicationRepository`: persistence boundary.
- `PlacementService`: business rules and search/summary operations.
- `Main`: console interaction layer.

Built as a portfolio project; sample records are local demo data, not real candidate records.
