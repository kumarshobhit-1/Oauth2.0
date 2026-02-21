# Google OAuth Authentication Project - Complete Documentation

## Project Overview

This is a **Full-Stack Google OAuth Authentication** project with:
- **Frontend**: React.js + Vite
- **Backend**: Node.js + Express.js
- **Database**: MongoDB

Users can login using their Google account and access a protected Dashboard after authentication.

---

## Project Structure

| Path | Description |
|------|-------------|
| `backend/` | Backend server code |
| `backend/.env` | Environment variables (secret keys) |
| `backend/index.js` | Main server entry point |
| `backend/package.json` | Backend dependencies |
| `backend/controllers/auth.controllers.js` | Google login logic |
| `backend/models/user.model.js` | MongoDB user schema |
| `backend/routes/authRoutes.routes.js` | API routes definition |
| `backend/utils/googleConfig.js` | Google OAuth configuration |
| `frontend/` | Frontend React application |
| `frontend/src/main.jsx` | React entry point |
| `frontend/src/App.jsx` | Main App component with routes |
| `frontend/src/api.js` | API calls configuration |
| `frontend/src/GoogleLogin.jsx` | Google login button component |
| `frontend/src/Dashboard.jsx` | Dashboard page (protected) |
| `frontend/src/RefreshHandler.jsx` | Authentication state handler |
| `frontend/src/PageNotFound.jsx` | 404 error page |

---

## Complete Application Flow Diagram

```mermaid
flowchart TB
    subgraph User["👤 USER (Browser)"]
        A[User opens app]
    end
    
    subgraph Frontend["🖥️ FRONTEND (React + Vite) - localhost:5173"]
        B["/login page<br/>GoogleLogin Component"]
        C["/dashboard page<br/>Dashboard Component"]
        D["/* 404 Page<br/>PageNotFound Component"]
    end
    
    subgraph Google["🔐 GOOGLE OAUTH"]
        E[Google OAuth Popup]
        F[Google User Info API]
    end
    
    subgraph Backend["⚙️ BACKEND (Node.js + Express) - localhost:8080"]
        G["/auth/google Route"]
        H["googleLogin() Controller"]
    end
    
    subgraph Database["🗄️ MONGODB DATABASE"]
        I[(users collection)]
    end
    
    A --> B
    B -->|Click Login with Google| E
    E -->|Returns Auth Code| B
    B -->|Sends code to backend| G
    G --> H
    H -->|Exchange code for token| F
    F -->|Returns user info| H
    H -->|Save/Find user| I
    I -->|User data| H
    H -->|JWT Token + User data| B
    B -->|Store in localStorage| C
    C -->|Display user info| User
```

---

## Step-by-Step Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend (React)
    participant G as Google OAuth
    participant B as Backend (Express)
    participant DB as MongoDB

    U->>F: 1. Open app & Click "Login with Google"
    F->>G: 2. Open Google OAuth Popup
    G->>U: 3. User enters Google credentials
    U->>G: 4. User grants permission
    G->>F: 5. Returns Authorization Code
    F->>B: 6. GET /auth/google?code=xyz123
    B->>G: 7. Exchange code for Access Token
    G->>B: 8. Returns Access Token
    B->>G: 9. GET user info with Access Token
    G->>B: 10. Returns {email, name, picture}
    B->>DB: 11. Find or Create user
    DB->>B: 12. Returns user document
    B->>B: 13. Generate JWT Token
    B->>F: 14. Response {token, user}
    F->>F: 15. Store in localStorage
    F->>U: 16. Redirect to Dashboard
```

---

## Backend Files - Detailed Explanation

### 1. `backend/index.js` - Main Server File

**Purpose**: This is the entry point of the backend application. It sets up the Express server, connects to MongoDB, and configures middleware.

```javascript
require('dotenv').config();
const express = require('express');
const app = express();
const mongoose = require('mongoose');
const PORT = process.env.PORT;
const authRouter = require("./routes/authRoutes.routes.js");
const cors = require('cors');

