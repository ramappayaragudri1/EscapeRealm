# 🌌 EscapeRealm

**EscapeRealm** is a full-stack, web-based 2D platformer survival game built with the Phaser 3 game engine, featuring a cyberpunk aesthetic, multiple engaging game modes, and a complete backend for player authentication and progress tracking.

---

## 🎮 Features

- **User Authentication:** Secure login and registration system to save your player progress and coin balance.
- **Dynamic Game Modes:**
  - **Single Player:** Face 5 increasingly difficult sectors, bypassing firewalls and system purges.
  - **AI Co-Op:** Team up with an advanced assistive AI to overcome challenging puzzles and survive.
  - **AI vs You:** Race against an intelligent AI opponent in a high-stakes competition.
- **In-Game Economy:** Earn coins by completing levels and use them in the Shop to unlock upgrades (e.g., Quantum Booster, Cyber Shield, Neon Drive Core).
- **Modern Cyberpunk UI:** A responsive, neon-infused user interface with interactive menus, modal overlays, and immersive styling.
- **Persistent Progress:** All your achievements and coins are saved in real-time to the MongoDB cloud database.

---

## 🛠️ Technologies Used

### Frontend
- **HTML5 & CSS3:** For the immersive, cyberpunk-styled user interface.
- **Vanilla JavaScript (ES6+):** Handling UI interactions and API calls.
- **Phaser 3 Engine:** Powering the core 2D gameplay, physics, and rendering.
- **FontAwesome & Google Fonts:** Providing high-quality icons and pixel-perfect typography.

### Backend
- **Node.js & Express.js:** A robust and lightweight server architecture to handle REST API requests.
- **MongoDB (Atlas):** NoSQL cloud database used to store player credentials, login history, and coin balances.
- **CORS & dotenv:** For secure cross-origin resource sharing and environment variable management.

---

## 📁 Project Structure

```
EscapeRealm/
├── index.html          # Main entry point, contains the UI layout, menus, and auth logic
├── style.css           # Styling for the web interface (cyberpunk theme, animations)
├── game.js             # Phaser 3 game configuration and initialization logic
├── scenes/             # Directory containing Phaser game scenes
│   ├── GameplayScene.js  # Core logic for Single Player mode
│   ├── AICoopScene.js    # Core logic for AI Co-Op mode
│   └── AIRaceScene.js    # Core logic for Player vs AI mode
├── assets/             # Images, sprites, background tracks, and other media
├── backend/            # Backend server directory
│   ├── server.js       # Express server entry point, MongoDB connection, and API routes
│   ├── package.json    # Backend dependencies (express, mongodb, cors, dotenv)
│   └── .env            # Environment variables (MongoDB URI, Port)
└── README.md           # Project documentation
```

---

## 🔄 Workflow & Architecture

1. **User Access:** The player accesses `index.html`. They are greeted by the authentication wrapper.
2. **Authentication:** The player logs in or signs up. `index.html` makes a `POST` request to the backend (`/login` or `/signup`).
3. **Database Interaction:** The Node.js `server.js` processes the request, communicating with the MongoDB Atlas cluster to verify or store user data.
4. **Game Initialization:** Upon successful login, the UI hides the auth screens and reveals the Main Menu. The player's coin balance is fetched and displayed.
5. **Mode Selection:** The player selects a game mode (Single Player, AI Co-Op, etc.) and a level.
6. **Engine Boot:** `game.js` initializes the Phaser 3 canvas dynamically and loads the corresponding scene from the `scenes/` folder based on the chosen mode.
7. **Gameplay & Progression:** As the player completes levels, their score/coins update. The frontend sends `POST /update-coins` to the backend to keep progress synced in the database.

---

## 🚀 How to Run Locally

### 1. Clone the repository
```bash
git clone https://github.com/YourUsername/EscapeRealm.git
cd EscapeRealm
```

### 2. Setup the Backend
Navigate to the backend directory:
```bash
cd backend
```
Install dependencies:
```bash
npm install
```
Start the server:
```bash
npm start
```
*The server will run on `http://localhost:5000`.*
> 💡 **No MongoDB setup required!** The backend is built with a smart database engine that automatically falls back to a local JSON file (`local_users.json`) if no `MONGO_URI` is supplied in your environment variables.

### 3. Setup the Frontend
Because the frontend uses ES6 Modules (for Phaser scenes), you need to serve the root directory through a local web server (opening the file directly via `file://` will cause CORS errors).

You can use a simple tool like `Live Server` in VS Code, Python, or standard Node static server:
```bash
# Go back to the root directory
cd ..

# Run a local python server
python -m http.server 8000
```
Then, open your browser and go to `http://localhost:8000`.

---

## 💻 Running in VS Code (Automated One-Click)

The repository comes pre-packaged with VS Code configurations (`.vscode/tasks.json` and `.vscode/launch.json`) to run the entire stack with a single action:

### Method A: Running Concurrently (Ctrl+Shift+B)
1. Open the project folder in VS Code.
2. Press **`Ctrl+Shift+B`** (or go to `Terminal` -> `Run Build Task...`).
3. Select **`Run Full Stack (Backend + Frontend)`**.
4. Both the backend API and frontend web servers will run concurrently in background terminal panels!

### Method B: Launching & Debugging (F5)
1. Go to the **Run & Debug** pane (`Ctrl+Shift+D`).
2. Select **`Launch Chrome (Game UI)`** or **`Launch Edge (Game UI)`**.
3. Press **`F5`** to launch and automatically serve the game.

---

## 👨‍💻 Developers

- **RAMAPPA YARAGUDRI** - Lead Project Architect & Systems Director (DevOps, Infrastructure Automation, Offline Resilience & DB Strategy)
