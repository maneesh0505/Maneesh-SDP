const { ethers } = require('ethers');

const privateKey = '9623195a85aa63f2ad27a86ac8de142a17f5644e4be3acf4b246dfe4a06bd466';
const wallet = new ethers.Wallet(privateKey);
console.log('Address:', wallet.address);