mongoose.connect(process.env.DB_URL)
    .then(() => {
        console.log("MngoDB is connected...");
    }).catch((err) => {
        console.log('error while mongodb connection : ', err)
    })

app.use(cors());

app.get("/", (req, res) => {
    res.send("your server is running!")
})

app.use("/auth", authRouter);

app.listen(PORT, () => {
    console.log(`server is running on ${PORT}`);
})
```

**Line-by-Line Explanation**:

| Line | Code | Explanation |
|------|------|-------------|
| 1 | `require('dotenv').config()` | Loads environment variables from `.env` file into `process.env` |
| 2 | `const express = require('express')` | Imports Express.js framework for creating web server |
| 3 | `const app = express()` | Creates an Express application instance |
| 4 | `const mongoose = require('mongoose')` | Imports Mongoose ODM for MongoDB operations |
| 5 | `const PORT = process.env.PORT` | Gets port number from environment variables |
| 6 | `const authRouter = require(...)` | Imports authentication routes |
| 7 | `const cors = require('cors')` | Imports CORS middleware for cross-origin requests |
| 9-14 | `mongoose.connect(...)` | Connects to MongoDB database asynchronously |
| 16 | `app.use(cors())` | Enables CORS for all routes (allows frontend to call backend) |
| 18-20 | `app.get("/", ...)` | Defines root route that returns server status |
| 22 | `app.use("/auth", authRouter)` | Mounts auth routes at `/auth` prefix |
| 24-26 | `app.listen(PORT, ...)` | Starts server on specified port |

**Keywords Used**:

| Keyword | Type | Purpose |
|---------|------|---------|
| `require()` | Function | Node.js function to import modules |
| `express()` | Function | Creates Express application |
| `mongoose.connect()` | Method | Establishes MongoDB connection |
| `app.use()` | Method | Adds middleware or routes to Express |
| `app.get()` | Method | Defines HTTP GET route |
| `app.listen()` | Method | Starts HTTP server |
| `process.env` | Object | Contains environment variables |
| `.then()` | Method | Promise success handler |
| `.catch()` | Method | Promise error handler |

---

### 2. `backend/.env` - Environment Variables

**Purpose**: Stores sensitive configuration data that should not be hardcoded in source code.

```env
PORT=8080
GOOGLE_CLIENT_ID='750938233065-xxx.apps.googleusercontent.com'
GOOGLE_SECRET_ID='GOCSPX-xxx'
DB_URL=mongodb://127.0.0.1:27017/url
JWT_SECRET='secretsghgtf'
JWT_TIMEOUT='12h'
```

**Variables Explanation**:

| Variable | Value | Purpose |
|----------|-------|---------|
| `PORT` | 8080 | Server port number |
| `GOOGLE_CLIENT_ID` | Google ID | Identifies your app to Google OAuth |
| `GOOGLE_SECRET_ID` | Secret Key | Secret key for Google OAuth |
| `DB_URL` | MongoDB URI | MongoDB connection string |
| `JWT_SECRET` | Secret string | Key used to sign JWT tokens |
| `JWT_TIMEOUT` | 12h | JWT token expiration time |

---

### 3. `backend/models/user.model.js` - MongoDB User Schema

**Purpose**: Defines the structure of user documents in MongoDB.

```javascript
const { mongoose } = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String
    },
    email: {
        type: String
    },
    image: {
        type: String
    }
});

