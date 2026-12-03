import { network } from "hardhat";

const { ethers, networkName } = await network.connect();
const [vlasnik] = await ethers.getSigners();

console.log("Mreza:", networkName, "| racun:", vlasnik.address);
console.log(
  "Saldo:",
  ethers.formatEther(await ethers.provider.getBalance(vlasnik.address)),
  "ETH"
);

// HarmonikaUgovor nema parametara u konstruktoru (naziv, oznaka i vlasnik su fiksni).
const token = await ethers.deployContract("HarmonikaUgovor");
console.log("Transakcija objave:", token.deploymentTransaction().hash);
// RPC cvor na Sepoliji moze kasniti za objavom, pa cekamo dvije potvrde.
await token.deploymentTransaction().wait(networkName === "sepolia" ? 2 : 1);

const adresa = await token.getAddress();
console.log("Token objavljen na adresi:", adresa);

// Vlasnik smije dodjeljivati bodove samo ako sam sebe doda kao administratora.
// Zadani limit: zakasnjeli cvor inace procijeni premalo gasa i transakcija padne.
const tx = await token.dodajAdministratora(vlasnik.address, {
  gasLimit: 200_000n,
});
await tx.wait();
console.log("Postavljen administrator, transakcija:", tx.hash);

if (networkName === "sepolia") {
  console.log("Etherscan:", `https://sepolia.etherscan.io/address/${adresa}`);
}
