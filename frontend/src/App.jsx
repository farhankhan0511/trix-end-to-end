import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import api from './services/api';
import Leaderboard from './components/Leaderboard';
import { useEffect } from 'react';

function App() {
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState(null);
   
   useEffect(() => {
     const fetchData = async () => {
       try {
         await api.getLeaderboard();
       } catch (err) {
         setError(err.message);
       } finally {
         setLoading(false);
       }
     };
 
     fetchData();
   }, []);
 

  return (
    <>
          <div className="App">
      <h1>TriX Game</h1>
      {loading && <p>Loading...</p>}
      {error && <p>Error: {error}</p>}
      <Leaderboard />
    </div>
    </>
  )
}

export default App
