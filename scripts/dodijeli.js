import { network } from "hardhat";

// Adresa tokena na Sepoliji (iz ispisa deploy.js).
const ADRESA_TOKENA = "0x9D994dd1576500E7D9c62AC11890a892126E4366";
// Adresa clana. Ne smije biti racun koji salje: administrator ne moze sebi dodijeliti bodove.
const ADRESA_CLANA = "0x3F8F707036864797643dC3b82014E96A5BEB310C";

const { ethers } = await network.connect();

if (!ethers.isAddress(ADRESA_CLANA)) {
  throw new Error("Upisi ispravnu adresu clana u ADRESA_CLANA");
}

const token = await ethers.getContractAt("HarmonikaUgovor", ADRESA_TOKENA);

const tx = await token.dodijeliBodove(ADRESA_CLANA, 10);
console.log("Transakcija dodjele:", tx.hash);
// Na Sepoliji cekamo dvije potvrde da zakasnjeli RPC cvor ne vrati stari saldo.
await tx.wait(2);

console.log("Saldo clana:", (await token.balanceOf(ADRESA_CLANA)).toString());
