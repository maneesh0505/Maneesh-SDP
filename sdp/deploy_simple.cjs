const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

async function main() {
    const rpcUrl = 'https://polygon-amoy.g.alchemy.com/v2/Ql_1P24MUf3r8IoF7bkTz';
    const privateKey = '9623195a85aa63f2ad27a86ac8de142a17f5644e4be3acf4b246dfe4a06bd466';

    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const wallet = new ethers.Wallet(privateKey, provider);

    console.log('Deploying with address:', wallet.address);

    const artifactPath = path.join(__dirname, 'contracts', 'artifacts', 'contracts', 'SecureFileTransfer.sol', 'SecureFileTransfer.json');
    if (!fs.existsSync(artifactPath)) {
        console.error('Artifact not found at:', artifactPath);
        return;
    }

    const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
    const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, wallet);

    console.log('Sending deployment transaction...');
    const contract = await factory.deploy();
    await contract.waitForDeployment();

    const address = await contract.getAddress();
    console.log('Contract deployed to:', address);
}

main().catch(console.error);
