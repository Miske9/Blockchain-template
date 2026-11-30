import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("Sigurnost", function () {
  let ugovor, vlasnik, admin, polaznik, napadac;

  beforeEach(async function () {
    [vlasnik, admin, polaznik, napadac] = await ethers.getSigners();
    ugovor = await ethers.deployContract("HarmonikaUgovor");
    await ugovor.connect(vlasnik).dodajAdministratora(admin.address);
  });

  it("S1: tko nije vlasnik ne moze pozvati funkcije vlasnika", async function () {
    for (const pozivatelj of [admin, napadac]) {
      await expect(
        ugovor.connect(pozivatelj).dodajAdministratora(pozivatelj.address),
      ).to.be.revertedWith("Samo vlasnik");
      await expect(
        ugovor.connect(pozivatelj).ukloniAdministratora(admin.address),
      ).to.be.revertedWith("Samo vlasnik");
      await expect(
        ugovor.connect(pozivatelj).prenesiVlasnistvo(pozivatelj.address),
      ).to.be.revertedWith("Samo vlasnik");
      await expect(
        ugovor.connect(pozivatelj).transferOwnership(pozivatelj.address),
      ).to.be.revertedWith("Koristi prenesiVlasnistvo");
      await expect(
        ugovor.connect(pozivatelj).renounceOwnership(),
      ).to.be.revertedWith("Koristi prenesiVlasnistvo");
    }

    expect(await ugovor.vlasnik()).to.equal(vlasnik.address);
    expect(await ugovor.jeAdministrator(admin.address)).to.equal(true);
    expect(await ugovor.jeAdministrator(napadac.address)).to.equal(false);
  });

  it("S2: polaznik ne moze prenijeti bodove suprotno SPEC-u", async function () {
    await ugovor.connect(admin).dodijeliBodove(polaznik.address, 10);

    await expect(
      ugovor.connect(polaznik).transfer(napadac.address, 5),
    ).to.be.revertedWith("Bodovi nisu prenosivi");
    await expect(
      ugovor.connect(polaznik).approve(napadac.address, 5),
    ).to.be.revertedWith("Bodovi nisu prenosivi");
    await expect(
      ugovor
        .connect(napadac)
        .transferFrom(polaznik.address, napadac.address, 5),
    ).to.be.revertedWith("Bodovi nisu prenosivi");

    expect(await ugovor.balanceOf(polaznik.address)).to.equal(10n);
    expect(await ugovor.balanceOf(napadac.address)).to.equal(0n);
    expect(await ugovor.allowance(polaznik.address, napadac.address)).to.equal(
      0n,
    );
  });
});
