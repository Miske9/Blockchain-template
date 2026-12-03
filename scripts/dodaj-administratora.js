// Dodaje vlasnika kao administratora na VEC objavljenom ugovoru (ne objavljuje novi).
import { network } from "hardhat";

// Ugovor na Sepoliji; za drugu mrezu zadaj varijablu okruzenja TOKEN_ADRESA.
const adresa =
  process.env.TOKEN_ADRESA ?? "0x9D994dd1576500E7D9c62AC11890a892126E4366";

const { ethers, networkName } = await network.connect();
const [vlasnik] = await ethers.getSigners();
console.log("Mreza:", networkName, "| racun:", vlasnik.address);

if ((await ethers.provider.getCode(adresa)) === "0x") {
  throw new Error(`Na adresi ${adresa} nema ugovora (mreza: ${networkName})`);
}

const token = await ethers.getContractAt("HarmonikaUgovor", adresa);

if (await token.jeAdministrator(vlasnik.address)) {
  console.log("Racun je vec administrator, nista nije poslano.");
} else {
  // Zadani limit: ne ovisi o procjeni RPC cvora (stvarna potrosnja je oko 131 000).
  const tx = await token.dodajAdministratora(vlasnik.address, {
    gasLimit: 200_000n,
  });
  console.log("Transakcija:", tx.hash);
  await tx.wait();
  console.log("Postavljen administrator:", vlasnik.address);
}

if (networkName === "sepolia") {
  console.log("Etherscan:", `https://sepolia.etherscan.io/address/${adresa}`);
}
