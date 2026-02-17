const { ethers } = require('ethers');

async function main() {
    const rpcUrl = 'https://polygon-amoy.g.alchemy.com/v2/Ql_1P24MUf3r8IoF7bkTz';
    const address = '0x6b77258380eBf5a4EEA10B35123fc471131102A8';
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const balance = await provider.getBalance(address);
    console.log('Balance:', ethers.formatEther(balance), 'MATIC');
}

main().catch(console.error);
