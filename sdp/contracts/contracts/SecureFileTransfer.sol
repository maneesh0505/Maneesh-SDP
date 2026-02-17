// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title SecureFileTransfer
 * @dev Smart contract for managing decentralized secure file transfers with access control
 * @notice This contract enforces cryptographic access policies for encrypted files stored on IPFS
 */
contract SecureFileTransfer is Ownable, ReentrancyGuard {
    using Counters for Counters.Counter;
    
    Counters.Counter private _fileIdCounter;
    
    // File metadata structure
    struct FileRecord {
        bytes32 fileId;           // Unique file identifier
        string ipfsCID;           // IPFS content identifier
        address sender;           // File uploader address
        bytes32 policyHash;       // Hash of access policy
        uint256 expiryTimestamp;  // Access expiration time
        uint256 maxAccess;        // Maximum download count
        uint256 usedAccess;       // Current download count
        bool revoked;             // Revocation status
        uint256 createdAt;        // Creation timestamp
    }
    
    // Receiver access record
    struct AccessRecord {
        address receiver;
        uint256 accessedAt;
        bool granted;
    }
    
    // Mappings
    mapping(bytes32 => FileRecord) public files;
    mapping(bytes32 => mapping(address => AccessRecord)) public accessRecords;
    mapping(bytes32 => address[]) public authorizedReceivers;
    mapping(address => bytes32[]) public senderFiles;
    
    // Events
    event FileUploaded(
        bytes32 indexed fileId,
        address indexed sender,
        string ipfsCID,
        uint256 expiryTimestamp,
        uint256 maxAccess
    );
    
    event AccessGranted(
        bytes32 indexed fileId,
        address indexed receiver,
        uint256 timestamp
    );
    
    event AccessRevoked(
        bytes32 indexed fileId,
        address indexed sender,
        uint256 timestamp
    );
    
    event FileRevoked(
        bytes32 indexed fileId,
        address indexed sender,
        uint256 timestamp
    );
    
    event AccessAttemptFailed(
        bytes32 indexed fileId,
        address indexed receiver,
        string reason,
        uint256 timestamp
    );
    
    /**
     * @dev Register a new file with access control policy
     * @param _ipfsCID IPFS content identifier for encrypted file
     * @param _policyHash Hash of the access policy
     * @param _expiryTimestamp Timestamp when access expires
     * @param _maxAccess Maximum number of downloads allowed
     * @param _receivers List of authorized receiver addresses
     */
    function registerFile(
        string memory _ipfsCID,
        bytes32 _policyHash,
        uint256 _expiryTimestamp,
        uint256 _maxAccess,
        address[] memory _receivers
    ) external nonReentrant returns (bytes32) {
        require(bytes(_ipfsCID).length > 0, "Invalid IPFS CID");
        require(_expiryTimestamp > block.timestamp, "Expiry must be in future");
        require(_maxAccess > 0, "Max access must be greater than 0");
        require(_receivers.length > 0, "Must have at least one receiver");
        
        _fileIdCounter.increment();
        bytes32 fileId = keccak256(
            abi.encodePacked(
                msg.sender,
                _ipfsCID,
                block.timestamp,
                _fileIdCounter.current()
            )
        );
        
        files[fileId] = FileRecord({
            fileId: fileId,
            ipfsCID: _ipfsCID,
            sender: msg.sender,
            policyHash: _policyHash,
            expiryTimestamp: _expiryTimestamp,
            maxAccess: _maxAccess,
            usedAccess: 0,
            revoked: false,
            createdAt: block.timestamp
        });
        
        // Store authorized receivers
        for (uint256 i = 0; i < _receivers.length; i++) {
            authorizedReceivers[fileId].push(_receivers[i]);
        }
        
        senderFiles[msg.sender].push(fileId);
        
        emit FileUploaded(fileId, msg.sender, _ipfsCID, _expiryTimestamp, _maxAccess);
        
        return fileId;
    }
    
    /**
     * @dev Verify if a receiver can access a file
     * @param _fileId File identifier
     * @param _receiver Address requesting access
     * @return bool indicating if access is allowed
     */
    function verifyAccess(bytes32 _fileId, address _receiver) 
        public 
        view 
        returns (bool) 
    {
        FileRecord memory file = files[_fileId];
        
        // Check if file exists
        if (file.sender == address(0)) {
            return false;
        }
        
        // Check if revoked
        if (file.revoked) {
            return false;
        }
        
        // Check expiry
        if (block.timestamp > file.expiryTimestamp) {
            return false;
        }
        
        // Check access count
        if (file.usedAccess >= file.maxAccess) {
            return false;
        }
        
        // Check if receiver is authorized
        bool isAuthorized = false;
        for (uint256 i = 0; i < authorizedReceivers[_fileId].length; i++) {
            if (authorizedReceivers[_fileId][i] == _receiver) {
                isAuthorized = true;
                break;
            }
        }
        
        return isAuthorized;
    }
    
    /**
     * @dev Record a successful file access
     * @param _fileId File identifier
     * @param _receiver Address that accessed the file
     */
    function recordAccess(bytes32 _fileId, address _receiver) 
        external 
        nonReentrant 
    {
        require(verifyAccess(_fileId, _receiver), "Access denied");
        
        FileRecord storage file = files[_fileId];
        file.usedAccess++;
        
        accessRecords[_fileId][_receiver] = AccessRecord({
            receiver: _receiver,
            accessedAt: block.timestamp,
            granted: true
        });
        
        emit AccessGranted(_fileId, _receiver, block.timestamp);
    }
    
    /**
     * @dev Revoke access to a file
     * @param _fileId File identifier
     */
    function revokeFile(bytes32 _fileId) external {
        FileRecord storage file = files[_fileId];
        require(file.sender == msg.sender, "Only sender can revoke");
        require(!file.revoked, "Already revoked");
        
        file.revoked = true;
        
        emit FileRevoked(_fileId, msg.sender, block.timestamp);
    }
    
    /**
     * @dev Get file details
     * @param _fileId File identifier
     */
    function getFileDetails(bytes32 _fileId) 
        external 
        view 
        returns (
            string memory ipfsCID,
            address sender,
            uint256 expiryTimestamp,
            uint256 maxAccess,
            uint256 usedAccess,
            bool revoked
        ) 
    {
        FileRecord memory file = files[_fileId];
        return (
            file.ipfsCID,
            file.sender,
            file.expiryTimestamp,
            file.maxAccess,
            file.usedAccess,
            file.revoked
        );
    }
    
    /**
     * @dev Get all files uploaded by a sender
     * @param _sender Sender address
     */
    function getSenderFiles(address _sender) 
        external 
        view 
        returns (bytes32[] memory) 
    {
        return senderFiles[_sender];
    }
    
    /**
     * @dev Get authorized receivers for a file
     * @param _fileId File identifier
     */
    function getAuthorizedReceivers(bytes32 _fileId) 
        external 
        view 
        returns (address[] memory) 
    {
        return authorizedReceivers[_fileId];
    }
    
    /**
     * @dev Emergency pause - only owner can revoke any file
     * @param _fileId File identifier
     */
    function emergencyRevoke(bytes32 _fileId) external onlyOwner {
        FileRecord storage file = files[_fileId];
        require(!file.revoked, "Already revoked");
        
        file.revoked = true;
        
        emit FileRevoked(_fileId, msg.sender, block.timestamp);
    }
}