const Usermodel = mongoose.model('Usermodel', userSchema);
module.exports = Usermodel;
```

**Line-by-Line Explanation**:

| Line | Code | Explanation |
|------|------|-------------|
| 1 | `const { mongoose } = require('mongoose')` | Imports mongoose using destructuring |
| 3-13 | `const userSchema = new mongoose.Schema({...})` | Creates a schema defining document structure |
| 4-6 | `name: { type: String }` | Defines name field as String type |
| 7-9 | `email: { type: String }` | Defines email field as String type |
| 10-12 | `image: { type: String }` | Defines image (profile picture URL) as String |
| 15 | `mongoose.model('Usermodel', userSchema)` | Creates a Model from the schema |
| 16 | `module.exports = Usermodel` | Exports model for use in other files |

**Keywords Used**:

| Keyword | Type | Purpose |
|---------|------|---------|
| `mongoose.Schema` | Class | Defines structure for MongoDB documents |
| `type: String` | Property | Specifies field data type |
| `mongoose.model()` | Method | Creates a Model (factory for documents) |
| `module.exports` | Object | Exports module for CommonJS |

**Schema vs Model**:
- **Schema** = Blueprint/Template (defines structure)
- **Model** = Factory (creates/queries documents)

---

### 4. `backend/routes/authRoutes.routes.js` - API Routes

**Purpose**: Defines URL endpoints and maps them to controller functions.

```javascript
const router = require('express').Router();
const { googleLogin } = require('../controllers/auth.controllers.js');

router.get("/test", (req, res) => {
    res.send("test pass")
});

router.get('/google', googleLogin);

module.exports = router;
```

**Line-by-Line Explanation**:

| Line | Code | Explanation |
|------|------|-------------|
| 1 | `require('express').Router()` | Creates a new Express Router instance |
| 2 | `const { googleLogin } = require(...)` | Imports googleLogin controller function |
| 4-6 | `router.get("/test", ...)` | Test route - returns "test pass" |
| 8 | `router.get('/google', googleLogin)` | Main route - calls googleLogin controller |
| 10 | `module.exports = router` | Exports router for mounting in main app |

**Routes Summary**:

| Full Route | Method | Handler | Purpose |
|------------|--------|---------|---------|
| `/auth/test` | GET | Inline function | Testing endpoint |
| `/auth/google` | GET | googleLogin | Google OAuth callback handler |

---

### 5. `backend/utils/googleConfig.js` - Google OAuth Configuration

**Purpose**: Configures Google OAuth2 client with credentials.

```javascript
const { google } = require('googleapis');

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_SECRET_ID = process.env.GOOGLE_SECRET_ID;

exports.oauth2client = new google.auth.OAuth2(
    GOOGLE_CLIENT_ID,
    GOOGLE_SECRET_ID,
    'postmessage'
);
```

**Line-by-Line Explanation**:

| Line | Code | Explanation |
|------|------|-------------|
| 1 | `const { google } = require('googleapis')` | Imports Google APIs library |
| 3 | `const GOOGLE_CLIENT_ID = ...` | Gets Client ID from environment |
| 4 | `const GOOGLE_SECRET_ID = ...` | Gets Secret from environment |
| 6-10 | `new google.auth.OAuth2(...)` | Creates OAuth2 client instance |
| 7 | First parameter | Your application's Client ID |
| 8 | Second parameter | Your application's Secret Key |
| 9 | `'postmessage'` | Special redirect URI for popup-based OAuth |

**OAuth2 Client**: Object that handles all OAuth operations (token exchange, credentials management).

---

### 6. `backend/controllers/auth.controllers.js` - Main Login Logic

**Purpose**: Contains the core authentication logic for Google OAuth.

```javascript
const Usermodel = require("../models/user.model.js");
const { oauth2client } = require("../utils/googleConfig.js");
const jwt = require('jsonwebtoken');
const axios = require('axios');

