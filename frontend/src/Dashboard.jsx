import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
function Dashboard() {
    const [userInfo, setUserInfo] = useState(null);
    const navigate = useNavigate();
    useEffect(() =>{
        const data = localStorage.getItem('user-info');
        const userData = JSON.parse(data);
        setUserInfo(userData);
    },[]);

    const handleLogout = () => {
        localStorage.removeItem('user-info');
        navigate('/login');
    }
    return (
        <div>
            <h1>Dashboard</h1>
            <h2>Welcome to URL shortner {userInfo?.name}</h2>
            <h3>Email : {userInfo?.email}</h3>
            <img src={userInfo?.image} alt={userInfo?.email} />
            <br />
            <button onClick={handleLogout}>logout</button>
        </div>

    )
}
export default Dashboard