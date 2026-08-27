# Aeterna — Premium Age Calculator & Personal Record Registry

A production-grade, single-page web application featuring an **Age Calculator** and **Live Personal Record Registry**, crafted with a Spring Boot 3 REST API backend, file-based H2 database persistence, and a Vanilla JS Glassmorphism design system.

---

## Technical Architecture

```
age-calculator-app/
├── backend/            # Java 17+, Spring Boot 3.4.3 MVC API
│   ├── src/main/java/com/example/agecalculator/
│   │   ├── controller/   # REST Controllers (@CrossOrigin, /api/records)
│   │   ├── dto/          # Validation DTOs (RecordRequestDto, RecordResponseDto, ErrorResponseDto)
│   │   ├── exception/    # GlobalExceptionHandler & Custom Exceptions
│   │   ├── model/        # JPA UserRecord Entity with @PrePersist
│   │   ├── repository/   # UserRecordRepository (H2 file storage)
│   │   └── service/      # AgeCalculatorService (java.time.Period)
│   └── src/main/resources/
│       ├── application.properties  # H2 file mode: jdbc:h2:file:./data/agedb
│       └── static/                  # Mirrored single-page frontend
├── frontend/           # Pure HTML5 / CSS3 / Vanilla JS single-page app
│   ├── index.html      # Two-panel split-screen layout
│   ├── styles.css      # Living Aurora background + Glassmorphism design system
│   └── app.js          # Client validation, fetch API integration, micro-animations
└── README.md           # Documentation & cURL API reference
```

---

## Features

- **Precise Chronological Calculation**: Uses `java.time.Period.between(dob, LocalDate.now())` to accurately compute exact age in Years, Months, and Days, seamlessly handling leap years (e.g. Feb 29).
- **File-Based Persistence**: H2 database stored at `./data/agedb` so user records persist across application restarts.
- **Ultra-Premium Visual System**:
  - GPU-accelerated animated Living Mesh Aurora background (`@keyframes` drifting gradients with noise grain overlay).
  - Translucent glassmorphism panels with multi-layer box shadows and `backdrop-filter: blur(16px)`.
  - Micro-interactions: focus glows, hover scale shifts, loading spinners, entrance animations, and soft-delete confirmation modal.
- **Robust REST API**:
  - `POST /api/records`: Validates payload (`name` min 2 non-whitespace characters, `dob` not in future), computes age, persists record, returns `201 Created`.
  - `GET /api/records`: Fetches all records sorted by creation timestamp descending.
  - `DELETE /api/records/{id}`: Deletes record, returns `204 No Content` or `404 Not Found`.

---

## How to Run the Application

### 1. Prerequisites
- **Java 17+** (JDK 17, 21, or 24 installed)
- **Maven** (or standard wrapper)

### 2. Start the Backend Server

Navigate to the `backend/` directory:
```bash
cd age-calculator-app/backend
```

Run with Maven:
```bash
mvn spring-boot:run
```
*(Or if using Maven wrapper: `.\mvnw spring-boot:run`)*

The backend server will start on **`http://localhost:8080`**.

### 3. Open the Frontend Application

You can access the frontend in two ways:
1. **Via Spring Boot (Recommended)**: Open **`http://localhost:8080`** directly in any web browser.
2. **Direct File / Local Web Server**: Open `age-calculator-app/frontend/index.html` in your browser.

---

## Sample API cURL Commands

### 1. Calculate Age & Create a New Record
```bash
curl -X POST http://localhost:8080/api/records \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alexandra Chen",
    "dob": "1998-05-15"
  }'
```
**Expected Response (`201 Created`)**:
```json
{
  "id": 1,
  "name": "Alexandra Chen",
  "dob": "1998-05-15",
  "calculatedAge": "28 Years, 3 Months, 11 Days",
  "createdAt": "2026-08-26T20:15:00"
}
```

### 2. Fetch All Saved Records (Latest First)
```bash
curl -X GET http://localhost:8080/api/records
```

### 3. Delete a Record by ID
```bash
curl -X DELETE http://localhost:8080/api/records/1
```
**Expected Response**: `204 No Content`

### 4. Test Error Handling (Future DOB)
```bash
curl -X POST http://localhost:8080/api/records \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "dob": "2099-01-01"
  }'
```
**Expected Response (`400 Bad Request`)**:
```json
{
  "timestamp": "2026-08-26T20:15:00",
  "status": 400,
  "error": "Validation Failed",
  "message": "Date of Birth cannot be in the future",
  "fieldErrors": {
    "dob": "Date of Birth cannot be in the future"
  }
}
```
