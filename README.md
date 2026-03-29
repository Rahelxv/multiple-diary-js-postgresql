# ✦ Mutual Diary

**🚀 Live Demo:** [https://multiple-diary.onrender.com/](https://multiple-diary.onrender.com/)

A private, aesthetic, and shared web-based diary application. Mutual Diary allows users to create secure "Rooms" using a unique seed and password. Inside a room, multiple members can share their thoughts, track memories, and manage their collective entries in a vintage, paper-and-ink inspired interface.

## 🚀 Key Features

* **Secure Room Generation:** Create unique rooms with custom seeds (e.g., `#mysecretroom`) and passwords. Once created, room credentials are immutable.
* **Session-Based Authentication:** Protected routes ensure that only authenticated users can view or modify the contents of a room. Secure cache-control prevents back-button exploits after logging out.
* **Multi-Member Support:** Add or remove multiple members (authors) within a single diary room. 
* **Full CRUD Functionality:** * **C**reate new diary entries assigned to specific members.
    * **R**ead entries seamlessly grouped by member tabs.
    * **U**pdate (Edit) past entries with real-time timestamp updates.
    * **D**elete specific entries or entire member profiles.
* **Smart Input Formatting:** Auto-formats user input to lowercase, strips spaces, and automatically appends the `#` prefix for room seeds.
* **Vintage UI/UX:** A beautifully crafted, responsive frontend using customized CSS variables (sepia, paper, ink) and elegant typography (`Playfair Display` & `Lora`).

---

## 🛠️ Tech Stack

### Backend
* **Node.js & Express.js:** Handles server logic, routing, and HTTP requests.
* **Express-Session:** Manages user sessions to keep room access secure without needing complex JWTs.
* **EJS (Embedded JavaScript):** Server-side templating engine used to render dynamic HTML pages and inject database content directly into the views.

### Frontend
* **HTML5 & CSS3:** Custom-built UI with a specific aesthetic focus. Uses CSS Grid/Flexbox and CSS Variables for consistent theming.
* **Vanilla JavaScript:** Handles client-side interactivity, such as switching between member tabs, toggling edit forms, auto-formatting form inputs, and parsing UTC timestamps to local browser time.

### Database
* **PostgreSQL:** Relational database management system.
* **`pg` (Node-Postgres):** Connects the Express backend to the PostgreSQL database using a connection string and SSL (ideal for cloud-hosted databases).

---

## 🗄️ Database Architecture

The project relies on two main PostgreSQL tables. 

**1. `validatory_list_diary` (Room Credentials)**
Stores the unique rooms created by users.
* `id` (Primary Key, Auto-increment)
* `seed` (String, Unique) - The room name (e.g., `#ourdiary`).
* `password` (String) - The room password.

**2. `diary_entries` (Diary Content)**
Stores the individual diary posts tied to specific rooms and authors.
* `id` (Primary Key, Auto-increment)
* `diary_id` (Foreign Key referencing `validatory_list_diary.id`)
* `author_name` (String) - The name of the member who wrote the entry.
* `content_diary` (Text) - The actual diary entry text.
* `created_at` (Timestamp) - The time the entry was created or last updated.

---

## ⚙️ Architecture & System Logic

1.  **Room Initialization:** When a user creates a room (`/input`), the system checks if the seed already exists. If not, it inserts the seed and password into the `validatory_list_diary` table.
2.  **Authentication Flow:** Upon logging in (`/user`), the backend queries the database for a matching seed and password. If valid, an Express session is created (`req.session.userId`), and the user is redirected to the protected `/room` dashboard.
3.  **Data Grouping & Rendering:** When loading the `/room` dashboard, the server fetches all diary entries matching the session's `diary_id`. Using JavaScript's `.reduce()` method on the backend, the array of entries is transformed into a grouped object organized by `author_name`. This allows EJS to dynamically generate member tabs and render only the posts belonging to the selected member.
4.  **Security & State Management:** The app uses strict `Cache-Control` headers (`no-store, no-cache, must-revalidate, private`) on protected routes. This ensures that if a user clicks `/logout`, their session is destroyed and they cannot use the browser's back button to view cached sensitive data.

---

## 💻 Local Installation & Setup

Follow these steps to run the Mutual Diary project on your local machine:

**1. Clone the repository**
```bash
git clone [https://github.com/your-username/mutual-diary.git](https://github.com/your-username/mutual-diary.git)
cd mutual-diary
