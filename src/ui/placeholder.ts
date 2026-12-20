export function mountPlaceholder(el: HTMLElement, title: string, text: string) {
  el.innerHTML = `<section class="panel"><h2></h2><p class="placeholder"></p></section>`;
  el.querySelector("h2")!.textContent = title;
  el.querySelector("p")!.textContent = `${text} Not built yet.`;
}