const googleLogin = async (req, res) => {
    try {
        // Step 1: Get authorization code from URL query
        const { code } = req.query;
        
        // Step 2: Exchange code for access token
        const googleRes = await oauth2client.getToken(code);
        oauth2client.setCredentials(googleRes.tokens);

        // Step 3: Get user info from Google API
        const userRes = await axios.get(
            `https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${googleRes.tokens.access_token}`
        );
        
        // Step 4: Extract user data
        const { email, name, picture } = userRes.data;
        
        // Step 5: Check if user exists in database
        let user = await Usermodel.findOne({ email });
        
        // Step 6: Create new user if not exists
        if (!user) {
            user = await Usermodel.create({
                name,
                email,
                image: picture
            });
        }

        // Step 7: Generate JWT token
        const { _id } = user;
        const token = jwt.sign(
            { _id, email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_TIMEOUT }
        );
        
        // Step 8: Send success response
        return res.status(200).json({
            message: 'success',
            token,
            user
        });
    } catch (error) {
        console.error("Google login error:", error);
        res.status(500).json({
            message: 'Internal server error',
            error: error.message
        });
    }
};

module.exports = { googleLogin };
```

**Function Flow Diagram**:

```mermaid
flowchart TD
    A[googleLogin called] --> B[Extract code from req.query]
    B --> C[Exchange code for tokens<br/>oauth2client.getToken]
    C --> D[Get user info from Google<br/>axios.get userinfo API]
    D --> E[Extract email, name, picture]
    E --> F{User exists in DB?}
    F -->|Yes| G[Use existing user]
    F -->|No| H[Create new user<br/>Usermodel.create]
    G --> I[Generate JWT token<br/>jwt.sign]
    H --> I
    I --> J[Send response<br/>token + user data]
    
    style A fill:#e1f5fe
    style J fill:#c8e6c9
```

**Line-by-Line Explanation**:

| Line | Code | Purpose |
|------|------|---------|
| 1-4 | Imports | Import required modules (User model, OAuth client, JWT, Axios) |
| 6 | `async (req, res)` | Async function to handle request/response |
| 9 | `req.query` | Object containing URL query parameters (?code=xyz) |
| 12 | `oauth2client.getToken(code)` | Exchanges auth code for access/refresh tokens |
| 13 | `setCredentials()` | Saves tokens in OAuth client for future use |
| 16-18 | `axios.get(...)` | HTTP GET request to Google User Info API |
| 21 | Destructuring | Extracts email, name, picture from response |
| 24 | `Usermodel.findOne()` | MongoDB query to find user by email |
| 27-32 | `Usermodel.create()` | Creates new user document if not found |
| 36-40 | `jwt.sign()` | Creates JWT token with user data |
| 43-47 | `res.status(200).json()` | Sends JSON response with 200 status |
| 49-54 | `catch (error)` | Error handling block |

**Keywords Used**:

| Keyword | Type | Purpose |
|---------|------|---------|
| `async` | Keyword | Declares asynchronous function |
| `await` | Keyword | Waits for Promise to resolve |
| `try/catch` | Statement | Error handling |
| `req.query` | Object | Contains URL query parameters |
| `const { code } = req.query` | Destructuring | Extracts `code` property |
| `oauth2client.getToken()` | Method | Exchanges auth code for tokens |
| `axios.get()` | Method | Makes HTTP GET request |
| `Usermodel.findOne()` | Method | Finds one document in MongoDB |
| `Usermodel.create()` | Method | Creates new document in MongoDB |
| `jwt.sign()` | Method | Creates signed JWT token |
| `res.status().json()` | Method chain | Sets HTTP status and sends JSON |

**JWT Token Structure**:
```
Header.Payload.Signature
eyJhbGci.eyJfaWQi.SflKxwRJ
```
- **Header**: Algorithm info
- **Payload**: User data (_id, email)
- **Signature**: Verification hash

---

## Frontend Files - Detailed Explanation

### 1. `frontend/src/main.jsx` - React Entry Point

**Purpose**: Entry point that mounts React application to the DOM.

```javascript
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

**Line-by-Line Explanation**:

