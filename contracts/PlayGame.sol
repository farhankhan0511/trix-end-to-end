// filepath: trix-end-to-end/contracts/PlayGame.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract PlayGame {
    struct Match {
        address player1;
        address player2;
        uint256 stake;
        uint256 result; // 0: pending, 1: player1 wins, 2: player2 wins
        bool exists;
    }

    mapping(uint256 => Match) public matches;
    uint256 public matchCount;

    event MatchCreated(uint256 matchId, address player1, address player2, uint256 stake);
    event MatchResultCommitted(uint256 matchId, uint256 result);
    event StakeRefunded(uint256 matchId, address player);

    function createMatch(address _player2, uint256 _stake) external {
        matchCount++;
        matches[matchCount] = Match(msg.sender, _player2, _stake, 0, true);
        emit MatchCreated(matchCount, msg.sender, _player2, _stake);
    }

    function commitResult(uint256 _matchId, uint256 _result) external {
        require(matches[_matchId].exists, "Match does not exist");
        require(matches[_matchId].result == 0, "Result already committed");
        matches[_matchId].result = _result;
        emit MatchResultCommitted(_matchId, _result);
    }

    function refundStake(uint256 _matchId) external {
        require(matches[_matchId].exists, "Match does not exist");
        require(matches[_matchId].result == 0, "Cannot refund after result is committed");
        
        address player = msg.sender;
        require(player == matches[_matchId].player1 || player == matches[_matchId].player2, "Not a participant");

        // Logic to refund the stake would go here

        emit StakeRefunded(_matchId, player);
    }
}