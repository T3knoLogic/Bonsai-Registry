import { AGE_KEY, AGE_POLICY } from "./constants";

const TERMS = `You must be 13 years of age or older to use Pack Odyssey and Bonsai OS surfaces.
By continuing you confirm you meet this age requirement and accept Bonsai OS terms (${AGE_POLICY}).`;

export function ageAccepted(): boolean {
  try {
    return localStorage.getItem(AGE_KEY) === AGE_POLICY;
  } catch {
    return false;
  }
}

export function acceptAge(): void {
  localStorage.setItem(AGE_KEY, AGE_POLICY);
}

export function renderAgeGate(root: HTMLElement, onOk: () => void): void {
  root.innerHTML = `
    <div class="menu">
      <h2>Age gate</h2>
      <p>${TERMS.replace(/\n/g, "<br/>")}</p>
      <button type="button" data-act="ok">I am 13+ — Continue</button>
    </div>`;
  root.querySelector("[data-act=ok]")?.addEventListener("click", () => {
    acceptAge();
    root.innerHTML = "";
    onOk();
  });
}