| Line | Code | Purpose |
|------|------|---------|
| 1 | `import { StrictMode }` | Imports React StrictMode for development warnings |
| 2 | `import { createRoot }` | React 18 API for rendering |
| 3 | `import './index.css'` | Imports global CSS styles |
| 4 | `import App` | Imports main App component |
| 6 | `document.getElementById('root')` | Gets root div from index.html |
| 6 | `createRoot(...).render()` | Creates React root and renders app |
| 7 | `<StrictMode>` | Wrapper for additional development checks |
| 8 | `<App />` | Main application component |

---

### 2. `frontend/src/App.jsx` - Main App Component

**Purpose**: Root component that sets up routing and authentication state.

```javascript
import './App.css';
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import GoogleLogin from './GoogleLogin';
import Dashboard from './Dashboard';
import PageNotFound from './PageNotFound';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { useState } from 'react';
import RefreshHandler from './RefreshHandler';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  const GoogleAuthWrapper = () => {
    return (
      <GoogleOAuthProvider clientId='750938233065-xxx.apps.googleusercontent.com'>
        <GoogleLogin />
      </GoogleOAuthProvider>
    );
  };

  const PrivateRoute = ({ element }) => {
    return isAuthenticated ? element : <Navigate to={"/login"} />;
  };
  
  return (
    <BrowserRouter>
      <RefreshHandler setIsAuthenticated={setIsAuthenticated} />
      <Routes>
        <Route path="/login" element={<GoogleAuthWrapper />} />
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/dashboard" element={<PrivateRoute element={<Dashboard />} />} />
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

**Component Flow Diagram**:

```mermaid
flowchart TD
    subgraph App["App Component"]
        A[BrowserRouter] --> B[RefreshHandler]
        A --> C[Routes]
        C --> D["/ → Redirect to /login"]
        C --> E["/login → GoogleAuthWrapper"]
        C --> F["/dashboard → PrivateRoute"]
        C --> G["/* → PageNotFound"]
        
        E --> H[GoogleOAuthProvider]
        H --> I[GoogleLogin]
        
        F --> J{isAuthenticated?}
        J -->|Yes| K[Dashboard]
        J -->|No| L[Redirect to /login]
    end
    
    style A fill:#e3f2fd
    style K fill:#c8e6c9
    style L fill:#ffcdd2
```

**Functions Explained**:

| Function | Purpose | Parameters | Returns |
|----------|---------|------------|---------|
| `GoogleAuthWrapper` | Wraps GoogleLogin with OAuth Provider | None | JSX with provider |
| `PrivateRoute` | Protects routes - redirects if not authenticated | `{ element }` | Component or Navigate |

**Keywords Used**:

| Keyword | Type | Purpose |
|---------|------|---------|
| `useState` | React Hook | Creates state variable `isAuthenticated` |
| `BrowserRouter` | Component | Enables client-side routing |
| `Routes` | Component | Container for Route components |
| `Route` | Component | Maps URL path to component |
| `Navigate` | Component | Programmatic navigation/redirect |
| `GoogleOAuthProvider` | Component | Provides OAuth context to children |

**Routes Summary**:

| Path | Component | Access Type |
|------|-----------|-------------|
| `/` | Redirect to `/login` | Public |
| `/login` | GoogleAuthWrapper | Public |
| `/dashboard` | Dashboard (via PrivateRoute) | Protected |
| `*` | PageNotFound | Public |

---

### 3. `frontend/src/GoogleLogin.jsx` - Login Button Component

**Purpose**: Renders Google login button and handles OAuth callback.

```javascript
import React from "react";
import { useGoogleLogin } from '@react-oauth/google';
import { googleAuth } from './api';
import { useNavigate } from 'react-router-dom';

function GoogleLogin() {
    const navigate = useNavigate();
    
    const responseGoogle = async (authResult) => {
        try {
            if (authResult['code']) {
                const result = await googleAuth(authResult['code']);
                const { email, name, image } = result.data.user;
                const token = result.data.token;
                const obj = { email, name, image, token };
                localStorage.setItem('user-info', JSON.stringify(obj));
                navigate("/dashboard");
            }
        } catch (error) {
            console.error("Error while requesting google code : ", error);
        }
    };

    const googleLogin = useGoogleLogin({
        onSuccess: responseGoogle,
        onError: responseGoogle,
        flow: 'auth-code'
    });
    
    return (
        <div className="App">
            <button onClick={googleLogin}>Login with Google</button>
        </div>
    );
}

