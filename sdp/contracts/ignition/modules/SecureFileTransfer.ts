import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("SecureFileTransferModule", (m) => {
    const secureFileTransfer = m.contract("SecureFileTransfer");

    return { secureFileTransfer };
});
