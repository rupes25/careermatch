# CareerMatchAI 🚀

### AI-Powered Resume Analysis & Personalized Job Discovery

CareerMatchAI is a full-stack application that analyzes resumes using generative AI, extracts professional information, and recommends relevant job opportunities from across the internet based on the user's skills and experience.

![Java](https://img.shields.io/badge/Java-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![AWS](https://img.shields.io/badge/AWS_S3-232F3E?style=for-the-badge&logo=amazons3&logoColor=white)

## ✨ Key Features

- **Secure Authentication:** JWT authentication with HTTP-only cookies and BCrypt password hashing.
- **Resume Management:** Upload, update, preview, and download resumes using AWS S3.
- **Intelligent Resume Parsing:** Extract text from PDF, DOC, and DOCX files using Apache Tika.
- **AI-Powered Analysis:** Google Gemini extracts skills, experience, education, and suitable job roles.
- **Personalized Dashboard:** Displays structured professional information extracted from the resume.
- **Real-Time Job Discovery:** Retrieves relevant online job listings using JSearch API.
- **Job Matching:** Calculates relevance scores and ranks job recommendations.
- **Saved Jobs:** Bookmark and manage relevant opportunities.
- **Application Tracking:** Track job application progress.
- **Responsive UI:** Modern, consistent, and mobile-friendly interface.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, Axios, CSS3 |
| Backend | Java, Spring Boot, Spring Data JPA |
| Security | Spring Security, JWT, BCrypt |
| Database | PostgreSQL |
| Cloud Storage | AWS S3 |
| Document Processing | Apache Tika |
| Artificial Intelligence | Google Gemini API |
| Job Discovery | JSearch API |
| Build Tools | Maven, npm |

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Spring Boot REST API]
    B --> C[Spring Security and JWT]
    C --> D[Service Layer]
    D --> E[(PostgreSQL)]
    D --> F[AWS S3]
    D --> G[Apache Tika]
    G --> H[Gemini API]
    D --> I[JSearch API]
    I --> J[Job Matching Engine]
    J --> D
```

## ⚙️ Application Workflow

1. User registers and logs into the application.
2. Resume is uploaded and securely stored in AWS S3.
3. Apache Tika extracts the resume text.
4. Gemini analyzes the text and generates structured professional information.
5. The personalized dashboard displays the extracted information.
6. User clicks **Find relevant jobs**.
7. JSearch retrieves relevant job opportunities.
8. The matching engine calculates relevance scores.
9. Users explore, save, and track job opportunities.

## 📂 Project Structure

```text
CareerMatchAI/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── common/
│   │   └── api/
│   └── package.json
│
├── backend/
│   ├── src/main/java/com/backend/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── dto/
│   │   ├── entity/
│   │   ├── repository/
│   │   ├── security/
│   │   └── service/
│   └── pom.xml
│
└── README.md
```

## 🚀 Getting Started

### Clone the Repository

```bash
git clone https://github.com/rupes25/careermatch.git
cd careermatch
```

### Backend Setup

Configure PostgreSQL and the required environment variables for:

- Database credentials
- JWT secret
- AWS S3 credentials
- Gemini API key
- JSearch API key

Start the backend:

```bash
cd backend
mvn spring-boot:run
```

Backend: `http://localhost:8081`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

## 🔒 Security

- JWT-based stateless authentication.
- HTTP-only authentication cookies.
- BCrypt password encryption through hashing.
- Private AWS S3 storage with temporary presigned URLs.
- User-specific resource authorization.
- Environment-based credential management.

## 📸 Screenshots

<!-- Add application screenshots here -->

- Landing Page
- Personalized Dashboard
- Resume Analysis
- Recommended Jobs
- Saved Jobs

## 🔮 Future Enhancements

- Advanced semantic job matching.
- ATS resume scoring.
- AI-powered interview preparation.
- Personalized job alerts.
- Docker-based deployment.
- CI/CD integration.

## 👨‍💻 Author

**Rupesh Kumar**

Backend Developer | Java | Spring Boot | REST APIs | PostgreSQL

[GitHub](https://github.com/rupes25)

---

**CareerMatchAI — Transforming resumes into relevant career opportunities.**

⭐ Star this repository if you find it useful.