export default GoogleLogin;
```

**Component Flow Diagram**:

```mermaid
flowchart TD
    A[User clicks button] --> B[googleLogin called]
    B --> C[Google OAuth Popup opens]
    C --> D[User logs in with Google]
    D --> E[responseGoogle receives code]
    E --> F[googleAuth API call to backend]
    F --> G[Backend returns token + user]
    G --> H[Store in localStorage]
    H --> I[Navigate to /dashboard]
    
    style A fill:#fff3e0
    style I fill:#c8e6c9
```

**Functions Explained**:

| Function | Purpose | Parameters | What it does |
|----------|---------|------------|--------------|
| `responseGoogle` | Handles OAuth callback | `authResult` object | Sends code to backend, stores response, redirects |
| `googleLogin` | Initiates OAuth flow | None | Opens Google popup |

**Keywords Used**:

| Keyword | Type | Purpose |
|---------|------|---------|
| `useNavigate` | Hook | Returns navigation function |
| `useGoogleLogin` | Hook | Configures Google OAuth login |
| `async/await` | Keywords | Handle asynchronous operations |
| `localStorage.setItem` | Browser API | Stores data in browser storage |
| `JSON.stringify` | Method | Converts object to JSON string |
| `flow: 'auth-code'` | Config | Uses authorization code flow (recommended) |

---

### 4. `frontend/src/api.js` - API Configuration

**Purpose**: Configures Axios for API calls to backend.

```javascript
import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8080/auth'
});

export const googleAuth = (code) => api.get(`/google?code=${code}`);
```

**Explanation**:

| Line | Code | Purpose |
|------|------|---------|
| 1 | `import axios` | Import HTTP client library |
| 3-5 | `axios.create({...})` | Create Axios instance with base URL |
| 4 | `baseURL` | All requests will prepend this URL |
| 7 | `googleAuth` | Function that calls `/auth/google` endpoint |

**API Call Flow**:
```
googleAuth("xyz123")
    ↓
api.get(`/google?code=xyz123`)
    ↓
GET http://localhost:8080/auth/google?code=xyz123
    ↓
Backend processes and responds
```

---

### 5. `frontend/src/Dashboard.jsx` - Protected Page

**Purpose**: Displays user information after successful login.

```javascript
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
    const [userInfo, setUserInfo] = useState(null);
    const navigate = useNavigate();
    
    useEffect(() => {
        const data = localStorage.getItem('user-info');
        const userData = JSON.parse(data);
        setUserInfo(userData);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('user-info');
        navigate('/login');
    };
    
    return (
        <div>
            <h1>Dashboard</h1>
            <h2>Welcome to URL shortner {userInfo?.name}</h2>
            <h3>Email : {userInfo?.email}</h3>
            <img src={userInfo?.image} alt={userInfo?.email} />
            <br />
            <button onClick={handleLogout}>logout</button>
        </div>
    );
}

export default Dashboard;
```

**Component Flow Diagram**:

```mermaid
flowchart TD
    A[Component Mounts] --> B[useEffect runs]
    B --> C[Get data from localStorage]
    C --> D[Parse JSON to object]
    D --> E[Set userInfo state]
    E --> F[Render user data]
    
    G[User clicks Logout] --> H[Remove from localStorage]
    H --> I[Navigate to /login]
    
    style A fill:#e3f2fd
    style F fill:#c8e6c9
    style I fill:#ffcdd2
