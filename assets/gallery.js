(() => {
  "use strict";
  const links = [...document.querySelectorAll(".game-gallery-grid a")];
  if (!links.length) return;

  const viewer = document.createElement("dialog");
  viewer.className = "media-viewer";
  viewer.setAttribute("aria-label", "Game screenshot viewer");
  viewer.innerHTML = `
    <div class="media-toolbar">
      <span class="media-count" role="status" aria-live="polite"></span>
      <button type="button" class="media-close" autofocus>Close</button>
    </div>
    <figure class="media-figure">
      <img class="media-image" alt="">
      <figcaption class="media-caption"></figcaption>
    </figure>
    <div class="media-controls">
      <button type="button" class="media-previous">Previous</button>
      <button type="button" class="media-next">Next</button>
    </div>`;
  document.body.append(viewer);

  const photo = viewer.querySelector(".media-image");
  const caption = viewer.querySelector(".media-caption");
  const count = viewer.querySelector(".media-count");
  const previous = viewer.querySelector(".media-previous");
  const next = viewer.querySelector(".media-next");
  let index = 0;
  let trigger = null;
  let priorOverflow = "";

  function display(position) {
    index = (position + links.length) % links.length;
    const image = links[index].querySelector("img");
    photo.src = links[index].href;
    photo.alt = image.alt;
    caption.textContent = image.alt;
    count.textContent = `Image ${index + 1} of ${links.length}`;
    previous.hidden = next.hidden = links.length === 1;
  }

  links.forEach((link, position) => {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = link;
      display(position);
      priorOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = "hidden";
      viewer.showModal();
    });
  });

  viewer.querySelector(".media-close").addEventListener("click", () => viewer.close());
  previous.addEventListener("click", () => display(index - 1));
  next.addEventListener("click", () => display(index + 1));
  viewer.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      display(index + (event.key === "ArrowRight" ? 1 : -1));
    }
  });
  viewer.addEventListener("click", (event) => {
    if (event.target !== viewer) return;
    const bounds = viewer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
  });
  viewer.addEventListener("close", () => {
    document.documentElement.style.overflow = priorOverflow;
    trigger?.focus({preventScroll: true});
  });
})();
