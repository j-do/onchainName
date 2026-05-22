// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title NameRegistry
 * @notice Register your on-chain name and bio. First come, first served.
 */
contract NameRegistry {
    event NameRegistered(address indexed owner, string name, uint256 timestamp);
    event ProfileUpdated(address indexed owner, string bio, string avatar);

    struct Profile {
        address owner;
        string name;
        string bio;
        string avatar;    // URL or IPFS hash
        uint256 registeredAt;
        uint256 updatedAt;
    }

    mapping(string => address) public nameToAddress;
    mapping(address => Profile) public profiles;
    string[] public allNames;
    uint256 public totalRegistered;

    function register(string calldata name, string calldata bio, string calldata avatar) external {
        require(bytes(name).length >= 3, "Name too short (min 3 chars)");
        require(bytes(name).length <= 32, "Name too long (max 32 chars)");
        require(nameToAddress[name] == address(0), "Name already taken");
        require(bytes(profiles[msg.sender].name).length == 0, "Already registered");

        nameToAddress[name] = msg.sender;
        profiles[msg.sender] = Profile({
            owner: msg.sender,
            name: name,
            bio: bio,
            avatar: avatar,
            registeredAt: block.timestamp,
            updatedAt: block.timestamp
        });
        allNames.push(name);
        totalRegistered++;
        emit NameRegistered(msg.sender, name, block.timestamp);
    }

    function updateProfile(string calldata bio, string calldata avatar) external {
        require(bytes(profiles[msg.sender].name).length > 0, "Not registered");
        profiles[msg.sender].bio = bio;
        profiles[msg.sender].avatar = avatar;
        profiles[msg.sender].updatedAt = block.timestamp;
        emit ProfileUpdated(msg.sender, bio, avatar);
    }

    function isNameAvailable(string calldata name) external view returns (bool) {
        return nameToAddress[name] == address(0);
    }

    function getRecentNames(uint256 count) external view returns (string[] memory) {
        uint256 len = allNames.length;
        uint256 start = len > count ? len - count : 0;
        string[] memory result = new string[](len - start);
        for (uint256 i = 0; i < result.length; i++) result[i] = allNames[start + i];
        return result;
    }
}