```

**Functions Explained**:

| Function | Purpose | When it runs |
|----------|---------|--------------|
| `useEffect` callback | Loads user data from localStorage | On component mount (empty dependency array) |
| `handleLogout` | Clears storage and redirects | When logout button clicked |

**Keywords Used**:

| Keyword | Type | Purpose |
|---------|------|---------|
| `useState` | Hook | Creates `userInfo` state variable |
| `useEffect` | Hook | Runs side effect on mount |
| `useNavigate` | Hook | Returns navigation function |
| `localStorage.getItem` | Browser API | Retrieves stored data |
| `localStorage.removeItem` | Browser API | Deletes stored data |
| `JSON.parse` | Method | Converts JSON string to object |
| `?.` | Optional Chaining | Safely access nested properties |

---

### 6. `frontend/src/RefreshHandler.jsx` - Auth State Handler

**Purpose**: Persists authentication state across page refreshes.

```javascript
import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

function RefreshHandler({ setIsAuthenticated }) {
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const data = localStorage.getItem('user-info');
        const token = JSON.parse(data)?.token;
        if (token) {
            setIsAuthenticated(true);
            if (location.pathname === '/' || location.pathname === '/login') {
                navigate('/dashboard', { replace: false });
            }
        }
    }, [location, navigate, setIsAuthenticated]);
    
    return null;
}

export default RefreshHandler;
```

**Component Flow Diagram**:

```mermaid
flowchart TD
    A[Page Load/Refresh] --> B[RefreshHandler runs]
    B --> C[Check localStorage for token]
    C --> D{Token exists?}
    D -->|Yes| E[setIsAuthenticated true]
    D -->|No| F[User stays unauthenticated]
    E --> G{On /login or /?}
    G -->|Yes| H[Redirect to /dashboard]
    G -->|No| I[Stay on current page]
    
    style D fill:#fff3e0
    style H fill:#c8e6c9
```

**Keywords Used**:

| Keyword | Type | Purpose |
|---------|------|---------|
| `useEffect` | Hook | Runs on location change |
| `useLocation` | Hook | Gets current URL path |
| `useNavigate` | Hook | Navigation function |
| `setIsAuthenticated` | Prop | Updates parent's auth state |
| `return null` | Return | Component renders nothing |

---

### 7. `frontend/src/PageNotFound.jsx` - 404 Page

**Purpose**: Displays 404 error for invalid routes.

```javascript
import React from 'react';
import { useNavigate } from 'react-router-dom';

function PageNotFound() {
    const navigate = useNavigate();
    
    return (
        <div>
            <h2>404 Page Not Found</h2>
            <button onClick={() => navigate('/login')}>Login</button>
        </div>
    );
}

export default PageNotFound;
```

---

## Complete Data Flow Diagram

```mermaid
flowchart TD
    subgraph Step1["STEP 1: User Initiates Login"]
        A[User clicks Login with Google]
    end
    
    subgraph Step2["STEP 2: Google OAuth"]
        B[Google Popup Opens]
        C[User authenticates]
        D[Google returns Auth Code]
    end
    
    subgraph Step3["STEP 3: Frontend Processing"]
        E[responseGoogle receives code]
        F[Call googleAuth API]
    end
    
    subgraph Step4["STEP 4: Backend Processing"]
        G[Route: /auth/google]
        H[Controller: googleLogin]
        I[Exchange code for token]
        J[Get user info from Google]
        K[Save/Find user in MongoDB]
        L[Generate JWT]
        M[Send response]
    end
    
    subgraph Step5["STEP 5: Frontend Storage"]
        N[Receive token + user]
        O[Store in localStorage]
        P[Navigate to Dashboard]
    end
    
    subgraph Step6["STEP 6: Dashboard"]
        Q[Load data from localStorage]
        R[Display user info]
    end
    
    A --> B --> C --> D --> E --> F --> G --> H
    H --> I --> J --> K --> L --> M --> N --> O --> P --> Q --> R
    
    style A fill:#fff3e0
    style R fill:#c8e6c9
