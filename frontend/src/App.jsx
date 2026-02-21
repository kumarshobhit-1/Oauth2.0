import './App.css'
import {BrowserRouter, Route, Routes, Navigate} from 'react-router-dom';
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
      <GoogleOAuthProvider clientId='750938233065-anu2fjq60i85pmga7g8rln7gt9rp8go4.apps.googleusercontent.com'>
        <GoogleLogin />
      </GoogleOAuthProvider>
    )
  }

  const PrivateRoute = ({element}) =>{
    return isAuthenticated ? element : <Navigate to={"/login"} />;
  }
  return (
    <BrowserRouter>
    <RefreshHandler setIsAuthenticated={setIsAuthenticated}/>
      <Routes>
        <Route path="/login" element={<GoogleAuthWrapper />}/>
        <Route path="/" element={<Navigate to="/login" />}/>
        <Route path="/dashboard" element={<PrivateRoute element={<Dashboard/>} />}/>
        <Route path="*" element={<PageNotFound />}/>
      </Routes>
    </BrowserRouter>
  )
}

export default App
