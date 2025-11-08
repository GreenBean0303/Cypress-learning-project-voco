/**
 * OrangeHRM E2E Testid
 *
 * Testitud veebileht: https://opensource-demo.orangehrmlive.com
 * Eesmärk: Testida sisselogimist, navigeerimist ja otsingu funktsionaalsust
 *
 * Autor: Agnes
 * Kuupäev: 08.11.2025
 */

describe("OrangeHRM Login Tests", () => {
  // Ignoreerib rakenduse API vigu, et testid ei ebaõnnestuks
  Cypress.on("uncaught:exception", (err, runnable) => {
    return false;
  });

  // Enne iga testi külastame sisselogimise lehte
  // See tagab, et iga test algab puhta lehega
  beforeEach(() => {
    cy.visit(
      "https://opensource-demo.orangehrmlive.com/web/index.php/auth/login"
    );
  });

  /**
   * TEST 1: Login lehe laadimine
   *
   * Eesmärk: Kontrollida, et sisselogimise leht laadib korralikult
   * Sammud:
   * 1. Külasta login lehte (beforeEach teeb seda)
   * 2. Kontrolli, et URL sisaldab "/auth/login"
   */
  it("should load the login page successfully", () => {
    cy.url().should("include", "/auth/login");
  });

  /**
   * TEST 2: Edukas sisselogimine
   *
   * Eesmärk: Testida sisselogimist õigete andmetega
   * Sammud:
   * 1. Sisesta kasutajanimi "Admin"
   * 2. Sisesta parool "admin123"
   * 3. Kliki "Login" nupul
   * 4. Kontrolli, et kasutaja suunatakse dashboard lehele
   */
  it("should login with valid credentials", () => {
    // Leiame kasutajanime välja ja sisestame "Admin"
    cy.get('input[name="username"]').type("Admin");

    // Leiame parooli välja ja sisestame "admin123"
    cy.get('input[name="password"]').type("admin123");

    // Klikime submit nupul
    cy.get('button[type="submit"]').click();

    // Kontrollime, et URL muutus "/dashboard"-iks
    cy.url().should("include", "/dashboard");
  });

  /**
   * TEST 3: Ebaõnnestunud sisselogimine
   *
   * Eesmärk: Testida, et süsteem näitab veateadet valede andmete korral
   * Sammud:
   * 1. Sisesta vale kasutajanimi
   * 2. Sisesta vale parool
   * 3. Kliki "Login" nupul
   * 4. Kontrolli, et veateade "Invalid credentials" ilmub
   */
  it("should show error with invalid credentials", () => {
    // Sisestame vale kasutajanime
    cy.get('input[name="username"]').type("WrongUser");

    // Sisestame vale parooli
    cy.get('input[name="password"]').type("WrongPass");

    // Klikime submit nupul
    cy.get('button[type="submit"]').click();

    // Kontrollime, et veateade on nähtav ja sisaldab "Invalid credentials"
    cy.get(".oxd-alert-content").should("contain", "Invalid credentials");
  });

  /**
   * TEST 4: Tühjad väljad - validatsioon
   *
   * Eesmärk: Kontrollida, et süsteem nõuab kohustuslike väljade täitmist
   * Sammud:
   * 1. Proovi logida sisse ilma midagi sisestamata
   * 2. Kontrolli, et 2 "Required" teadet ilmuvad
   */
  it("should require username and password", () => {
    // Klikime submit nupul ilma andmeid sisestamata
    cy.get('button[type="submit"]').click();

    // Kontrollime, et 2 validatsiooni teadet ilmuvad
    // (üks kasutajanime ja üks parooli välja jaoks)
    cy.get(".oxd-input-group__message").should("have.length", 2);
  });

  /**
   * TEST 5: Väljalogimine
   *
   * Eesmärk: Testida logout funktsionaalsust
   * Sammud:
   * 1. Logi sisse
   * 2. Kliki kasutaja dropdown menüül
   * 3. Vali "Logout"
   * 4. Kontrolli, et suunatakse login lehele
   */
  it("should logout successfully", () => {
    // Logime sisse
    cy.get('input[name="username"]').type("Admin");
    cy.get('input[name="password"]').type("admin123");
    cy.get('button[type="submit"]').click();

    // Klikime kasutaja dropdown ikoonil
    cy.get(".oxd-userdropdown").click();

    // Valime "Logout" valikust
    cy.contains("Logout").click();

    // Kontrollime, et oleme tagasi login lehel
    cy.url().should("include", "/auth/login");
  });

  /**
   * TEST 6: Navigeerimine Admin moodulisse
   *
   * Eesmärk: Testida menüü navigeerimist
   * Sammud:
   * 1. Logi sisse
   * 2. Kliki külgmenüüs "Admin" lingil
   * 3. Kontrolli, et URL muutus "/admin"-ks
   */
  it("should navigate to Admin module", () => {
    // Logime sisse
    cy.get('input[name="username"]').type("Admin");
    cy.get('input[name="password"]').type("admin123");
    cy.get('button[type="submit"]').click();

    // Klikime külgmenüüs "Admin" lingil
    cy.contains("a", "Admin").click();

    // Kontrollime, et URL sisaldab "/admin"
    cy.url().should("include", "/admin");
  });

  /**
   * TEST 7: Kasutajate otsing
   *
   * Eesmärk: Testida otsingu funktsionaalsust Admin moodulis
   * Sammud:
   * 1. Logi sisse
   * 2. Mine Admin lehele
   * 3. Sisesta otsingusse "Admin"
   * 4. Kliki "Search" nupul
   * 5. Kontrolli, et tulemused kuvatakse
   */
  it("should search for users", () => {
    // Logime sisse
    cy.get('input[name="username"]').type("Admin");
    cy.get('input[name="password"]').type("admin123");
    cy.get('button[type="submit"]').click();

    // Läheme Admin lehele
    cy.contains("a", "Admin").click();

    // Sisestame otsinguväljale "Admin"
    // eq(1) tähendab teist input elementi lehel
    cy.get(".oxd-input").eq(1).type("Admin");

    // Klikime "Search" nupul
    cy.get('button[type="submit"]').click();

    // Ootame 2 sekundit, et tulemused laadiks
    // (otsingu tulemused laadivad AJAX-iga)
    cy.wait(2000);

    // Kontrollime, et tulemuste tabel on nähtav
    cy.get(".oxd-table-card").should("exist");
  });
});