```

---

## Keywords & Concepts Glossary

### JavaScript/Node.js Keywords

| Keyword | Description | Example |
|---------|-------------|---------|
| `require()` | Imports CommonJS modules | `const express = require('express')` |
| `module.exports` | Exports module | `module.exports = router` |
| `async` | Declares async function | `async (req, res) => {}` |
| `await` | Waits for Promise | `await User.findOne()` |
| `try/catch` | Error handling | `try {} catch(err) {}` |
| `const/let` | Variable declaration | `const name = 'John'` |
| `=>` | Arrow function | `(x) => x * 2` |
| `{...}` | Destructuring | `const {name} = obj` |
| `` `${}` `` | Template literal | `` `Hello ${name}` `` |

### React Keywords

| Keyword | Description | Example |
|---------|-------------|---------|
| `useState` | State management hook | `const [x, setX] = useState(0)` |
| `useEffect` | Side effect hook | `useEffect(() => {}, [])` |
| `useNavigate` | Navigation hook | `navigate('/home')` |
| `useLocation` | Location hook | `location.pathname` |
| `props` | Component properties | `function Comp({name})` |
| `JSX` | JavaScript XML syntax | `<div>Hello</div>` |

### Express.js Keywords

| Keyword | Description | Example |
|---------|-------------|---------|
| `app.use()` | Add middleware | `app.use(cors())` |
| `app.get()` | Define GET route | `app.get('/', handler)` |
| `router.get()` | Router GET route | `router.get('/api', ...)` |
| `req.query` | URL query params | `req.query.code` |
| `res.json()` | Send JSON | `res.json({data})` |
| `res.status()` | Set HTTP status | `res.status(200)` |

### MongoDB/Mongoose Keywords

| Keyword | Description | Example |
|---------|-------------|---------|
| `mongoose.Schema` | Define structure | `new Schema({...})` |
| `mongoose.model()` | Create model | `model('User', schema)` |
| `Model.findOne()` | Find document | `User.findOne({email})` |
| `Model.create()` | Create document | `User.create({...})` |
| `mongoose.connect()` | Connect to DB | `connect(url)` |

### OAuth & JWT Keywords

| Keyword | Description |
|---------|-------------|
| `OAuth 2.0` | Authorization framework |
| `Authorization Code` | Code from Google after user login |
| `Access Token` | Token to access Google APIs |
| `JWT` | JSON Web Token for session |
| `jwt.sign()` | Create JWT |
| `jwt.verify()` | Validate JWT |

---

## How to Run This Project

### Prerequisites
- Node.js (v16+)
- MongoDB (running locally or Atlas)
- Google Cloud Console account with OAuth credentials

### Step 1: Backend Setup
```bash
cd backend
npm install
npm start
```

### Step 2: Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Step 3: Access
- Frontend: http://localhost:5173
- Backend: http://localhost:8080

---

## Security Features

| Feature | Implementation | Purpose |
|---------|---------------|---------|
| OAuth 2.0 | Google handles authentication | User passwords never touch our server |
| JWT Tokens | Signed with secret key | Stateless session management |
| Environment Variables | `.env` file | Secrets not in source code |
| CORS | `cors()` middleware | Control allowed origins |
| Protected Routes | `PrivateRoute` component | Restrict access to authenticated users |
| Token Expiry | 12 hours | Limits token lifetime |

---

## Summary

This project implements a **Google OAuth 2.0 authentication system** with:

| Component | Technology | Responsibility |
|-----------|------------|----------------|
| Frontend | React + Vite | User interface, OAuth flow initiation |
| Backend | Express.js | API endpoints, token exchange, JWT |
| Database | MongoDB | User data persistence |
| Auth | Google OAuth | Third-party authentication |

**Main Features**:
- Google OAuth 2.0 login
- JWT-based session management  
- Protected routes
- Persistent login (localStorage)
- Logout functionality

---

*Documentation created for learning purposes*
