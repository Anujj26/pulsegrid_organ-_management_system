# 🏥 PulseGrid Organ Management System

PulseGrid is a premium, full-stack organ donation and matching management system. Built using **Next.js 16 (App Router)**, **React 19**, and **Tailwind CSS v4**, it leverages **MongoDB** for robust persistence, and includes dynamic **Three.js** shaders for a modern, responsive user experience. 

The system implements the UML reference workflows to securely track donor registrations, recipient requests, and hospital-to-organ-bank communication.

---

## 🌟 Key Features

PulseGrid is built with a role-based architecture, offering specialized dashboards for every stakeholder in the organ transplantation network:

*   **👤 Donor Dashboard**: Register as a donor, select consent preferences for specific organs, download donor cards, and track status.
*   **🩺 Patient Dashboard**: Create and update organ requests, view request status, matching logs, and compatibility scores.
*   **👩‍⚕️ Doctor Dashboard**: Manage patient requests, verify compatibility, authorize transplant procedures, and log clinical updates.
*   **🏥 Hospital Dashboard**: View and update available organ inventory, request history, and manage regional hospital transfers.
*   **📦 Organ Bank Dashboard**: Monitor global/local organ storage, temperature controls, expiry dates, and dispatch logistics.
*   **⚙️ Admin Dashboard**: System-wide oversight including auditing logs, approving newly registered hospital nodes, and managing user roles.
*   **🌀 Interactive 3D Aesthetics**: Beautiful visual cues driven by a custom Three.js dither shader and fluid animations.

---

## 🛠️ Tech Stack

*   **Framework**: Next.js 16 (App Router)
*   **Frontend Library**: React 19
*   **Styling**: Tailwind CSS v4, PostCSS
*   **Database**: MongoDB (Native Node.js Driver)
*   **Interactive Graphics**: Three.js, React Three Fiber (`@react-three/fiber`), `@react-three/postprocessing`
*   **Validation & TS**: Zod Schema Validation, TypeScript

---

## 🚀 Getting Started

### Prerequisites

*   Node.js (v18.x or higher recommended)
*   MongoDB Instance (Local or MongoDB Atlas)
*   npm or yarn package manager

### Installation

1.  **Clone the Repository**
    ```bash
    git clone https://github.com/Anujj26/pulsegrid_organ-_management_system.git
    cd pulsegrid_organ-_management_system
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Environment Setup**
    Create a `.env.local` file in the root directory:
    ```env
    MONGODB_URI=your_mongodb_connection_uri
    ```

4.  **Run in Development Mode**
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

5.  **Build for Production**
    ```bash
    npm run build
    npm run start
    ```

---

## 📂 Project Structure

```text
├── app/                  # Next.js App Router (pages, APIs, layout)
│   ├── (auth)/          # Authentication sub-routes (login, signup)
│   ├── api/             # API routes for database queries & mutations
│   └── dashboard/       # Unified portal routing
├── components/          # Reusable UI elements & layouts
│   ├── dashboards/      # Custom role dashboards (Admin, Doctor, Donor, etc.)
│   └── Dither.tsx       # Custom Three.js dither wave canvas
├── lib/                 # Shared logic & configs
│   ├── mongodb.ts       # Database client connection helper
│   └── organ-data.ts    # Seed data & validation schemas
├── public/              # Static assets
└── tsconfig.json        # TypeScript configuration
```

---

## 🔒 License

This project is licensed under the MIT License.
