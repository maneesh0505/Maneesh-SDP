const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function main() {
    // Amoy RPC and Private Key from .env
    const rpcUrl = process.env.AMOY_RPC_URL || 'https://polygon-amoy.g.alchemy.com/v2/Ql_1P24MUf3r8IoF7bkTz';
    const privateKey = process.env.PRIVATE_KEY;

    if (!privateKey) {
        console.error('PRIVATE_KEY is missing in .env');
        return;
    }

    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const wallet = new ethers.Wallet(privateKey, provider);

    console.log('Deploying with address:', wallet.address);

    const abiPath = path.join(__dirname, 'build', 'contracts_SecureFileTransfer_sol_SecureFileTransfer.abi');
    const binPath = path.join(__dirname, 'build', 'contracts_SecureFileTransfer_sol_SecureFileTransfer.bin');

    if (!fs.existsSync(abiPath) || !fs.existsSync(binPath)) {
        console.error('ABI or BIN file not found in build directory');
        return;
    }

    const abi = JSON.parse(fs.readFileSync(abiPath, 'utf8'));
    const bin = fs.readFileSync(binPath, 'utf8').trim();

    // Some solcjs versions produce bin with headers, clean it up
    const bytecode = bin.startsWith('0x') ? bin : '0x' + bin;

    const factory = new ethers.ContractFactory(abi, bytecode, wallet);

    console.log('Sending deployment transaction...');
    // Deploying with some gas overrides for Amoy stability
    const contract = await factory.deploy({
        maxFeePerGas: ethers.parseUnits('35', 'gwei'),
        maxPriorityFeePerGas: ethers.parseUnits('35', 'gwei')
    });

    console.log('Waiting for confirmation...');
    await contract.waitForDeployment();

    const address = await contract.getAddress();
    console.log('Contract deployed successfully!');
    console.log('Contract Address:', address);

    // Save to a file for easy access
    fs.writeFileSync(path.join(__dirname, 'deployed_address.txt'), address);
}

main().catch(console.error);
