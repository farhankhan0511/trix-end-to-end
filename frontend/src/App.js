import React, { useEffect, useState } from 'react';
import Leaderboard from './components/Leaderboard';
import api from './services/api';

function App() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        await api.fetchLeaderboard();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="App">
      <h1>TriX Game</h1>
      {loading && <p>Loading...</p>}
      {error && <p>Error: {error}</p>}
      <Leaderboard />
    </div>
  );
}

export default App;