"use client";
import { useState, useEffect, useRef } from "react";

export default function Home() {

  const [coins, setCoins] = useState(0);
  const [tasks, setTasks] = useState([]);
  const [screen, setScreen] = useState("dashboard");
  const [taskName, setTaskName] = useState("");
  const [reward, setReward] = useState("");

  // ✅ GPS STATES
  const [tracking, setTracking] = useState(false);
  const [distance, setDistance] = useState(0); // meters
  const watchId = useRef(null);
  const lastPosition = useRef(null);

  // LOAD STORAGE
  useEffect(() => {
    const c = localStorage.getItem("coins");
    const t = localStorage.getItem("tasks");
    if (c) setCoins(JSON.parse(c));
    if (t) setTasks(JSON.parse(t));
  }, []);

  const save = (c, t) => {
    localStorage.setItem("coins", JSON.stringify(c));
    localStorage.setItem("tasks", JSON.stringify(t));
  };

  const completeTask = (name, value) => {
    const newCoins = coins + value;
    const newTasks = [...tasks, { name, value }];
    setCoins(newCoins);
    setTasks(newTasks);
    save(newCoins, newTasks);
    alert("🎉 Task Completed!");
  };

  // ✅ DISTANCE CALCULATION (meters)
  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI/180;
    const dLon = (lon2 - lon1) * Math.PI/180;

    const a =
      Math.sin(dLat/2)**2 +
      Math.cos(lat1*Math.PI/180) *
      Math.cos(lat2*Math.PI/180) *
      Math.sin(dLon/2)**2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // ✅ START WALK
  const startTracking = () => {
    if (!navigator.geolocation) {
      alert("GPS not supported");
      return;
    }

    setDistance(0);
    setTracking(true);

    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;

        if (lastPosition.current) {
          const d = getDistance(
            lastPosition.current.lat,
            lastPosition.current.lng,
            latitude,
            longitude
          );

          setDistance(prev => {
            const newDist = prev + d;

            // 1 coin per 100 meters
            const earned = Math.floor(newDist / 100) - Math.floor(prev / 100);
            if (earned > 0) {
              setCoins(c => c + earned);
            }

            return newDist;
          });
        }

        lastPosition.current = { lat: latitude, lng: longitude };
      },
      (err) => console.log(err),
      { enableHighAccuracy: true }
    );
  };

  // ✅ STOP WALK
  const stopTracking = () => {
    navigator.geolocation.clearWatch(watchId.current);
    setTracking(false);

    alert(`You walked ${(distance/1000).toFixed(2)} km`);
  };

  // 🎨 STYLES
  const card = {
    background: "white",
    padding: "15px",
    borderRadius: "16px",
    margin: "10px 0",
    boxShadow: "0 6px 15px rgba(0,0,0,0.1)",
    color: "#1B5E20"
  };

  const btn = {
    background: "#2E7D32",
    color: "white",
    padding: "10px 15px",
    border: "none",
    borderRadius: "10px",
    margin: "5px",
    cursor: "pointer"
  };

  // DASHBOARD
  const Dashboard = () => (
    <div>
      <h2>🌱 Dashboard</h2>

      <div style={card}>
        <h3>💰 Wallet</h3>
        <p>{coins} Green Coins</p>
      </div>

      <div style={card}>
        <button style={btn} onClick={()=>setScreen("tasks")}>Tasks</button>
        <button style={btn} onClick={()=>setScreen("market")}>Marketplace</button>
        <button style={btn} onClick={()=>setScreen("profile")}>Profile</button>
      </div>
    </div>
  );

  // TASKS
  const Tasks = () => (
    <div>
      <h2>🌱 Activities</h2>

      <div style={card}>
        <h3>🚶 Walking Tracker</h3>

        <p>Distance: {(distance/1000).toFixed(2)} km</p>

        {!tracking ? (
          <button style={btn} onClick={startTracking}>
            Start Walk
          </button>
        ) : (
          <button style={btn} onClick={stopTracking}>
            Stop Walk
          </button>
        )}
      </div>

      <button style={btn} onClick={()=>completeTask("Cycling",3)}>🚴 Cycling</button>
      <button style={btn} onClick={()=>completeTask("Recycling",5)}>♻️ Recycling</button>
      <button style={btn} onClick={()=>completeTask("Tree Plantation",8)}>🌳 Tree</button>

      <br/>
      <button style={btn} onClick={()=>setScreen("dashboard")}>⬅ Back</button>
    </div>
  );

  const Marketplace = () => (
    <div>
      <h2>🛒 Marketplace</h2>
      <button style={btn} onClick={()=>setScreen("dashboard")}>⬅ Back</button>
    </div>
  );

  const Profile = () => (
    <div>
      <h2>👤 Profile</h2>
      <p>Total Coins: {coins}</p>
      <button style={btn} onClick={()=>setScreen("dashboard")}>⬅ Back</button>
    </div>
  );

  return (
    <div style={{
      background:"#F1F8E9",
      minHeight:"100vh",
      padding:"20px",
      fontFamily:"Arial"
    }}>
      <h1>🌱 Green Currency</h1>

      {screen==="dashboard" && <Dashboard/>}
      {screen==="tasks" && <Tasks/>}
      {screen==="market" && <Marketplace/>}
      {screen==="profile" && <Profile/>}
    </div>
  );
}