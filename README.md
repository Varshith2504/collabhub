# Student Team Collaboration Portal (Collab Hub) 🚀

A comprehensive full-stack collaboration platform designed to streamline student project team formation, role assignment, project milestone tracking, and team member communication.

---

## 🏗️ Architecture & Project Structure

This monorepo houses both the client application and backend REST API server:

```
CollabHub-FullStack/
├── frontend/               # React + Tailwind CSS SPA Client
│   ├── src/                # React Components, Pages, State & Services
│   ├── public/             # Static Assets
│   ├── package.json        # Frontend Dependencies & Scripts
│   └── vite.config.js      # Vite Bundler Configuration
│
├── backend/                # Spring Boot (STS) Java Backend Server
│   ├── src/main/java/      # Spring Boot Controllers, Services, Models, Repositories
│   ├── src/main/resources/ # application.properties, Database configurations
│   ├── pom.xml             # Maven Project Dependencies
│   └── Dockerfile          # Containerized Deployment Configuration
│
├── .gitignore              # Global Git Ignore
└── README.md               # Project Overview & Setup Documentation
```

---

## 🛠️ Tech Stack

### Frontend:
- **React.js**: Modular component-based UI
- **Tailwind CSS**: Utility-first responsive styling
- **Lucide Icons**: Clean iconography
- **Vite**: Ultra-fast build tool and dev server
- **Axios / Fetch**: HTTP client for REST API communication

### Backend:
- **Java 17+**: Core programming language
- **Spring Boot**: RESTful web services framework
- **Spring Data JPA & Hibernate**: ORM for relational data modeling
- **MySQL**: Relational database storage
- **Maven**: Dependency and build lifecycle management
- **Docker**: Containerized deployment support

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** (v18+) & **npm**
- **Java JDK 17+**
- **Maven 3.8+**
- **MySQL Server** running on `localhost:3306`

---

### 2. Backend Setup (Spring Boot)

1. **Navigate to the backend directory**:
   ```bash
   cd backend
   ```

2. **Configure Database**:
   Open `src/main/resources/application.properties` and verify your MySQL credentials:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/collabhub_db?createDatabaseIfNotExist=true&useSSL=false
   spring.datasource.username=root
   spring.datasource.password=your_mysql_password
   spring.jpa.hibernate.ddl-auto=update
   spring.jpa.show-sql=true
   server.port=8080
   ```

3. **Build and run the backend**:
   ```bash
   ./mvnw spring-boot:run
   ```
   *The backend REST API will be live at `http://localhost:8080`.*

---

### 3. Frontend Setup (React)

1. **Open a new terminal and navigate to frontend**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```
   *The client will be running at `http://localhost:5173`.*

---

## 🌟 Key Features

- 👥 **Student & Team Management**: User registration, role assignments, and member management.
- 📋 **Project Portal**: Create and browse collaborative academic projects.
- 🎯 **Milestone & Task Tracking**: Manage task statuses and project progress.
- 🔒 **Secure RESTful Endpoints**: Clean API structure with JPA database operations.

---

## 👤 Author

**Ellendula Varshith**
- 🐙 GitHub: [@Varshith2504](https://github.com/Varshith2504)
- 💼 LinkedIn: [Ellendula Varshith](https://linkedin.com/in/ellendula-varshith)

---

## 📄 License
This project is open-source and available under the MIT License.
