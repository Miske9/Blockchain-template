import { network } from "hardhat";

const { ethers } = await network.connect();

const token = await ethers.deployContract("HarmonikaUgovor");
const adresa = await token.getAddress();

for (let slot = 0; slot < 7; slot++) {
  const vrijednost = await ethers.provider.getStorage(adresa, slot);
  console.log(`slot ${slot}: ${vrijednost}`);
}
