import axios from 'axios';

const API_BASE_URL = 'http://localhost:4000'; // Adjust the base URL as needed

export const purchaseTokens = async (amount) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/purchase`, { amount });
        return response.data;
    } catch (error) {
        throw new Error('Error purchasing tokens: ' + error.message);
    }
};

export const createMatch = async (stakeAmount) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/matches`, { stakeAmount });
        return response.data;
    } catch (error) {
        throw new Error('Error creating match: ' + error.message);
    }
};

export const submitMatchResult = async (matchId, result) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/matches/${matchId}/result`, { result });
        return response.data;
    } catch (error) {
        throw new Error('Error submitting match result: ' + error.message);
    }
};

export const getLeaderboard = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/leaderboard`);
        return response.data;
    } catch (error) {
        throw new Error('Error fetching leaderboard: ' + error.message);
    }
};

// ✅ Default export for easier imports
export default {
    purchaseTokens,
    createMatch,
    submitMatchResult,
    getLeaderboard
};
